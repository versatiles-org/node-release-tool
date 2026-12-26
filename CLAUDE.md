# node-release-tool

## Dependencies

- `vrt` is published as a bundle (`scripts/build.ts`). A package it uses belongs in `devDependencies`, except for `elkjs` and `typedoc`, an optional peer dependency for `doc-typescript`.
- A vulnerability in a bundled package reaches users only with a new release of `vrt`: their `npm audit` can't see it.
- `npm run test:package` runs every command from both the source and the packed tarball and compares them. Add new commands to its list.
- `dist/lib/changelog.js` and `dist/lib/git.js` are imported by `versatiles-map-editor`, so keep them as entry points.
- Keep the `minimatch` entry under `overrides` in `package.json`. `typedoc` asks for an older major version, and CI's audit step depends on the override. It can go once `typedoc` itself accepts the version we set there.
- After changing dependencies or overrides, also run `npm audit`. CI runs it, but `npm run check` doesn't, and `vrt release` refuses to release a tag whose CI hasn't passed.
- `overrides` only affects this repo. npm ignores it when the package is installed as a dependency.
