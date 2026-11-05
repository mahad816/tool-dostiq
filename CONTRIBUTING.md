# Contributing

Keep the tool dependency-free and preserve original evidence separately from corrections. Use synthetic fixtures only.

## Make a change

1. Fork and clone this repository, then create a branch for one focused change.
2. Read the README and docs/DATASET.md before changing the dataset or backup format.
3. Run `node --test core.test.cjs` and syntax-check changed JavaScript with `node --check`.
4. Follow TESTING.md for browser changes, including exports, reload recovery, and invalid inputs.
5. Open a pull request explaining the user-visible behavior, test results, and any format compatibility changes.

## Report an issue

Include your OS, browser/version, reproduction steps, expected behavior, actual behavior, and a minimal synthetic dataset. Never attach private recordings or transcripts. Avoid screenshots containing personal information.

## Design constraints

No runtime framework, build step, remote analytics, or automatic uploads. Keep source identities immutable inside review exports. Document limitations and do not treat model estimates or reference matches as listener verification. Do not commit media, credentials, or review exports. Contributions are distributed under this repository's MIT license.
