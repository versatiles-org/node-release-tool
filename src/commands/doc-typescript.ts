import type { Application } from 'typedoc';
import { panic, warn } from '../core/log.js';
import { readOwnPackage } from '../lib/own-package.js';

/** The function that a TypeDoc plugin exports as `load`. */
type TypedocPlugin = (app: Application) => void;

/**
 * Output format for generated TypeScript documentation.
 */
export type DocFormat = 'markdown' | 'wiki' | 'html';

/**
 * Options for generating TypeScript documentation.
 */
export interface TypescriptDocOptions {
	/** Path to the entry point file (default: './src/index.ts') */
	input?: string;
	/** Output directory for generated docs (default: './docs') */
	output?: string;
	/** Documentation format: 'markdown', 'wiki', or 'html' (default: 'markdown') */
	format?: DocFormat;
	/** Suppress info-level logging (default: false) */
	quiet?: boolean;
}

/**
 * Generates TypeScript documentation using TypeDoc.
 *
 * TypeDoc is an optional peer dependency, which only projects that use this command have to install.
 * The plugins of the formats are part of vrt.
 *
 * Supports multiple output formats:
 * - `markdown`: Standard Markdown files using typedoc-plugin-markdown
 * - `wiki`: GitHub Wiki compatible Markdown using typedoc-github-wiki-theme
 * - `html`: HTML documentation using typedoc-github-theme
 *
 * @param options - Configuration options for documentation generation
 * @throws {VrtError} If project conversion fails or validation errors occur
 *
 * @example
 * ```ts
 * // Generate markdown docs from default entry point
 * await generateTypescriptDocs({ format: 'markdown' });
 *
 * // Generate HTML docs to custom directory
 * await generateTypescriptDocs({
 *   input: './src/main.ts',
 *   output: './api-docs',
 *   format: 'html'
 * });
 * ```
 */
export async function generateTypescriptDocs(options: TypescriptDocOptions): Promise<void> {
	const { input, output, quiet } = options;
	const format = options.format ?? 'markdown';
	const isMarkdown = format !== 'html';

	const td = await loadTypedoc();
	const plugin = await loadPlugins(format);

	const app = await td.Application.bootstrapWithPlugins(
		{
			entryPoints: [input ?? './src/index.ts'],
			out: output ?? './docs',
			plugin,
			logLevel: quiet ? 'Warn' : 'Info',
			highlightLanguages: ['typescript', 'javascript', 'json', 'shell', 'bash', 'sh', 'css', 'html'],
			groupOrder: ['Classes', 'Variables', 'Functions', '*'],
		},
		[new td.TypeDocReader(), new td.PackageJsonReader(), new td.TSConfigReader()],
	);

	app.options.setValue('readme', 'none');

	if (isMarkdown) {
		app.options.setValue('hidePageHeader', true);
		app.options.setValue('classPropertiesFormat', 'table');
		app.options.setValue('enumMembersFormat', 'table');
		app.options.setValue('indexFormat', 'table');
		app.options.setValue('interfacePropertiesFormat', 'table');
		app.options.setValue('parametersFormat', 'table');
		app.options.setValue('propertiesFormat', 'table');
		app.options.setValue('propertyMembersFormat', 'table');
		app.options.setValue('typeDeclarationFormat', 'table');
	}

	if (format === 'html') {
		app.options.setValue('githubPages', true);
	}

	const project = await app.convert();
	if (!project) panic('Failed to convert project');

	app.validate(project);

	if (app.logger.hasWarnings()) warn('Warnings found during validation');
	if (app.logger.hasErrors()) panic('Errors found during validation');

	await app.generateOutputs(project);

	if (app.logger.hasWarnings()) warn('Warnings found during validation');
	if (app.logger.hasErrors()) panic('Errors found during validation');
}

/**
 * Loads TypeDoc, or stops with the command that installs it.
 */
async function loadTypedoc(): Promise<typeof import('typedoc')> {
	try {
		return await import('typedoc');
	} catch (error) {
		// anything else is a problem inside of the installed package
		if ((error as NodeJS.ErrnoException).code !== 'ERR_MODULE_NOT_FOUND') throw error;
		const range = readOwnPackage().peerDependencies.typedoc;
		panic(`"vrt doc-typescript" needs TypeDoc, please run: npm install --save-dev "typedoc@${range}"`);
	}
}

/**
 * Loads the plugins of a format. They are passed to TypeDoc as functions instead of names, so that
 * they can be bundled with vrt. They import TypeDoc themselves, so it has to be loaded first.
 */
async function loadPlugins(format: DocFormat): Promise<TypedocPlugin[]> {
	if (format === 'html') {
		// @ts-expect-error: the package has no type declarations
		return [((await import('typedoc-github-theme')) as { load: TypedocPlugin }).load];
	}
	// the Markdown plugins declare their own kind of application, which the first one turns it into
	const plugins = [(await import('typedoc-plugin-markdown')).load as TypedocPlugin];
	if (format === 'wiki') plugins.push((await import('typedoc-github-wiki-theme')).load as TypedocPlugin);
	return plugins;
}
