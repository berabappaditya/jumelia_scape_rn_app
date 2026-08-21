/**
 * Translation coverage.
 *
 *     node tools/check-i18n.mjs           report every locale
 *     node tools/check-i18n.mjs bn        list what is missing from one locale
 *     node tools/check-i18n.mjs --strict  fail the build on a broken promise
 *
 * ## Why this exists
 *
 * Before it did, "how much of the app is in Bengali?" was answerable only by
 * reading a 400-line file and comparing two object literals by eye. Nobody does
 * that, so the honest answer drifted: about a dozen keys sat as English
 * placeholders with a comment saying a translator was needed, and nothing ever
 * surfaced them. Incompleteness that is invisible does not get finished.
 *
 * ## How it reads the locales
 *
 * It transpiles each locale with the TypeScript compiler and evaluates the
 * result, so the keys it reports are the keys the app will actually resolve.
 *
 * The first version of this file parsed the source with a regex and was subtly
 * wrong within a minute of being run: a ternary inside a sentence function
 * (`n === 1 ? 'x' : 'y'`) looks exactly like a quoted object key, so it reported
 * 56 non-existent "dead strings" in Bengali. A checker that cries wolf is worse
 * than no checker, because people learn to ignore it. Running the real code is
 * both simpler and correct.
 *
 * ## What `--strict` enforces
 *
 * One thing, and it is the thing that matters: **a locale must not claim to be
 * more finished than it is.** A locale marked `complete` or `draft` must have
 * every key. A locale marked `partial` may have gaps — that is what partial
 * means, and failing on it would just teach people to mark everything partial.
 *
 * Keys present in a locale but absent from English are always an error. They are
 * a typo or a leftover from a rename, and either way the string is dead: it will
 * never render and nothing else will ever point at it.
 */

import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const HERE = dirname(fileURLToPath(import.meta.url));
const LOCALE_DIR = join(HERE, '..', 'src', 'i18n', 'locales');
const REGISTRY = join(HERE, '..', 'src', 'i18n', 'registry.ts');

const strict = process.argv.includes('--strict');
const only = process.argv.slice(2).find((a) => !a.startsWith('--'));

/**
 * Evaluate a locale file and return its object.
 *
 * Imports are stripped and `num` is stubbed, which is safe because we only care
 * about which keys exist — never about what a sentence function returns. Nothing
 * else in a locale file has a dependency.
 */
async function loadLocale(code) {
  const raw = readFileSync(join(LOCALE_DIR, `${code}.ts`), 'utf8');
  const stripped = raw
    .replace(/^\s*import\s[^;]*;\s*$/gm, '')
    .replace(/^\s*export\s+default\s+\w+\s*;?\s*$/gm, '');

  const js = ts.transpileModule(stripped, {
    compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.ESNext },
  }).outputText;

  const module = `const num = (v) => String(v);\nconst percent = (v) => String(v);\n${js}`;
  const url = `data:text/javascript;base64,${Buffer.from(module).toString('base64')}`;
  const mod = await import(url);
  return mod[code];
}

/**
 * Every leaf path, dotted.
 *
 * A leaf is anything that is not a plain object — a string, an array, a
 * function. That matches how a translator actually works: a month list is one
 * unit of work, not twelve, because translating six of twelve would render six
 * English months among six Bengali ones.
 */
function leafKeys(obj, prefix = '') {
  const plain =
    typeof obj === 'object' && obj !== null && !Array.isArray(obj) && typeof obj !== 'function';
  if (!plain) return prefix ? [prefix] : [];
  return Object.entries(obj).flatMap(([k, v]) => leafKeys(v, prefix ? `${prefix}.${k}` : k));
}

const statusOf = (code) => {
  const reg = readFileSync(REGISTRY, 'utf8');
  const block = new RegExp(`\\n  ${code}:\\s*\\{[\\s\\S]*?\\n  \\}`, 'm').exec(reg)?.[0] ?? '';
  return /status:\s*'(\w+)'/.exec(block)?.[1] ?? 'partial';
};

const codes = readdirSync(LOCALE_DIR)
  .filter((f) => f.endsWith('.ts'))
  .map((f) => f.replace(/\.ts$/, ''));

const en = await loadLocale('en');
const enKeys = leafKeys(en);
const enSet = new Set(enKeys);

if (!enKeys.length) {
  console.error('✗ en.ts produced no keys — the loader is broken, not the locale');
  process.exit(1);
}

console.log(`English defines ${enKeys.length} translatable keys\n`);

let failures = 0;
const bar = (pct) => '█'.repeat(Math.round(pct / 10)) + '░'.repeat(10 - Math.round(pct / 10));

for (const code of codes) {
  if (code === 'en') continue;
  if (only && only !== code) continue;

  const locale = await loadLocale(code);
  const keys = leafKeys(locale);
  const set = new Set(keys);
  const missing = enKeys.filter((k) => !set.has(k));
  const extra = keys.filter((k) => !enSet.has(k));
  const pct = Math.round(((enKeys.length - missing.length) / enKeys.length) * 100);
  const status = statusOf(code);

  console.log(`${code}  ${bar(pct)} ${String(pct).padStart(3)}%   status: ${status}`);
  if (missing.length) console.log(`     ${missing.length} key(s) fall back to English`);
  if (extra.length) console.log(`     ${extra.length} key(s) not in English — dead strings`);

  if (only) {
    for (const k of missing) console.log(`       missing  ${k}`);
    for (const k of extra) console.log(`       dead     ${k}`);
  }

  if (status !== 'partial' && missing.length) {
    console.log(`     ✗ marked "${status}" in the registry but ${missing.length} key(s) are missing`);
    failures++;
  }
  if (extra.length) {
    console.log(`     ✗ ${extra.length} key(s) exist here and not in English`);
    failures++;
  }
  console.log('');
}

if (!only) {
  console.log("Run `node tools/check-i18n.mjs <code>` to list a locale's missing keys by name.");
}

if (failures) {
  console.log(`\n${strict ? '✗' : '⚠'} ${failures} locale problem(s)`);
  if (strict) process.exit(1);
} else {
  console.log('\n✓ locales are consistent with their declared status');
}
