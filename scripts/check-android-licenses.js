#!/usr/bin/env node
/**
 * Compares the Android libraries of the release build with data/android-licenses.json
 * (feature 7, research R9). Input: the output of
 *   ./gradlew :app:dependencies --configuration releaseRuntimeClasspath
 * as a file argument or on stdin. Prints libraries missing from the list and listed ones no longer
 * in the build; exits 1 when the two differ.
 */
const fs = require('fs');
const path = require('path');

const input = fs.readFileSync(process.argv[2] ?? 0, 'utf8');
const built = new Set();
for (const m of input.matchAll(
  /([A-Za-z0-9_.-]+):([A-Za-z0-9_.-]+):[0-9][^\s]*/g,
)) {
  built.add(`${m[1]}:${m[2]}`);
}
const list = JSON.parse(
  fs.readFileSync(
    path.join(__dirname, '..', 'data', 'android-licenses.json'),
    'utf8',
  ),
);
const listed = new Set(list.groups.flatMap(g => g.libraries));
const missing = [...built].filter(x => !listed.has(x)).sort();
const gone = [...listed].filter(x => !built.has(x)).sort();
console.log(`Built: ${built.size}, listed: ${listed.size}`);
for (const x of missing)
  console.log(`MISSING from data/android-licenses.json: ${x}`);
for (const x of gone) console.log(`LISTED but not in the build: ${x}`);
if (missing.length || gone.length) process.exit(1);
console.log('data/android-licenses.json matches the release build.');
