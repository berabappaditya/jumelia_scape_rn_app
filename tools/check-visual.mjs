/**
 * Invariants for the picture guides in src/content/visual/.
 *
 *     node tools/check-visual.mjs
 *
 *  1. SAFETY: no substance banned in India, as check-content.mjs does for the
 *     written guide.
 *  2. BREVITY: the picture guide exists because the written one was too much to
 *     read. Text creeps back one reasonable clause at a time, so there is a limit.
 *  3. AGREEMENT: the potting recipe and the hours of sun a picture draws must
 *     match the plant's own record.
 *  4. LINKS: a question in the bloom check opens a lesson that exists, a plan has
 *     all twelve months, and a variety has its picture.
 *  5. TRANSLATION: every line has Bengali, and carries the same numbers as the
 *     English. A dose that differs between languages is worse than a missing one.
 */

import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const SRC = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'content');
const DIR = join(SRC, 'visual');
const bundle = JSON.parse(readFileSync(join(SRC, 'plants.json'), 'utf8'));

const MAX_WORDS = { title: 9, text: 34, avoid: 28, see: 9, means: 18, now: 20, ask: 12, fix: 22, phase: 7, job: 28, watch: 16, note: 20 };
const BLOCKED =
  /\b(monocrotophos|monocil|nuvacron|endosulfan|aldrin|phorate|aldicarb|benomyl|dicofol|methomyl|carbofuran|phosphamidon|heptachlor|lindane|paraquat)\b/i;

let failures = 0;
const check = (ok, msg) => {
  if (ok) return;
  console.log(`  ✗ ${msg}`);
  failures++;
};

const load = (name) => {
  const js = ts.transpileModule(readFileSync(join(DIR, `${name}.ts`), 'utf8'), {
    compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.CommonJS },
  }).outputText;
  const mod = { exports: {} };
  new Function('module', 'exports', 'require', js)(mod, mod.exports, (id) => load(id.replace('./', '')));
  return mod.exports;
};

const words = (s) => s.trim().split(/\s+/).length;
const numbers = (s = '') =>
  (s.replace(/[০-৯]/g, (d) => '০১২৩৪৫৬৭৮৯'.indexOf(d)).match(/\d+(\.\d+)?/g) ?? []).sort().join(' ');
const checkText = (where, kind, value) => {
  check(!!value?.en, `${where}: no English ${kind}`);
  const n = words(value?.en ?? '');
  check(n <= MAX_WORDS[kind], `${where}: ${kind} is ${n} words, limit ${MAX_WORDS[kind]}`);
  check(!!value?.bn, `${where}: no Bengali ${kind}`);
  const nb = words(value?.bn ?? '');
  check(nb <= MAX_WORDS[kind], `${where}: Bengali ${kind} is ${nb} words, limit ${MAX_WORDS[kind]}`);
  const [en, bn] = [numbers(value?.en), numbers(value?.bn)];
  check(en === bn, `${where}: ${kind} numbers differ, English [${en}] Bengali [${bn}]`);
};

const guides = readdirSync(DIR)
  .filter((f) => !['index.ts', 'types.ts'].includes(f))
  .map((f) => load(f.replace(/\.ts$/, '')).default);

let steps = 0;
for (const g of guides) {
  const plant = bundle.plants.find((p) => p.id === g.plant);
  check(!!plant, `${g.plant}: not in plants.json`);
  check(g.lessons[0]?.key === 'best', `${g.plant}: the first lesson must be the bloom plan`);
  check(g.symptoms.length >= 5, `${g.plant}: fewer than five symptoms`);
  const hit = JSON.stringify(g).match(BLOCKED);
  check(!hit, `${g.plant}: names a substance banned in India ("${hit?.[0]}")`);

  for (const l of g.lessons) {
    checkText(`${g.plant} › ${l.title.en}`, 'title', l.title);
    check(l.steps.length >= 2 && l.steps.length <= 7, `${g.plant} › ${l.title.en}: ${l.steps.length} steps, want 2 to 7`);
    l.steps.forEach((st, i) => {
      steps++;
      const where = `${g.plant} › ${l.title.en} › ${i + 1}`;
      checkText(where, 'title', st.title);
      checkText(where, 'text', st.text);
      if (st.avoid) checkText(where, 'avoid', st.avoid);
      if (st.scene.k === 'mix') {
        const recipe = (list) => list.map((p) => `${p.material}:${p.parts}`).sort().join(' ');
        check(recipe(st.scene.parts) === recipe(plant.pottingMedia.components), `${where}: mix differs from the plant record`);
      }
      if (st.scene.k === 'sun' && st.scene.when === 'day') {
        check(st.scene.hours === plant.careProfile.light.minHoursDirect, `${where}: sun hours differ from the plant record`);
      }
    });
  }
  for (const y of g.symptoms) {
    const where = `${g.plant} › ${y.pic}`;
    checkText(where, 'see', y.see);
    checkText(where, 'means', y.means);
    y.now.forEach((n) => checkText(where, 'now', n));
  }

  (g.check ?? []).forEach((q, i) => {
    const where = `${g.plant} › bloom check ${i + 1}`;
    checkText(where, 'ask', q.ask);
    checkText(where, 'fix', q.fix);
    check(g.lessons.some((l) => l.key === q.lesson), `${where}: no "${q.lesson}" lesson to open`);
  });
  if (g.months) check(g.months.length === 12, `${g.plant}: the plan has ${g.months.length} months`);
  (g.months ?? []).forEach((m, i) => {
    const where = `${g.plant} › month ${i + 1}`;
    for (const kind of ['phase', 'job', 'watch']) checkText(where, kind, m[kind]);
  });
  for (const v of g.varieties ?? []) {
    checkText(`${g.plant} › ${v.name}`, 'note', v.note);
    check(existsSync(join(SRC, '..', '..', 'assets', 'lessons', `${v.art}.webp`)), `${g.plant} › ${v.name}: no picture "${v.art}"`);
  }
}
for (const p of bundle.plants) if (!guides.some((g) => g.plant === p.id)) console.log(`  ⚠ ${p.id}: no picture guide yet`);

console.log(failures ? `\n✗ ${failures} failure(s)` : `✓ picture guides: ${guides.length} plants, ${steps} steps`);
process.exit(failures ? 1 : 0);
