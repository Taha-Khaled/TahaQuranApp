#!/usr/bin/env node
/**
 * Writes src/about/data/about.json (feature 7, specs/007-reminders-settings/contracts/about-data.md):
 * the privacy policy as blocks, the 8 sources of «عن التطبيق» and every license text shown in
 * «نص الرخص كاملة». Run by hand after changing the policy, licenses/, data/android-licenses.json or
 * the app's JS dependencies:
 *
 *   node scripts/build-about.js
 *
 * The JS packages are the ones Metro actually puts in the release bundle (read from a source map
 * built into .cache/about/), not every installed package. Needs Node 22 and node_modules; no
 * network. Fails on any check of scripts/lib/about.js.
 */
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const { ROOT, buildAbout } = require('./lib/about');

const cache = path.join(ROOT, '.cache', 'about');
fs.mkdirSync(cache, { recursive: true });
const bundle = path.join(cache, 'index.bundle');
const map = path.join(cache, 'index.map');

console.log('Bundling the JS to find its packages…');
execFileSync(
  process.execPath,
  [
    path.join(ROOT, 'node_modules', 'react-native', 'cli.js'),
    'bundle',
    '--platform',
    'android',
    '--dev',
    'false',
    '--entry-file',
    'index.js',
    '--bundle-output',
    bundle,
    '--sourcemap-output',
    map,
  ],
  { cwd: ROOT, stdio: ['ignore', 'ignore', 'inherit'] },
);

const parsed = JSON.parse(fs.readFileSync(map, 'utf8'));
const sources = parsed.sections
  ? parsed.sections.flatMap(s => s.map.sources)
  : parsed.sources;
const names = new Set();
for (const source of sources) {
  const p = source.replace(/\\/g, '/');
  const i = p.lastIndexOf('node_modules/');
  if (i < 0) {
    continue;
  }
  const parts = p.slice(i + 'node_modules/'.length).split('/');
  const name = parts[0].startsWith('@') ? `${parts[0]}/${parts[1]}` : parts[0];
  // A folder named like a package inside another package (no package.json of its own) is skipped.
  if (
    fs.existsSync(
      path.join(ROOT, 'node_modules', ...name.split('/'), 'package.json'),
    )
  ) {
    names.add(name);
  }
}

const about = buildAbout([...names]);
const out = path.join(ROOT, 'src', 'about', 'data', 'about.json');
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, `${JSON.stringify(about, null, 1)}\n`);
console.log(
  `about.json: ${about.policy.blocks.length} policy blocks, ${about.sources.length} sources, ` +
    `${about.licenses.length} licenses (${names.size} JS packages)`,
);
