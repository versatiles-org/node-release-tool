/**
 * Tests the package as users get it: packs it, installs it outside of this repo, and runs every
 * command with both the source code and the package. Both have to do exactly the same.
 *
 * Needs a finished build and access to the npm registry.
 */
import { build } from 'esbuild';
import { execFile } from 'node:child_process';
import {
	cpSync,
	mkdirSync,
	mkdtempSync,
	readdirSync,
	readFileSync,
	realpathSync,
	rmSync,
	statSync,
	writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative } from 'node:path';

const root = new URL('../', import.meta.url).pathname;
const tsx = join(root, 'node_modules/tsx/dist/cli.mjs');
const PACKAGE = '@versatiles/release-tool';

/** Limits that catch an unexpected dependency or asset. Raise them only for a known reason. */
const MAX_PACKED_KB = 1200;
const MAX_INSTALLED_KB = 5500;

const own = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')) as {
	devDependencies: Record<string, string>;
	peerDependencies: Record<string, string>;
};

interface Result {
	code: number;
	stdout: string;
	stderr: string;
}

function run(command: string, args: string[], cwd: string, stdin = ''): Promise<Result> {
	return new Promise((resolve) => {
		const child = execFile(
			command,
			args,
			{ cwd, maxBuffer: 1e8, timeout: 180_000, env: { ...process.env, NO_COLOR: '1', FORCE_COLOR: '0' } },
			(error, stdout, stderr) =>
				resolve({ code: error ? (typeof error.code === 'number' ? error.code : -1) : 0, stdout, stderr }),
		);
		child.stdin?.on('error', () => undefined);
		child.stdin?.end(stdin);
	});
}

async function mustRun(command: string, args: string[], cwd: string): Promise<string> {
	const result = await run(command, args, cwd);
	if (result.code !== 0) throw new Error(`${command} ${args.join(' ')} failed:\n${result.stdout}${result.stderr}`);
	return result.stdout;
}

function assert(condition: boolean, message: string): asserts condition {
	if (!condition) throw new Error(message);
}

function write(directory: string, files: Record<string, string>): void {
	for (const [name, content] of Object.entries(files)) {
		mkdirSync(dirname(join(directory, name)), { recursive: true });
		writeFileSync(join(directory, name), content);
	}
}

/** Returns the names of all packages installed in a project, at any depth. */
function installedPackages(directory: string): string[] {
	const lock = JSON.parse(readFileSync(join(directory, 'node_modules/.package-lock.json'), 'utf8')) as {
		packages: Record<string, unknown>;
	};
	return Object.keys(lock.packages).map((path) => path.split('node_modules/').at(-1) ?? path);
}

/** Reads all files below a directory, by their relative path. */
function readFiles(directory: string): Map<string, string> {
	const names = readdirSync(directory, { recursive: true }).map(String).sort();
	return new Map(
		names
			.filter((name) => statSync(join(directory, name)).isFile())
			.map((name) => [name, readFileSync(join(directory, name), 'latin1')]),
	);
}

function directorySize(directory: string): number {
	return readdirSync(directory, { recursive: true })
		.map((name) => statSync(join(directory, String(name))))
		.reduce((sum, stat) => sum + (stat.isFile() ? stat.size : 0), 0);
}

const temp = realpathSync(mkdtempSync(join(tmpdir(), 'vrt-package-')));
const done = (message: string): void => console.log(`✔ ${message}`);

