# Contract: about.json and scripts/build-about.js

- Run by hand: `node scripts/build-about.js` (no network; needs `node_modules` installed). Writes
  `src/about/data/about.json` (shape in data-model.md «AboutData»). Never edit by hand.
- Inputs: `docs/privacy-policy.md`, `licenses/data`, `licenses/fonts`, `licenses/libraries`,
  `data/android-licenses.json` (texts in `licenses/android/`), and the license files of the JS
  packages Metro puts in the release bundle (55 today; read from a source map the script builds
  into `.cache/about/`, so build tools are not listed). Shared code: `scripts/lib/about.js`.
- Fails (exit 1) when: a policy line is not recognised; a source points to a missing license id; a
  JS package has no license file and no `license` field; the Android list names a license kind with
  no text.
- Test `tests/unit/aboutData.test.ts` rebuilds the policy, sources and file licenses in memory and
  expects them identical; every `js:` entry matches the installed package's version and license
  text (the bundle itself is not rebuilt in Jest); it also checks: 8 sources in FR-021 order; the source count text «٨ مصادر»; every non-empty line of
  the policy markdown (except the copy note) appears in the blocks.
