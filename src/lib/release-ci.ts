import { releaseError } from '../core/errors.js';
import { info, success, warn } from '../core/log.js';
import type { Shell } from '../core/shell.js';
import { isPassing, listPushRuns } from './github.js';

/**
 * The line `vrt release --skip-ci-check` adds to the message of the annotated tag, so that the
 * release workflow lets the release through without passing CI, but says so.
 */
export const CI_SKIPPED_MARKER = 'CI check skipped';

/**
 * What {@link checkReleaseCi} found out.
 */
export interface ReleaseCiResult {
	/** The commit whose CI runs were checked. */
	commit: string;
	/** Whether CI had not passed, but the tag carries {@link CI_SKIPPED_MARKER}. */
	skipped: boolean;
}

/**
 * Checks that CI has passed before a tag is released, as `vrt release` waits for it.
 *
 * `vrt release` waits for CI on the commit it releases, then adds the release commit on top
 * and tags that. So for a release commit, i.e. one with the subject `release: <tag>` that only
 * changes package.json files, package-lock.json and CHANGELOG.md, CI must have passed on its
 * parent. For any other commit, e.g. one `vrt release --resume` moved the tag to, CI must have
 * passed on the commit itself. Every push run of the branch on that commit must have completed
 * and passed, and there must be at least one.
 *
 * If the annotated tag carries {@link CI_SKIPPED_MARKER}, a failed check is only a warning.
 *
 * @param shell - Shell in the repository, with `gh` signed in.
 * @param tag - The pushed tag, e.g. `v1.2.3`.
 * @param branch - The branch CI runs on (default: `main`).
 * @returns The checked commit, and whether CI had not passed but the check was skipped.
 * @throws A release error if CI has not passed and the check was not skipped.
 */
export async function checkReleaseCi(shell: Shell, tag: string, branch = 'main'): Promise<ReleaseCiResult> {
	const git = async (...args: string[]): Promise<string> => (await shell.exec('git', args, true, true)).stdout.trim();

	// actions/checkout may leave a lightweight tag in place of the annotated one, so fetch it again
	await git('fetch', '--quiet', '--force', 'origin', `refs/tags/${tag}:refs/tags/${tag}`);
	const tagged = await git('rev-parse', '--verify', `refs/tags/${tag}^{commit}`);
	const commit = (await isReleaseCommit(git, tagged, tag)) ? await git('rev-parse', `${tagged}^`) : tagged;

	const runs = await listPushRuns(shell, branch, commit);
	const problems: string[] = [];
	if (runs.length === 0) problems.push(`GitHub started no CI run for it on ${branch}`);
	for (const run of runs) {
		if (run.status !== 'completed') problems.push(`${run.workflowName} has not completed: ${run.url}`);
		else if (!isPassing(run)) problems.push(`${run.workflowName} ended with "${run.conclusion}": ${run.url}`);
	}

	const short = commit.slice(0, 9);
	if (problems.length === 0) {
		success(`CI passed on ${short}${commit === tagged ? '' : `, the parent of the release commit`}`);
		return { commit, skipped: false };
	}

	const details = problems.map((problem) => `\n  ${problem}`).join('');
	if (!(await hasSkipMarker(git, tag))) {
		throw releaseError(`CI has not passed on ${short}, so ${tag} is not released:${details}`);
	}
	warn(`CI has not passed on ${short}, but ${tag} was made with --skip-ci-check:${details}`);
	if (process.env.GITHUB_ACTIONS === 'true') {
		process.stdout.write(`::warning title=CI check skipped::${tag} is released without passing CI on ${short}\n`);
	}
	return { commit, skipped: true };
}

/**
 * Whether a commit looks like one `vrt release` made for a tag.
 */
async function isReleaseCommit(
	git: (...args: string[]) => Promise<string>,
	commit: string,
	tag: string,
): Promise<boolean> {
	if ((await git('log', '-1', '--format=%s', commit)) !== `release: ${tag}`) return false;
	const parents = (await git('rev-list', '--parents', '-n', '1', commit)).split(' ').slice(1);
	if (parents.length !== 1) return false;
	const files = (await git('diff-tree', '--no-commit-id', '--name-only', '-r', commit)).split('\n');
	const isReleaseFile = (file: string): boolean =>
		file === 'CHANGELOG.md' ||
		file === 'package-lock.json' ||
		file === 'package.json' ||
		file.endsWith('/package.json');
	if (files.every(isReleaseFile)) return true;
	info(`${commit.slice(0, 9)} is named "release: ${tag}", but changes more than versions and CHANGELOG.md`);
	return false;
}

/**
 * Whether the annotated tag's message has a line {@link CI_SKIPPED_MARKER}.
 */
async function hasSkipMarker(git: (...args: string[]) => Promise<string>, tag: string): Promise<boolean> {
	const [type, ...message] = (
		await git('for-each-ref', '--format=%(objecttype)%0a%(contents)', `refs/tags/${tag}`)
	).split('\n');
	return type === 'tag' && message.some((line) => line.trim() === CI_SKIPPED_MARKER);
}