/** What a user gets who only needs the basic commands. */
async function testPlainInstall(tarball: string): Promise<void> {
	const directory = join(temp, 'plain');
	write(directory, {
		'package.json': JSON.stringify({
			name: 'plain',
			version: '1.0.0',
			scripts: { upgrade: 'vrt deps-upgrade --no-audit' },
			dependencies: { picomatch: '~2.2.0' },
		}),
	});
	await mustRun('npm', ['install', '--save-dev', '--no-audit', tarball], directory);

	const packages = installedPackages(directory).sort();
	assert(
		packages.join() === [PACKAGE, 'elkjs', 'picomatch'].join(),
		`installing vrt should only add elkjs, but the project has: ${packages.join(', ')}`,
	);
	const installed = Math.round(directorySize(join(directory, 'node_modules', PACKAGE)) / 1024);
	assert(installed <= MAX_INSTALLED_KB, `the package takes ${installed} kB, more than ${MAX_INSTALLED_KB} kB`);
	done(`installs as a single package with elkjs, ${installed} kB`);

	const missing = await run('npx', ['vrt', 'doc-typescript', '-f', 'html'], directory);
	assert(
		missing.code === 1 && missing.stderr.includes('npm install --save-dev "typedoc@'),
		`doc-typescript should say how to install typedoc, but printed:\n${missing.stderr}`,
	);
	done('doc-typescript says how to install the missing packages');

	// vrt runs from the modules that this command moves away and reinstalls
	await mustRun('npm', ['run', 'upgrade'], directory);
	const upgraded = readFileSync(join(directory, 'package.json'), 'utf8');
	assert(/"picomatch": ?"~2\.2\.[1-9]/.test(upgraded), `deps-upgrade did not upgrade picomatch: ${upgraded}`);
	assert(installedPackages(directory).includes(PACKAGE), 'deps-upgrade lost the installed packages');
	done('deps-upgrade upgrades the project it is installed in');
}

/** The documentation command with its optional packages. */
async function testDocTypescript(tarball: string): Promise<void> {
	const directory = join(temp, 'docs');
	write(directory, {
		'package.json': JSON.stringify({ name: 'docs', version: '1.0.0', type: 'module' }),
		'tsconfig.json': JSON.stringify({ compilerOptions: { module: 'NodeNext', strict: true }, include: ['src'] }),
		'src/index.ts': '/** Adds. */\nexport function add(a: number, b: number): number {\n\treturn a + b;\n}\n',
	});
	const peers = Object.entries(own.peerDependencies).map(([name, range]) => `${name}@${range}`);
	const typescript = `typescript@${own.devDependencies.typescript}`;
	await mustRun('npm', ['install', '--save-dev', '--no-audit', tarball, typescript, ...peers], directory);
	await Promise.all(
		['markdown', 'wiki', 'html'].map(async (format) => {
			await mustRun('npx', ['vrt', 'doc-typescript', '-f', format, '-o', `docs-${format}`], directory);
			// the source uses the unbundled plugins, so a file that is missing in the package is noticed
			const source = [tsx, '--tsconfig', join(root, 'tsconfig.json'), join(root, 'src/index.ts')];
			await mustRun(
				process.execPath,
				[...source, 'doc-typescript', '-f', format, '-o', `source-${format}`],
				directory,
			);

			const [actual, expected] = [`docs-${format}`, `source-${format}`].map((name) =>
				readFiles(join(directory, name)),
			);
			assert(expected.size > 0, `doc-typescript wrote nothing for "${format}"`);
			assert(
				[...actual.keys()].join() === [...expected.keys()].join(),
				`"${format}" lacks files: ${[...actual.keys()].join(', ')}`,
			);
			for (const [file, content] of expected) {
				assert(actual.get(file) === content, `doc-typescript -f ${format} writes a different ${file}`);
			}
			assert(
				format !== 'html' || actual.has('assets/typedoc-github-style.css'),
				'the style sheet of the theme is missing',
			);
		}),
	);
	done('doc-typescript writes the same files in every format');
}

/** Creates a project with TypeScript, Svelte and a release history. */
async function createProject(directory: string, tarball: string): Promise<void> {
	write(directory, {
		'.gitignore': 'node_modules\n',
		'package.json': JSON.stringify(
			{
				name: 'fixture',
				version: '1.0.0',
				type: 'module',
				files: ['src'],
				scripts: { check: 'true', prepack: 'true' },
			},
			null,
			'\t',
		),
		'tsconfig.json': JSON.stringify({
			compilerOptions: { module: 'NodeNext', baseUrl: '.', paths: { '$lib/*': ['src/lib/*'] } },
		}),
		'README.md':
			'# Table of Content\n\n# Fixture\n\ntext\n\n## Usage\n\n| a | b |\n|---|---|\n| 1 | *2* |\n\n# API\n\nold\n',
		'CHANGELOG.md': '# Changelog\n\n## [1.0.0] - 2026-01-01\n\n### Features\n\n- first release\n',
		'src/index.ts': "import type { T } from './types.js';\nimport { a } from '$lib/a.js';\nexport const x: T = a;\n",
		'src/types.ts': 'export type T = number;\n',
		'src/lib/a.ts': "export { b as a } from './b.js';\nexport const load = () => import('../App.svelte');\n",
		'src/lib/b.ts': 'export const b = 1;\n',
		'src/App.svelte':
			'<script lang="ts">\n\timport { b } from "./lib/b.js";\n\tconst c: number = b;\n</script>\n\n<p>{c}</p>\n',
		'.github/workflows/release.yml': "name: Release\non:\n  push:\n    tags: ['v*']\njobs: {}\n",
	});
	await build({
		absWorkingDir: directory,
		stdin: {
			contents: "import { a } from './src/lib/b.ts'; console.log(a);".replace('{ a }', '{ b as a }'),
			resolveDir: directory,
		},
		bundle: true,
		sourcemap: true,
		outfile: 'bundle.js',
	});
	const typescript = `typescript@${own.devDependencies.typescript}`;
	await mustRun('npm', ['install', '--save-dev', '--no-audit', tarball, typescript, 'svelte@^5'], directory);
	const git = (...args: string[]): Promise<string> =>
		mustRun('git', ['-c', 'user.name=test', '-c', 'user.email=test@example.org', ...args], directory);
	await git('init', '-q', '-b', 'main');
	await git('add', '.');
	await git('commit', '-q', '-m', 'release: v1.0.0');
	await git('tag', 'v1.0.0');
	await git('commit', '-q', '--allow-empty', '-m', 'fix: a bug');
	// a local remote, so that the dry runs get far, but can never reach a real one
	await mustRun('git', ['init', '-q', '--bare', '-b', 'main', join(temp, 'origin.git')], temp);
	await git('remote', 'add', 'origin', join(temp, 'origin.git'));
	await git('push', '-q', '-u', '--tags', 'origin', 'main');
}

const TREEMAP = JSON.stringify({
	title: 'T',
	unit: 'bytes',
	children: [
		{ name: 'a', size: 5 },
		{ name: 'b', size: 3 },
	],
});

/** Every command, with a text that its output or a written file has to contain, if it succeeds. */
const COMMANDS: { args: string[]; stdin?: string; expect?: string; fails?: boolean }[] = [
	// the releases come first, because they need a clean working tree
	{ args: ['release-npm', '--dry-run', '--no-publish', '--bump', 'patch'] },
	// stops because the remote is not on GitHub, like the source does
	{ args: ['release', 'patch', '--dry-run', '--yes'], fails: true },
	{ args: ['check'] },
	{ args: ['deps-graph'], expect: 'App.svelte' },
	{ args: ['deps-graph', '--svg', 'graph.svg'], expect: 'graph.svg' },
	{ args: ['doc-command', 'vrt'], expect: '# Subcommand: `vrt deps-graph`' },
	{ args: ['doc-insert', 'README.md', '# API'], stdin: '## New\n\n- [ ] task\n' },
	{ args: ['doc-toc', 'README.md', '# Table of Content'] },
	{ args: ['treemap', '--svg', 'treemap.svg'], stdin: TREEMAP, expect: 'treemap.svg' },
	{ args: ['bundle-treemap', 'bundle.js'], expect: 'b.ts' },
	{ args: ['release-check', 'v1.0.0', '--notes', 'notes.md'] },
	{ args: ['release-check', 'v9.9.9'], fails: true },
	{ args: ['release-pack', 'packed'] },
	{ args: ['nonsense'], fails: true },
];

/** Compares the package with the source code, command by command and file by file. */
async function testSameBehaviour(tarball: string): Promise<void> {
	const names = ['source', 'package'] as const;
	const base = join(temp, 'base');
	await createProject(base, tarball);
	for (const name of names) cpSync(base, join(temp, name), { recursive: true, verbatimSymlinks: true });

	const call = (name: (typeof names)[number], args: string[], stdin?: string): Promise<Result> => {
		const directory = join(temp, name);
		return name === 'source'
			? run(
					process.execPath,
					[tsx, '--tsconfig', join(root, 'tsconfig.json'), join(root, 'src/index.ts'), ...args],
					directory,
					stdin,
				)
			: run(join(directory, 'node_modules/.bin/vrt'), args, directory, stdin);
	};
	const normalize = (name: string, text: string): string => text.replaceAll(join(temp, name), '<project>');

	const help = (await call('source', ['--help'])).stdout;
	const subcommands = [...help.slice(help.indexOf('Commands:')).matchAll(/^ {2}([a-z-]+)/gm)].map((match) => match[1]);
	assert(subcommands.length > 10, `could not read the commands from the help:\n${help}`);
	await Promise.all(
		[[], ...subcommands.filter((name) => name !== 'help').map((name) => [name])].map(async (args) => {
			const [source, packaged] = await Promise.all(names.map((name) => call(name, [...args, '--help'])));
			assert(
				source.code === 0 && source.stdout === packaged.stdout,
				`"${args.join(' ')} --help" differs.\n--- source\n${JSON.stringify(source)}\n--- package\n${JSON.stringify(packaged)}`,
			);
		}),
	);
	done(`the help of all ${subcommands.length} commands is the same`);

	for (const { args, stdin, expect, fails } of COMMANDS) {
		const label = `vrt ${args.join(' ')}`;
		const [source, packaged] = await Promise.all(names.map((name) => call(name, args, stdin)));
		const text = (name: string, { code, stdout, stderr }: Result): string =>
			normalize(name, `exit ${code}\n${stdout}\n${stderr}`);
		const expected = text('source', source);
		const actual = text('package', packaged);
		assert(expected === actual, `"${label}" differs.\n--- source\n${expected}\n--- package\n${actual}`);
		assert((source.code !== 0) === (fails ?? false), `"${label}" ended unexpectedly:\n${expected}`);
		assert(expect === undefined || source.stdout.includes(expect), `"${label}" lacks "${expect}":\n${expected}`);
		done(label + (fails ? ' (fails as expected)' : ''));
	}

	const written = names.map((name) =>
		readdirSync(join(temp, name), { recursive: true })
			.map(String)
			.filter((file) => !/^(node_modules|\.git)(\/|$)/.test(file) && statSync(join(temp, name, file)).isFile())
			.sort(),
	);
	assert(written[0].join() === written[1].join(), `different files were written:\n${written.join('\n')}`);
	for (const file of written[0]) {
		const [source, packaged] = names.map((name) => readFileSync(join(temp, name, file)));
		assert(source.equals(packaged), `${relative(temp, file)} differs`);
	}
	done(`all ${written[0].length} files are the same`);

	// versatiles-map-editor builds its release script on these
	const library =
		"const c = await import('@versatiles/release-tool/dist/lib/changelog.js'); const g = await import('@versatiles/release-tool/dist/lib/git.js'); console.log(typeof c.generateChangelogEntry, typeof c.updateChangelog, typeof g.getSuggestedBump, typeof g.parseConventionalCommit)";
	const types = await mustRun(process.execPath, ['--input-type=module', '-e', library], join(temp, 'package'));
	assert(types.trim() === 'function function function function', `the library entries are incomplete: ${types}`);
	write(join(temp, 'package'), {
		'types/index.ts':
			"import { updateChangelog } from '@versatiles/release-tool/dist/lib/changelog.js';\nimport type { ParsedCommit } from '@versatiles/release-tool/dist/lib/git.js';\nexport const f: typeof updateChangelog = updateChangelog;\nexport type C = ParsedCommit;\n",
		'types/tsconfig.json': JSON.stringify({
			compilerOptions: { module: 'NodeNext', strict: true, noEmit: true, types: [] },
		}),
	});
	await mustRun('npx', ['tsc', '-p', 'types'], join(temp, 'package'));
	done('the modules used by other repos can be imported, with types');
}

try {
	const packed = JSON.parse(
		await mustRun('npm', ['pack', '--ignore-scripts', '--json', '--pack-destination', temp], root),
	) as { filename: string; size: number }[] | Record<string, { filename: string; size: number }>;
	const [{ filename, size }] = Object.values(packed);
	assert(size / 1024 <= MAX_PACKED_KB, `the tarball has ${Math.round(size / 1024)} kB, more than ${MAX_PACKED_KB} kB`);
	done(`packed ${filename}, ${Math.round(size / 1024)} kB`);

	const tarball = join(temp, filename);
	await Promise.all([testPlainInstall(tarball), testDocTypescript(tarball), testSameBehaviour(tarball)]);
} catch (error) {
	console.error(`✘ ${error instanceof Error ? error.message : String(error)}`);
	process.exitCode = 1;
} finally {
	rmSync(temp, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
}
