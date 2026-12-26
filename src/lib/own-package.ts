import { existsSync, readFileSync } from 'fs';

/** The parts of vrt's own package.json that it needs at runtime. */
export interface OwnPackage {
	version: string;
	peerDependencies: Record<string, string>;
}

/**
 * Reads vrt's own package.json. It is searched upwards, because the bundled code is not in the
 * same directory as the source file it comes from.
 */
export function readOwnPackage(): OwnPackage {
	let url = new URL('./package.json', import.meta.url);
	while (!existsSync(url)) {
		const parent = new URL('../package.json', url);
		if (parent.href === url.href) throw new Error('could not find the package.json of vrt');
		url = parent;
	}
	return JSON.parse(readFileSync(url, 'utf8')) as OwnPackage;
}
