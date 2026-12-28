/**
 * Invariants for the compost guides in src/content/compost.ts.
 *
 *     node tools/check-compost.mjs
 *
 * TypeScript already guarantees the shape. This checks what a type cannot: that
 * a step's words stay a caption to its picture, that every ingredient on the
 * shopping list is used in a step, and that amounts stay in the data where the
 * batch picker can scale them.
 */
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const HERE = dirname(fileURLToPath(import.meta.url));
const src = readFileSync(join(HERE, '..', 'src', 'content', 'compost.ts'), 'utf8');
const js = ts.transpileModule(src, {
  compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.ESNext },
}).outputText;
const { compostGuides } = await import(`data:text/javascript;base64,${Buffer.from(js).toString('base64')}`);

const MAX_STEP_WORDS = 32;
const AMOUNT = /\d\s?(g|kg|ml|l|litres?|liters?|grams?)\b/i;

let failures = 0;
const check = (ok, msg) => {
  if (ok) return;
  console.log(`  ✗ ${msg}`);
  failures++;
};

check(new Set(compostGuides.map((g) => g.id)).size === compostGuides.length, 'guide ids must be unique');

for (const g of compostGuides) {
  const ids = new Set(g.ingredients.map((i) => i.id));
  const used = new Set(g.steps.flatMap((s) => s.uses ?? []));
  for (const id of used) check(ids.has(id), `${g.id}: a step uses "${id}", which is not an ingredient`);
  for (const id of ids) check(used.has(id), `${g.id}: "${id}" is on the list but no step uses it`);

  let day = 0;
  g.steps.forEach((s, i) => {
    const at = `${g.id} step ${i + 1}`;
    const words = s.body.en.split(/\s+/).length;
    check(words <= MAX_STEP_WORDS, `${at}: ${words} words, the limit is ${MAX_STEP_WORDS}`);
    check(!AMOUNT.test(s.body.en), `${at}: put the amount in ingredients, not in the sentence`);
    check(s.days.from >= day, `${at}: starts before the step ahead of it`);
    check(!s.days.to || s.days.to > s.days.from, `${at}: day range runs backwards`);
    const fill = (s.scene.layers ?? []).reduce((n, l) => n + l.h, 0);
    check(fill <= 0.9, `${at}: the picture overflows its vessel`);
    day = s.days.from;
  });

  check(!!g.use.dilute !== !!g.use.mix, `${g.id}: needs exactly one of dilute or mix`);
  check(g.careful.length > 0, `${g.id}: needs a safety line`);
}

if (failures) {
  console.error(`\n✗ ${failures} problem(s) in the compost guides`);
  process.exit(1);
}
console.log(`✓ ${compostGuides.length} compost guides, ${compostGuides.reduce((n, g) => n + g.steps.length, 0)} illustrated steps`);
