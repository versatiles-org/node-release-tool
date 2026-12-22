# node-release-tool

## Dependencies

- Keep the `minimatch` entry under `overrides` in `package.json`. `typedoc` asks for an older major version, and CI's audit step depends on the override. It can go once `typedoc` itself accepts the version we set there.
- After changing dependencies or overrides, also run `npm audit --omit dev`. CI runs it, but `npm run check` doesn't, and `vrt release` refuses to release a tag whose CI hasn't passed.
- `overrides` only affects this repo. npm ignores it when the package is installed as a dependency.
