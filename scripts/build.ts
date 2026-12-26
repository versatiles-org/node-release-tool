/**
 * Bundles vrt and its dependencies into `dist`, so that installing it brings almost no packages.
 *
 * Everything that is bundled belongs in `devDependencies`. What stays outside is listed in
 * `EXTERNAL`, and has to be declared in package.json (see `src/package.test.ts`).
 */
import { build, type Metafile, type Plugin } from 'esbuild';
import { chmodSync, cpSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { isBuiltin } from 'node:module';
import { join } from 'node:path';

const root = new URL('../', import.meta.url).pathname;
const dist = join(root, 'dist');

/**
 * Files that other repos import directly, next to the command line tool.
 * versatiles-map-editor builds its release script on them.
 */
const LIBRARY_ENTRIES = ['src/lib/changelog.ts', 'src/lib/git.ts'];

/** Packages that are not bundled, and the reason why. */
const EXTERNAL = [
	'elkjs', // a normal dependency: a single large package, licensed under EPL or GPL
	'typedoc', // an optional peer dependency: large, and projects import it in their own configuration
	'typescript', // the one of the analyzed project is used
];

/** Modules that are never loaded here, but that bundled packages mention. */
const UNUSED = [
	'enhanced-resolve/lib/createInnerCallback', // tsconfig-paths-webpack-plugin: only with webpack < 5
	'prettier', // typedoc-plugin-markdown: only with its option "formatWithPrettier"
];

/** Licences that allow shipping a package as part of the bundle if its notice is included. */
const ALLOWED_LICENSES = ['MIT', 'ISC', 'Apache-2.0', 'BlueOak-1.0.0', 'BSD-2-Clause', 'BSD-3-Clause', '0BSD'];

/** The report formats of dependency-cruiser that `vrt deps-graph` uses. */
const REPORT_FORMATS = ['./json.mjs', './mermaid.mjs'];

/** Where the style sheet of typedoc-github-theme is put, relative to `dist`. */
const THEME_ASSETS = 'assets/typedoc-github-theme';

/** Changes to bundled files, for code that only works in its own package. */
const PATCHES = [
	{
		// Picks the module of a report format at runtime, which a bundler can not follow. The
		// replacement names the formats that are used.
		file: /[\\/]dependency-cruiser[\\/]src[\\/]report[\\/]index\.mjs$/,
		search: 'await import(lModuleToImport)',
		replacement: `await ({ ${REPORT_FORMATS.map((file) => `'${file}': () => import('${file}')`).join(', ')} })[lModuleToImport]()`,
	},
	{
		// Copies the style sheet from its own package. In the bundle, this code is in `dist/chunks`.
		file: /[\\/]typedoc-github-theme[\\/]dist[\\/]GitHubTheme\.js$/,
		search: "'../src/assets/'",
		replacement: `'../${THEME_ASSETS}/'`,
	},
];

/** The patches that were applied, to notice if a file is not part of the bundle anymore. */
const applied = new Set<RegExp>();

/** Applies the patches, and stops the build if the code to replace is not there exactly once. */
const applyPatches: Plugin = {
	name: 'apply-patches',
	setup(context) {
		for (const { file, search, replacement } of PATCHES) {
			context.onLoad({ filter: file }, ({ path }) => {
				const parts = readFileSync(path, 'utf8').split(search);
				if (parts.length !== 2) {
					throw new Error(`${path} has changed: expected one "${search}", got ${parts.length - 1}`);
				}
				applied.add(file);
				return { loader: 'js', contents: parts.join(replacement) };
			});
		}
	},
};

/** Returns the directories of all packages that are part of the bundle. */
function bundledPackages(metafile: Metafile): string[] {
	const directories = Object.keys(metafile.inputs)
		.map((file) => /^(.*node_modules\/(?:@[^/]+\/)?[^/]+)\//.exec(file)?.[1])
		.filter((directory) => directory !== undefined);
	return [...new Set(directories)].sort();
}

/** Collects the licences of the bundled packages, which have to be shipped with them. */
function collectLicenses(directories: string[]): string {
	const sections = directories.map((directory) => {
		const pkg = JSON.parse(readFileSync(join(root, directory, 'package.json'), 'utf8')) as {
			name: string;
			version: string;
			license?: string;
		};
		const id = `${pkg.name}@${pkg.version}`;
		if (!ALLOWED_LICENSES.includes(pkg.license ?? '')) {
			throw new Error(`${id} can not be bundled: its licence "${pkg.license}" is not in ALLOWED_LICENSES`);
		}
		const files = readdirSync(join(root, directory)).filter((name) => /^(licen[sc]e|copying|notice)/i.test(name));
		if (!files.some((name) => !/^notice/i.test(name))) {
			throw new Error(`${id} can not be bundled: it has no licence file that could be shipped`);
		}
		const texts = files.sort().map((name) => readFileSync(join(root, directory, name), 'utf8').trim());
		return [`${id} (${pkg.license})`, ...texts].join('\n\n');
	});
	return (
		['The files in this directory contain the following packages.', ...sections].join(`\n\n${'-'.repeat(80)}\n\n`) +
		'\n'
	);
}

/** Fails if the bundle loads a package that is not known to be available at runtime. */
function checkExternals(metafile: Metafile): void {
	const imports = Object.values(metafile.outputs)
		.flatMap((output) => output.imports)
		.filter((entry) => entry.external)
		.map((entry) => entry.path);
	const unknown = imports.filter(
		(path) =>
			!isBuiltin(path) &&
			!UNUSED.includes(path) &&
			!EXTERNAL.some((name) => path === name || path.startsWith(name + '/')),
	);
	if (unknown.length > 0)
		throw new Error(`the bundle imports undeclared packages: ${[...new Set(unknown)].join(', ')}`);
}

rmSync(dist, { recursive: true, force: true });

const { metafile } = await build({
	absWorkingDir: root,
	entryPoints: ['src/index.ts', ...LIBRARY_ENTRIES],
	outbase: 'src',
	outdir: dist,
	bundle: true,
	// commands load what they need on demand, and the entry points share their code
	splitting: true,
	format: 'esm',
	platform: 'node',
	target: 'node20',
	// not minified, so that stack traces stay readable
	chunkNames: 'chunks/[name]-[hash]',
	external: [...EXTERNAL.flatMap((name) => [name, `${name}/*`]), ...UNUSED],
	plugins: [
		applyPatches,
		{
			// esbuild does not know every built-in module without its prefix
			name: 'node-prefix',
			setup: (context) =>
				context.onResolve({ filter: /^readline\/promises$/ }, ({ path }) => ({
					path: `node:${path}`,
					external: true,
				})),
		},
	],
	// bundled CommonJS packages call require() for built-in modules
	banner: {
		js: "import { createRequire as __createRequire } from 'node:module';\nconst require = __createRequire(import.meta.url);",
	},
	legalComments: 'none', // THIRD-PARTY-LICENSES.txt has the full texts
	metafile: true,
	logLevel: 'warning',
});

for (const { file } of PATCHES) {
	if (!applied.has(file)) throw new Error(`nothing was patched: ${file} is not part of the bundle`);
}
checkExternals(metafile);

const packages = bundledPackages(metafile);
writeFileSync(join(dist, 'THIRD-PARTY-LICENSES.txt'), collectLicenses(packages));
cpSync(join(root, 'node_modules/typedoc-github-theme/src/assets'), join(dist, THEME_ASSETS), { recursive: true });
chmodSync(join(dist, 'index.js'), 0o755);

const size = Object.values(metafile.outputs).reduce((sum, output) => sum + output.bytes, 0);
console.log(`Bundled ${packages.length} packages into ${Math.round(size / 1024)} kB`);
