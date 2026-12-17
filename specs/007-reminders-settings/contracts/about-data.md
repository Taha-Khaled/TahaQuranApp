# Contract: about.json and scripts/build-about.js

- Run by hand: `node scripts/build-about.js` (no network; needs `node_modules` installed). Writes
  `src/about/data/about.json` (shape in data-model.md «AboutData»). Never edit by hand.
- Inputs: `docs/privacy-policy.md`, `licenses/**`, `data/android-licenses.json`, the license files
  of every package in the production dependency closure of `package.json` (from `node_modules`).
- Fails (exit 1) when: a policy line is not recognised; a source points to a missing license id; a
  JS package has no license file and no `license` field; the Android list names a license kind with
  no text.
- Test `tests/unit/aboutData.test.ts` runs the builder in memory and expects an identical result;
  it also checks: 8 sources in FR-021 order; the source count text «٨ مصادر»; every non-empty line of
  the policy markdown (except the copy note) appears in the blocks.
