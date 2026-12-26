import { readFileSync } from 'fs';
import { join } from 'path';
import { describe, expect, it } from 'vitest';

const root = new URL('../', import.meta.url).pathname;

const pack = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')) as {
	dependencies: Record<string, string>;
	devDependencies: Record<string, string>;
	peerDependencies: Record<string, string>;
	peerDependenciesMeta: Record<string, { optional?: boolean }>;
};

// What the bundle really imports is checked by scripts/build.ts, and that the package works
// without anything else by scripts/test-package.ts.
describe('declared dependencies', () => {
	it('installs nothing but elkjs, because everything else is bundled', () => {
		expect(Object.keys(pack.dependencies)).toStrictEqual(['elkjs']);
	});

	it('offers TypeDoc as an optional peer dependency', () => {
		expect(Object.keys(pack.peerDependencies)).toStrictEqual(['typedoc']);
		expect(pack.peerDependenciesMeta).toStrictEqual({ typedoc: { optional: true } });
	});

	it('tests with the version of the peer dependency that it asks for', () => {
		for (const [name, range] of Object.entries(pack.peerDependencies)) {
			expect(pack.devDependencies[name], name).toBe(range);
		}
	});
});
