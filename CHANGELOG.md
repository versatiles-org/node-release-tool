# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [3.0.1] - 2026-12-26

### Features

- **deps-upgrade:** upgrade the package.json of workspace packages as well ([61c52c7](https://github.com/versatiles-org/node-release-tool/commit/61c52c745bdfcb525b2542ed12c6e658ede56c14))

### Build System

- publish vrt as a bundle with elkjs as its only dependency ([c520a5c](https://github.com/versatiles-org/node-release-tool/commit/c520a5cf772db20a3725ac92b5ac81f3788692ab))

## [3.0.0] - 2026-12-25

### Breaking Changes

- stay within the declared version ranges by default, add --target latest for major upgrades ([ab8616f](https://github.com/versatiles-org/node-release-tool/commit/ab8616f1599ebc403ea7eb577ef7b4f3e975d171))

### Features

- **deps-upgrade:** list newer versions outside of the declared ranges ([2110962](https://github.com/versatiles-org/node-release-tool/commit/2110962c7fdc9da0694c52c5d302d3dde80562aa))

### Documentation

- add CLAUDE.md for dependency management guidelines ([6b3627c](https://github.com/versatiles-org/node-release-tool/commit/6b3627c8b9e9762de083ea3c4552610228491281))
- add migration guide for the new deps-upgrade default ([4f49f49](https://github.com/versatiles-org/node-release-tool/commit/4f49f49814f1287371a68d71f2b972348e1a9e9f))

### Chores

- update dependencies in package.json ([1526712](https://github.com/versatiles-org/node-release-tool/commit/152671217b91151315352dc9cb7e3af50b00ce95))
- update @inquirer/select to version 7.1.0 ([59b1099](https://github.com/versatiles-org/node-release-tool/commit/59b10994d3437e6df83588911fe79ad23a442f8c))

## [2.24.0] - 2026-12-06

### Features

- **release:** refuse to release a tag whose CI hasn't passed, closes #65 ([6fbf4ea](https://github.com/versatiles-org/node-release-tool/commit/6fbf4eab9bf87ba7774b857bd93baa4349cb716f))

### Chores

- update dependencies to latest versions ([8653a29](https://github.com/versatiles-org/node-release-tool/commit/8653a2991a0f27970cb073b537c31538d45f9528))

## [2.23.1] - 2026-11-27

### Breaking Changes

- detect BREAKING CHANGE footers in commit bodies, closes #64 ([29aaf41](https://github.com/versatiles-org/node-release-tool/commit/29aaf4100fed37dc0e1b7b9f8a2f1b5c485037e6))

### Bug Fixes

- escape all regex metacharacters in changelog lookup and separate shell spawn sites ([7b09251](https://github.com/versatiles-org/node-release-tool/commit/7b0925125bb662c813416ff258780d328b302e41))

### Tests

- **shell:** run node instead of sh in exec tests ([c8f3958](https://github.com/versatiles-org/node-release-tool/commit/c8f395893e81600877f7641c56d6b29ddef3a085))

### Chores

- update dependencies to latest versions ([996bded](https://github.com/versatiles-org/node-release-tool/commit/996bded298328a5411d8f8029732486e9d34097e))
- update dependencies to latest versions ([7d96410](https://github.com/versatiles-org/node-release-tool/commit/7d96410b03495ca1b78eac68b6d9ead77f17571d))
- update dependencies to latest versions ([a1073d7](https://github.com/versatiles-org/node-release-tool/commit/a1073d79b56534462b8c8a4ac5235a57b4c8854f))

## [2.23.0] - 2026-11-10

### Features

- **release:** show the release notes in a box ([85963c5](https://github.com/versatiles-org/node-release-tool/commit/85963c5832f83dcbf78541fe18a273922e457add))

### Bug Fixes

- **release:** show finished steps in green and format the release notes ([7fc70d7](https://github.com/versatiles-org/node-release-tool/commit/7fc70d7a9195a9e858b66bdfda49159d2ef0aca3))

### Documentation

- **release:** make required reviewers optional and recommend tag restrictions, closes #61 ([57f5f42](https://github.com/versatiles-org/node-release-tool/commit/57f5f423ebfc0017cbe2e6393522841419f4dd4b))

## [2.22.0] - 2026-11-10

### Features

- **dependencies:** add nonrecursive-glob-match and update minimatch version ([0a1692d](https://github.com/versatiles-org/node-release-tool/commit/0a1692dc76f3d80067e2f98c9c1f5b3fe3a29c39))
- **release:** add vrt release and a reusable release workflow with trusted publishing (#61) ([5cbe0fc](https://github.com/versatiles-org/node-release-tool/commit/5cbe0fc87415293c7c2abbc081a0449050088876))
- **deps-graph:** add --merge-incoming to merge edges into a directory ([7348e17](https://github.com/versatiles-org/node-release-tool/commit/7348e173d1d6aa79e9bde4fd6a4ce30d8d43e423))
- **ci:** add Node.js version 26 to CI matrix ([a2de9a4](https://github.com/versatiles-org/node-release-tool/commit/a2de9a41603ede5d9619f90e4446c4609fe386f0))
- **release:** update release script and add GitHub Actions workflow for publishing ([d54a5f4](https://github.com/versatiles-org/node-release-tool/commit/d54a5f48a6ca54552e63d7f9e78089726753834d))

### Bug Fixes

- **deps-graph:** use module.registerHooks, since Node 26 deprecates module.register ([861a162](https://github.com/versatiles-org/node-release-tool/commit/861a162553c39fbd1f88482f4b598772c87c1df7))

### Code Refactoring

- move log and errors into src/core ([5d4143b](https://github.com/versatiles-org/node-release-tool/commit/5d4143baf52c841bb8152e052833c8f75da67019))
- move shell into src/core ([498016c](https://github.com/versatiles-org/node-release-tool/commit/498016c9e05c285a69558643754b84e86f44f3ff))

### Documentation

- add funding information to package.json ([147a16e](https://github.com/versatiles-org/node-release-tool/commit/147a16e3e5aa56e10b652d1ffa61cf28400c996b))

### Tests

- **doc-command:** emit close after the mock's stdio streams end ([d3c41df](https://github.com/versatiles-org/node-release-tool/commit/d3c41df78489755572e8015b095b12179a9b617f))

### Chores

- update dependencies and devDependencies in package.json ([088bf10](https://github.com/versatiles-org/node-release-tool/commit/088bf10b86eb1c82d9a0a7fb6110ad9a32dffd6e))

## [2.21.0] - 2026-11-03

### Features

- **release-npm:** wait until npm serves the published version ([2b46b04](https://github.com/versatiles-org/node-release-tool/commit/2b46b04966b0d6764951fbc4da0d61aad34b9eeb))

### Bug Fixes

- **log:** keep messages logged during a check out of its progress line ([5a6c7cd](https://github.com/versatiles-org/node-release-tool/commit/5a6c7cdf93909a4fad65af8856a648964109d127))

### Build System

- **deps:** bump markdown-it ([981513b](https://github.com/versatiles-org/node-release-tool/commit/981513baa7ab100fa1740a4a4c2a0872d91fd859))

## [2.20.0] - 2026-10-09

### Features

- add --no-publish option to release command and update related tests ([cc3bb01](https://github.com/versatiles-org/node-release-tool/commit/cc3bb01e16e1560564f6a329af29ba875e8ae616))
- add --no-audit option to disable fixing known vulnerabilities during dependency upgrades ([96d6a82](https://github.com/versatiles-org/node-release-tool/commit/96d6a826c2a5c8d23836de26ee9d8f5b061d8929))
- enhance dependency upgrade process and shell command management ([a830fa8](https://github.com/versatiles-org/node-release-tool/commit/a830fa87e54ffd999d7a0c6a2683806e04faeb1a))

### Bug Fixes

- update typescript-eslint and @inquirer/select dependencies to latest versions ([3fa1033](https://github.com/versatiles-org/node-release-tool/commit/3fa1033d838860cebffc2cc4814f7ea3a2e8101b))

### Code Refactoring

- streamline release function by extracting package.json reading and dry-run logic into separate functions ([27cd85f](https://github.com/versatiles-org/node-release-tool/commit/27cd85f62d33b0de2b43ce2beba28e2de7047531))

### Documentation

- upgrade graph ([e6a317c](https://github.com/versatiles-org/node-release-tool/commit/e6a317c6edb845f444ccc0033066cca5a6623dc3))

### Chores

- upgrade package-lock.json ([9754140](https://github.com/versatiles-org/node-release-tool/commit/97541402448d608f53ef64e47089a3409af013dd))

## [2.19.1] - 2026-10-03

### Bug Fixes

- add ignore rule for typescript dependency in dependabot configuration ([09bdef0](https://github.com/versatiles-org/node-release-tool/commit/09bdef00337b4399116cf59f49174adf25224088))
- update brace-expansion and markdown-it dependencies to latest versions ([c91ba7b](https://github.com/versatiles-org/node-release-tool/commit/c91ba7be13d53af288afc86c3818fc8bdfb20dae))

### Chores

- update dependencies to latest versions ([0a616c6](https://github.com/versatiles-org/node-release-tool/commit/0a616c660a2a68f1ddf465a2a09758140d58d76e))

## [2.19.0] - 2026-09-29

### Features

- add --barrel option to CLI and update deps-graph functionality to handle barrel imports ([7101f54](https://github.com/versatiles-org/node-release-tool/commit/7101f54025803ae9bd728d3765e20abdca3c9ec6))

### Bug Fixes

- enhance edge ordering in SVG graph rendering to prevent crossings ([3264316](https://github.com/versatiles-org/node-release-tool/commit/3264316c65b79c274eff6529fd32b582a1d95fd6))
- improve crossing minimization in SVG graph layout for better edge clarity ([a083ef4](https://github.com/versatiles-org/node-release-tool/commit/a083ef43599c25e829f56f999d1eb25e1e1ceb67))

### Documentation

- update dep chart ([c83c5fa](https://github.com/versatiles-org/node-release-tool/commit/c83c5fa68e5d080d452fd7a2295a2b59259c73fd))

## [2.18.1] - 2026-09-28

### Bug Fixes

- add mergeDuplicateModules function to handle duplicate module entries in dependency graph ([6cd9083](https://github.com/versatiles-org/node-release-tool/commit/6cd90833d527b059376081a3e69e820b4557f93e))

## [2.18.0] - 2026-09-27

### Features

- add support for SvelteKit aliases in dependency graph generation ([1c070d8](https://github.com/versatiles-org/node-release-tool/commit/1c070d8faa884fa5f193da06668ad3008e7e2efa))
- resolve path aliases from tsconfig.json in deps-graph, fixes #58 ([27905f3](https://github.com/versatiles-org/node-release-tool/commit/27905f3fb3306861e047ca6bc9b03de50959ff24))
- warn about imports missing in the deps-graph ([6e8807f](https://github.com/versatiles-org/node-release-tool/commit/6e8807fde7761364856f46974821a1fbb443361e))
- map imports of workspace build output to source files in deps-graph ([0547aec](https://github.com/versatiles-org/node-release-tool/commit/0547aec1d44b568f6f2a01d4ea66be89e7f2d975))
- compile Svelte components with the project's compiler options in deps-graph ([b35d951](https://github.com/versatiles-org/node-release-tool/commit/b35d951461466a472e26d18c58956a379b1421c7))
- exclude spec files, **tests** and all test file extensions from deps-graph ([68f60f7](https://github.com/versatiles-org/node-release-tool/commit/68f60f760e2cc826c30669c44785000d766afd73))

### Chores

- update dependencies to latest versions ([6eeb22b](https://github.com/versatiles-org/node-release-tool/commit/6eeb22bd1e308a5f033694332a4a0d27df8faddb))

## [2.17.0] - 2026-09-22

### Features

- add --include option to analyze specific directories in dependency graph ([4a82430](https://github.com/versatiles-org/node-release-tool/commit/4a82430daa814fc0870bfa1462a1aad1e0e970b1))

### Code Refactoring

- update SVG styles and rendering for directory nodes ([0d3a548](https://github.com/versatiles-org/node-release-tool/commit/0d3a548d760ec1a46ed34310966cbbb18194bed4))

### Chores

- update dependencies to latest versions in package.json and package-lock.json ([6d31acb](https://github.com/versatiles-org/node-release-tool/commit/6d31acb6a133c4feff15996ef5f8065ddc067679))

## [2.16.0] - 2026-09-20

### Features

- add bundle-treemap command to visualize bundle composition ([2aeff6d](https://github.com/versatiles-org/node-release-tool/commit/2aeff6dc4bf8bf27a10b0867784b4327cd331f42))
- enhance directory removal logic with retry mechanism for macOS compatibility ([ed67c35](https://github.com/versatiles-org/node-release-tool/commit/ed67c352fabd8e9045012f663aa702092a8e0658))
- add stdin support to Shell.exec and implement writeSvgImage tests ([edf7c50](https://github.com/versatiles-org/node-release-tool/commit/edf7c500108b549bd1d5ac4e97a31990c8e828bc))

## [2.15.0] - 2026-09-19

### Features

- implement ESM resolve hook and loadDependencyCruiser for improved module resolution ([fc6f1d9](https://github.com/versatiles-org/node-release-tool/commit/fc6f1d979157989e02cad5fcd6755c8bd2084e83))

## [2.14.0] - 2026-09-17

### Features

- add treemap command to render and output treemap SVGs ([7964292](https://github.com/versatiles-org/node-release-tool/commit/796429207b4a48e026fc2d280be224214602e852))

## [2.13.0] - 2026-09-16

### Features

- add SVG output option for dependency graph generation ([8e2e41b](https://github.com/versatiles-org/node-release-tool/commit/8e2e41ba51afc1df7cc5d83063818520b8e7a82e))
- update dependency graph generation to use SVG output and add git ignore warning ([b7f96a5](https://github.com/versatiles-org/node-release-tool/commit/b7f96a57c31aa03bf5411ac89a82232177d6e4cf))
- update SVG dependency graph layout and tests ([86e1583](https://github.com/versatiles-org/node-release-tool/commit/86e1583b470c06e8b53cba994b90b0cfe76b1cea))
- add hover highlighting for dependency graph edges and nodes ([ccfb658](https://github.com/versatiles-org/node-release-tool/commit/ccfb658b410bca4c09f1ba4b53fe84d847291c8e))

### Code Refactoring

- update SVG rendering to use Helvetica font and adjust dimensions ([6368345](https://github.com/versatiles-org/node-release-tool/commit/6368345661c417d9e41056dca94fec0355f04ec6))

## [2.12.0] - 2026-09-16

### Features

- add support for configuration via vrt.config.json for deps-graph options ([e2e4037](https://github.com/versatiles-org/node-release-tool/commit/e2e4037f3ee5a10a90083badcde9a2de3cfeae9f))

## [2.11.0] - 2026-09-16

### Features

- add subgraph direction option to deps-graph command and update related tests ([f879835](https://github.com/versatiles-org/node-release-tool/commit/f8798358aa8a077acfbf5d28e4d3df167ec3293d))
- add --merge-outgoing option to deps-graph command and update related tests ([86a6d89](https://github.com/versatiles-org/node-release-tool/commit/86a6d892155c3f8999f3a9c7f48682ab4c081bbe))

### Chores

- update dependencies to latest versions ([da0e904](https://github.com/versatiles-org/node-release-tool/commit/da0e9043fd3d205ecd16d2e2f21d8ceecbe29273))

## [2.10.0] - 2026-09-06

### Features

- add --no-peer option to upgradeDependencies for ignoring peer dependency ranges ([51591cf](https://github.com/versatiles-org/node-release-tool/commit/51591cfc0e16f90d2b28f009886edfb284ec5348))
- enhance upgradeDependencies to temporarily park modules during upgrades ([cc98f72](https://github.com/versatiles-org/node-release-tool/commit/cc98f725895aabf3f79c7b1790b5e95fbc8c105a))
- add environment variable support to Shell class ([7345226](https://github.com/versatiles-org/node-release-tool/commit/73452260a0be156481d21b64df7db7072042e278))
- refactor command execution to use Shell class for improved error handling and output management ([b336a92](https://github.com/versatiles-org/node-release-tool/commit/b336a9201c5b236de87460e889900fdfffa333e0))
- update Shell class to merge environment variables and remove undefined ones ([65c4762](https://github.com/versatiles-org/node-release-tool/commit/65c4762f8ccdf89b5318a9da5180170736516d29))
- add tests for declared dependencies and runtime imports in package.test.ts ([5bdcf9c](https://github.com/versatiles-org/node-release-tool/commit/5bdcf9c25aa5686f216a72f141fdca3e33e25dd8))
- add handling for missing working directory in Shell class ([76c38bd](https://github.com/versatiles-org/node-release-tool/commit/76c38bd2947c267b56e950483a4052dbb86718fd))
- add version bumping functionality and update release command options ([ce61039](https://github.com/versatiles-org/node-release-tool/commit/ce61039fe6fca1bc3705226e29f2fb8a15a6d2de))

### Bug Fixes

- update dependency graph in README for accurate representation ([f5a49cc](https://github.com/versatiles-org/node-release-tool/commit/f5a49cc0854b89c12259660d770b92e6fe80d53b))

### Chores

- remove unused TypeScript ESLint dependencies ([ebc9904](https://github.com/versatiles-org/node-release-tool/commit/ebc99047c3008977dbaddb236d3890af96ca273d))
- update dependencies and devDependencies in package.json ([cec2728](https://github.com/versatiles-org/node-release-tool/commit/cec2728ca41ca952eb62a970b3a712986a2fd4d6))
- move mdast-util-to-markdown dependency to devDependencies ([39f4a6f](https://github.com/versatiles-org/node-release-tool/commit/39f4a6f807e563c8ece575c9c81f97f718f86d8d))

## [2.9.1] - 2026-08-18

### Chores

- add security update groups for GitHub Actions and npm in dependabot configuration ([1a2fa69](https://github.com/versatiles-org/node-release-tool/commit/1a2fa69cfb890a1fd648dd557c4c7979a468d8c6))
- update devDependencies to latest versions ([aa048bd](https://github.com/versatiles-org/node-release-tool/commit/aa048bd7b4e0bb1fe90db14008c29647d503d3b5))

## [2.9.0] - 2026-08-09

### Features

- add ShellError class and integrate error handling in shell commands, fix #55 ([1001252](https://github.com/versatiles-org/node-release-tool/commit/100125211caeee15ad2b930a1484d3ea6d4bd352))
- let deps-upgrade skip or limit pinned dependencies, fix #53 ([fb45a2d](https://github.com/versatiles-org/node-release-tool/commit/fb45a2d8f098e41773adcbec1574cbf60a6bdee8))

### Bug Fixes

- roll back package.json and lockfile when deps-upgrade fails, fix #54 ([376bf0c](https://github.com/versatiles-org/node-release-tool/commit/376bf0ced3edce19db3fb442ba79116e605e3dbc))

### Chores

- update dependencies to latest versions ([92e28e0](https://github.com/versatiles-org/node-release-tool/commit/92e28e0f9eef84d6bc59e816cb7a6cf072a58e23))

## [2.8.2] - 2026-08-01

### Build System

- **deps:** bump the action group with 2 updates ([1efe0be](https://github.com/versatiles-org/node-release-tool/commit/1efe0be15f6127fb9a6254e10e2498babc1cbe31))
- **deps:** bump the npm group with 11 updates ([2819224](https://github.com/versatiles-org/node-release-tool/commit/28192245149bf6cf9d227f18aa81d335a0373eab))
- **deps:** bump actions/setup-node from 6 to 7 in the action group ([2ead831](https://github.com/versatiles-org/node-release-tool/commit/2ead83126d4465f8602a870409953f7128089e03))

### Chores

- update funding information in FUNDING.yml ([fb25f69](https://github.com/versatiles-org/node-release-tool/commit/fb25f69930c561e2220e00fd20c12079be5fc41a))
- update dependencies and devDependencies in package.json ([0673b4c](https://github.com/versatiles-org/node-release-tool/commit/0673b4c2bceffb245950e817b71f0d95566f42ea))

## [2.8.1] - 2026-06-04

### Chores

- update dependencies and devDependencies in package.json ([5b48c91](https://github.com/versatiles-org/node-release-tool/commit/5b48c91499d9de4cc21b16a52384e04af23630e6))

## [2.8.0] - 2026-05-06

### Features

- add GitHub repository URL support in changelog and release notes ([01faef7](https://github.com/versatiles-org/node-release-tool/commit/01faef737defc19de9d0b56a91805cbd3483a482))
- enhance deps-graph command with collapse and exclude options for improved dependency visualization, close #46 ([9470a6e](https://github.com/versatiles-org/node-release-tool/commit/9470a6ef39a328305724c75fdd623c9577ef6b7c))

### Bug Fixes

- update ncu usage in upgradeDependencies function to reflect new API ([d68826d](https://github.com/versatiles-org/node-release-tool/commit/d68826d0dacf66df080ef354a25f5059f007bc27))

### Code Refactoring

- optimize extractTextFromMDAsHTML and convertToFoldable functions for better readability and performance ([f3d7742](https://github.com/versatiles-org/node-release-tool/commit/f3d7742f1c3319e39b2c21bab55f9f993ec13270))
- update script names in CI and package.json for consistency ([9976746](https://github.com/versatiles-org/node-release-tool/commit/9976746673a486b68d2dad64cddac7bd1306ee99))

### Tests

- enhance release function tests for dry-run mode and error handling ([b69d496](https://github.com/versatiles-org/node-release-tool/commit/b69d496beda4b8fc49c33a180d03a9fb326d5675))

### Chores

- update dependencies in package.json ([9e4716b](https://github.com/versatiles-org/node-release-tool/commit/9e4716b72888a41bbb6a856e98044323aafb6769))

## [2.7.5] - 2026-04-02

### Bug Fixes

- simplify extractTextFromMDAsHTML function by removing redundant handling for emphasis and list nodes
- restore rootDir in tsconfig.json for proper directory structure
- update esbuild packages to version 0.27.5 in package-lock.json

### Build System

- **deps:** bump codecov/codecov-action from 5 to 6 in the action group

### Chores

- update dependencies and fix import path

## [2.7.4] - 2026-03-01

### Bug Fixes

- remove deprecated mdast dependency in package.json and package-lock.json
- add typecheck script to check TypeScript types in the check command
- simplify readFileSync mock implementation in release-npm tests
- add @types/mdast to devDependencies in package.json and package-lock.json

## [2.7.3] - 2026-03-01

### Bug Fixes

- ensure test output is silent in vitest configuration

### Chores

- update dependencies in package.json
- add mdast and remark dependencies for improved markdown processing

## [2.7.2] - 2026-02-18

### Bug Fixes

- update README badges for NPM version, downloads, code coverage, CI status, and license
- update foldable argument to accept string input for better usability
- rename entryPoint and outputPath to input and output for consistency
- add "node" types to compilerOptions for improved type checking
- enhance error handling in generateCommandDocumentation for subcommands

### Chores

- update dependencies and devDependencies in package.json

## [2.7.1] - 2026-02-10

### Bug Fixes

- update git push command to use --atomic for safer releases
- remove unnecessary false flag from git commit command
- update upgradeDependencies to use shell.run for removing node_modules and lock file

### Chores

- update devDependencies and dependencies in package.json

## [2.7.0] - 2026-02-04

### Breaking Changes

- add tests for npm auth check and breaking changes in release function

### Features

- implement custom error handling with VrtError class and helper functions
- verify npm authentication before starting release
- add retry logic for transient network failures in release
- parse conventional commits for grouped release notes
- add changelog generation and update functionality
- add performance benchmarking for CLI operations

### Bug Fixes

- update flowchart structure in README for accurate command representation
- update exclude pattern in generateDependencyGraph to include mock files
- update dependency graph in README for accurate representation
- increase complexity threshold in ESLint configuration

### Code Refactoring

- improve extractTextFromMDAsHTML and getMDAnchor functions with exhaustive type checks and improved handling of Markdown nodes
- add strict type definitions for command options

### Documentation

- improve documentation with detailed comments and examples for Git and Shell interfaces
- enhance security warnings in Shell class methods to prevent command injection risks
- add SECURITY.md with vulnerability reporting policy

### Tests

- improve CLI tests with additional command coverage and verbose option handling
- add unit tests for changelog generation and updating functionality
- add some error scenario tests
- improve command documentation tests with subcommand handling
- increase duration threshold in async execution measurement
- adjust async execution duration thresholds in benchmark tests
- add interactive command execution tests in Shell
- add tests for nodeToHtml reference handling

### Build System

- **deps:** bump commander from 14.0.2 to 14.0.3 in the npm group

### CI/CD

- add build artifact validation step

### Chores

- update @types/node and commander dependencies to latest versions
- add .editorconfig for IDE consistency
- add husky and lint-staged for pre-commit hooks
- improve ESLint rules with complexity and promise checks
- update string-width dependency versions in package-lock.json

### Styles

- format YAML and TypeScript
- format YAML and TypeScript files for consistency
