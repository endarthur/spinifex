// Keep docs/API.md in step with src/core/help.js, the source of truth.
//
// The hand-written part of API.md (quick reference tables, longer guides)
// stays as it is. Below a marker, this script writes a "Command reference"
// section with every help.js entry, in help.js order, so nothing documented
// in the app is missing from the docs.
//
//   node scripts/sync-api-docs.mjs          rewrite the generated section
//   node scripts/sync-api-docs.mjs --check  exit 1 if API.md is out of date

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const HELP = path.join(root, 'src/core/help.js');
const API = path.join(root, 'docs/API.md');
const BEGIN = '<!-- BEGIN GENERATED: command reference (scripts/sync-api-docs.mjs) -->';
const END = '<!-- END GENERATED -->';

function readHelpDocs() {
  const src = fs.readFileSync(HELP, 'utf8');
  const start = src.indexOf('const docs = {');
  const end = src.indexOf('\nexport function help');
  if (start < 0 || end < 0) throw new Error('help.js: could not find the docs object');
  // The entries are template literals with no live interpolation, so the
  // object literal evaluates on its own, without the module's imports.
  const literal = src.slice(start + 'const docs = '.length, end).trim().replace(/;$/, '');
  return new Function(`return (${literal});`)();
}

function render(docs) {
  const out = [
    BEGIN,
    '',
    '## Command reference',
    '',
    'Every entry from the in-app `help()` system, verbatim. Generated from',
    '`src/core/help.js`; edit that file, then run `node scripts/sync-api-docs.mjs`.',
    '',
  ];
  for (const [key, text] of Object.entries(docs)) {
    const lines = text.split('\n');
    out.push(`### ${key}`, '', '```', lines[0]);
    // Continuation lines are indented two spaces in help.js
    for (const line of lines.slice(1)) out.push(line.startsWith('  ') ? line.slice(2) : line);
    out.push('```', '');
  }
  out.push(END);
  return out;
}

const current = fs.readFileSync(API, 'utf8');
const eol = current.includes('\r\n') ? '\r\n' : '\n';
const generated = render(readHelpDocs()).join(eol);

let next;
const b = current.indexOf(BEGIN);
const e = current.indexOf(END);
if (b >= 0 && e > b) {
  next = current.slice(0, b) + generated + current.slice(e + END.length);
} else {
  next = current.replace(/\s*$/, '') + eol + eol + '---' + eol + eol + generated + eol;
}

if (process.argv.includes('--check')) {
  if (next !== current) {
    console.error('docs/API.md is out of date with src/core/help.js; run: node scripts/sync-api-docs.mjs');
    process.exit(1);
  }
  console.log('docs/API.md is up to date');
} else if (next !== current) {
  fs.writeFileSync(API, next);
  console.log('docs/API.md updated');
} else {
  console.log('docs/API.md already up to date');
}
