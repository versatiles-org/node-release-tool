# Migration guide

## From version 3.0.0 to 3.0.1

`vrt` is now a bundle, so installing it adds 1 other package instead of about 150. If you use `vrt doc-typescript`, you have to install TypeDoc yourself:

```bash
npm i -D typedoc
```

The plugins for its formats are part of `vrt`. If TypeDoc is missing, the command tells you what to install.

## From version 2 to 3

`vrt deps-upgrade` now respects the version ranges in your package.json. Before, it upgraded every dependency to its latest version, whatever range was declared.

| Command                            | Version 2                     | Version 3                          |
| ---------------------------------- | ----------------------------- | ---------------------------------- |
| `vrt deps-upgrade`                 | latest versions, incl. majors | highest versions your ranges allow |
| `vrt deps-upgrade --target latest` | not available                 | latest versions, incl. majors      |

So the range you declare now decides what a routine upgrade may change.

### How to specify versions

| You want                               | Declare    | `vrt deps-upgrade` changes it to, e.g. |
| -------------------------------------- | ---------- | -------------------------------------- |
| minor releases and patches (the usual) | `"^7.0.0"` | `"^7.8.6"`                             |
| only patches                           | `"~2.2.0"` | `"~2.2.3"`                             |
| no upgrades at all                     | `"9.0.0"`  | stays `"9.0.0"`                        |

Use `^` unless you have a reason not to. Use `~` for packages that break things in minor releases, and an exact version for packages you want to raise by hand.

Watch out for these:

- **Exact versions no longer move.** Version 2 raised `"9.0.0"` to the latest version, version 3 never touches it, so it doesn't get security patches either. If a version was pinned only by accident, add `^`.
- **`^` is stricter below 1.0.0.** `"^0.28.2"` only gets patches (`0.28.x`), because a new minor version may be breaking there. Use `--target latest` to get from `0.28` to `0.29`.
- **Avoid open ranges** such as `"*"`, `"latest"` or `">=4.0.0"`. They allow major releases, so these can still be installed, without any change in package.json.
- **`peerDependencies` are not changed**, as before.

### What to do

1. Go through `dependencies` and `devDependencies` and check that each range says what you want, especially exact versions.
2. Run `npm run upgrade` for routine upgrades.
3. Watch for the list of newer versions outside of your ranges, which `vrt deps-upgrade` prints at the end. When you have time for them, upgrade with:

   ```bash
   npx vrt deps-upgrade --target latest
   ```

   This keeps the prefix, so `"~2.2.0"` becomes e.g. `"~4.0.7"`. It also raises exact versions.

If you prefer the old behaviour, set `scripts.upgrade` to `vrt deps-upgrade --target latest`. `vrt check` then prints a note, but doesn't fail.

### Ignored dependencies

`vrt.depsUpgrade.ignore` and `--ignore` work as before, with both targets. If an entry only repeats what the declared range already says, such as `"path-to-regexp@<7.0.0"` next to `"path-to-regexp": "^6.3.0"`, a routine upgrade doesn't need it anymore. Keep it if the package must also be held back with `--target latest`.
