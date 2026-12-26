import { readFileSync } from 'fs';
import { expect, it } from 'vitest';
import { readOwnPackage } from './own-package.js';

it('should read the package.json of vrt', () => {
	const expected = JSON.parse(readFileSync(new URL('../../package.json', import.meta.url), 'utf8')) as unknown;

	expect(readOwnPackage()).toStrictEqual(expected);
});
