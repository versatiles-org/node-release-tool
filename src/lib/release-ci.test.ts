import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Shell } from '../core/shell.js';
import type { WorkflowRun } from './github.js';

vi.mock('../core/log.js', () => ({ info: vi.fn(), success: vi.fn(), warn: vi.fn() }));

const { warn } = await import('../core/log.js');
const { checkReleaseCi, CI_SKIPPED_MARKER } = await import('./release-ci.js');

const TAGGED = 'b'.repeat(40);
const PARENT = 'a'.repeat(40);

interface Repo {
	subject: string;
	parents: string[];
	files: string[];
	tagType: string;
	tagMessage: string;
	runs: Partial<WorkflowRun>[];
}

function fakeShell(repo: Repo) {
	const exec = vi.fn(async (command: string, args: string[]) => {
		const out = (stdout: string) => ({ code: 0, signal: null, stdout, stderr: '' });
		if (command === 'gh') {
			const commit = args[args.indexOf('--commit') + 1];
			return out(JSON.stringify(repo.runs.map((run) => ({ headSha: commit, ...run }))));
		}
		switch (args[0]) {
			case 'fetch':
				return out('');
			case 'rev-parse':
				return out(args[1] === `${TAGGED}^` ? PARENT : TAGGED);
			case 'log':
				return out(repo.subject);
			case 'rev-list':
				return out([TAGGED, ...repo.parents].join(' '));
			case 'diff-tree':
				return out(repo.files.join('\n'));
			case 'for-each-ref':
				return out(`${repo.tagType}\n${repo.tagMessage}`);
		}
		throw new Error(`unexpected command: ${command} ${args.join(' ')}`);
	});
	return { shell: { exec } as unknown as Shell, exec };
}

const passed = (workflowName: string): Partial<WorkflowRun> => ({
	workflowName,
	status: 'completed',
	conclusion: 'success',
	url: `https://ci/${workflowName}`,
});

describe('checkReleaseCi', () => {
	let repo: Repo;
	beforeEach(() => {
		repo = {
			subject: 'release: v1.2.0',
			parents: [PARENT],
			files: ['CHANGELOG.md', 'package-lock.json', 'package.json', 'packages/a/package.json'],
			tagType: 'tag',
			tagMessage: 'Release v1.2.0',
			runs: [passed('CI'), passed('Docs')],
		};
	});
	afterEach(() => {
		vi.unstubAllEnvs();
	});

	const checkedCommit = (exec: ReturnType<typeof fakeShell>['exec']) => {
		const args = exec.mock.calls.find((call) => call[0] === 'gh')?.[1] as string[];
		expect(args).toEqual(expect.arrayContaining(['--branch', 'main', '--event', 'push']));
		return args[args.indexOf('--commit') + 1];
	};

	it('checks the parent of a release commit', async () => {
		const { shell, exec } = fakeShell(repo);
		expect(await checkReleaseCi(shell, 'v1.2.0')).toStrictEqual({ commit: PARENT, skipped: false });
		expect(checkedCommit(exec)).toBe(PARENT);
		expect(exec).toHaveBeenCalledWith(
			'git',
			['fetch', '--quiet', '--force', 'origin', 'refs/tags/v1.2.0:refs/tags/v1.2.0'],
			true,
			true,
		);
	});

	it('checks the tagged commit itself if it is no release commit, e.g. after --resume', async () => {
		repo.subject = 'fix: something';
		const { shell, exec } = fakeShell(repo);
		expect(await checkReleaseCi(shell, 'v1.2.0')).toStrictEqual({ commit: TAGGED, skipped: false });
		expect(checkedCommit(exec)).toBe(TAGGED);
	});

	it('does not take a "release:" commit that changes code for a release commit', async () => {
		repo.files.push('src/index.ts');
		const { shell, exec } = fakeShell(repo);
		await checkReleaseCi(shell, 'v1.2.0');
		expect(checkedCommit(exec)).toBe(TAGGED);
	});

	it('does not take a merge commit for a release commit', async () => {
		repo.parents = [PARENT, 'c'.repeat(40)];
		const { shell, exec } = fakeShell(repo);
		await checkReleaseCi(shell, 'v1.2.0');
		expect(checkedCommit(exec)).toBe(TAGGED);
	});

	it('refuses failed, unfinished or missing runs', async () => {
		repo.runs = [
			passed('CI'),
			{ ...passed('E2E'), conclusion: 'failure' },
			{ ...passed('Screenshots'), status: 'in_progress', conclusion: '' },
		];
		await expect(checkReleaseCi(fakeShell(repo).shell, 'v1.2.0')).rejects.toThrow(
			`CI has not passed on ${PARENT.slice(0, 9)}, so v1.2.0 is not released:\n` +
				'  E2E ended with "failure": https://ci/E2E\n' +
				'  Screenshots has not completed: https://ci/Screenshots',
		);

		repo.runs = [];
		await expect(checkReleaseCi(fakeShell(repo).shell, 'v1.2.0')).rejects.toThrow(
			'GitHub started no CI run for it on main',
		);
	});

	it('only warns if the tag was made with --skip-ci-check', async () => {
		vi.stubEnv('GITHUB_ACTIONS', 'true');
		const write = vi.spyOn(process.stdout, 'write').mockReturnValue(true);
		repo.runs = [{ ...passed('CI'), conclusion: 'failure' }];
		repo.tagMessage = `Release v1.2.0\n\n${CI_SKIPPED_MARKER}`;
		expect(await checkReleaseCi(fakeShell(repo).shell, 'v1.2.0')).toStrictEqual({ commit: PARENT, skipped: true });
		expect(warn).toHaveBeenCalledWith(expect.stringContaining('was made with --skip-ci-check'));
		expect(write).toHaveBeenCalledWith(
			`::warning title=CI check skipped::v1.2.0 is released without passing CI on ${PARENT.slice(0, 9)}\n`,
		);
		write.mockRestore();
	});

	it('ignores the marker in a lightweight tag', async () => {
		repo.runs = [];
		repo.tagType = 'commit';
		repo.tagMessage = CI_SKIPPED_MARKER;
		await expect(checkReleaseCi(fakeShell(repo).shell, 'v1.2.0')).rejects.toThrow('CI has not passed');
	});
});
