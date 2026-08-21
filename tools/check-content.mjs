/**
 * Content invariants for the built bundle. Run after build-content.mjs.
 *
 *     node tools/build-content.mjs && node tools/check-content.mjs
 *
 * Two jobs:
 *
 *  1. SAFETY — no substance banned in India reaches user-visible text. This is
 *     the guard that makes the build filter trustworthy; a filter nobody checks
 *     is a filter that silently stops working the first time the schema changes
 *     shape.
 *
 *  2. DEPTH — every plant carries the sections a guide needs to be usable.
 *     Added 2026-08-18 after the guide was found rendering roughly a tenth of
 *     what the seed records held: the detail was authored, but it sat in YAML
 *     comments with no field to live in, and nothing failed. A record can be
 *     thin for a real reason, but it should not be able to go thin silently.
 *
 * The safety scan deliberately inspects only fields the UI actually renders. An
 * earlier version scanned the whole record and failed on a citation URL for a
 * news article *about* a pesticide ban — a false positive that trains people to
 * ignore the check.
 */

import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const bundle = JSON.parse(readFileSync(join(HERE, '..', 'src', 'content', 'plants.json'), 'utf8'));

let failures = 0;
let warnings = 0;
const check = (cond, msg) => {
  if (!cond) {
    console.log(`  ✗ ${msg}`);
    failures++;
  }
};
const warn = (cond, msg) => {
  if (!cond) {
    console.log(`  ⚠ ${msg}`);
    warnings++;
  }
};

/** Text the user can actually read on a screen. */
function renderedText(plant) {
  const out = [];
  const push = (v) => {
    if (typeof v === 'string') out.push(v);
    else if (Array.isArray(v)) v.forEach(push);
    else if (v && typeof v === 'object') Object.values(v).forEach(push);
  };
  for (const k of [
    'display', 'varieties', 'plantingSetup', 'pottingMedia', 'careProfile',
    'wateringGuide', 'lightGuide', 'seasonCalendar', 'bloomProfile',
    'pruningOperations', 'propagationMethods', 'feedingSchedule',
    'commonProblems', 'deficiencySigns', 'routineCare', 'localTerms', 'toxicity',
    'caudexCare',
  ]) {
    push(plant[k]);
  }
  return out.join(' \n ');
}

/**
 * Substances prohibited in India, and trade names for them.
 *
 * This list is legality, not provenance. Legal-but-unverified agrochemicals —
 * carbendazim, mancozeb, copper oxychloride — are deliberately NOT here: they
 * publish, with dosage and safety notes, as a response to a diagnosed problem.
 */
const BLOCKED =
  /\b(monocrotophos|monocil|nuvacron|endosulfan|aldrin|phorate|aldicarb|benomyl|dicofol|methomyl|carbofuran|phosphamidon|heptachlor|lindane|paraquat)\b/i;

/** Sections a plant guide needs before it is worth reading. */
const REQUIRED_SECTIONS = [
  'pottingMedia', 'careProfile', 'wateringGuide', 'lightGuide',
  'bloomProfile', 'feedingSchedule', 'commonProblems',
];

/** Sections that make a guide genuinely deep rather than merely complete. */
const EXPECTED_SECTIONS = [
  'plantingSetup', 'seasonCalendar', 'pruningOperations', 'propagationMethods',
  'deficiencySigns', 'routineCare',
];

console.log(`Checking ${bundle.plants.length} plants\n`);

for (const p of bundle.plants) {
  const id = p.id;

  check(!!p.id && !!p.slug, `${id}: has id and slug`);
  check(!!p.display?.en, `${id}: has an English display name`);
  check(!!p.display?.bn, `${id}: has a Bengali display name`);

  /* ---- Safety ---- */

  const visible = renderedText(p);
  const hit = visible.match(BLOCKED);
  check(!hit, `${id}: names a substance banned in India ("${hit?.[0]}") in user-visible text`);

  // A chemical treatment may ship, but never without safety notes and never
  // without a named target. An unnamed target makes it a calendar routine
  // rather than a response, which is the failure mode the nursery sources had.
  for (const problem of p.commonProblems ?? []) {
    for (const t of problem.treatments ?? []) {
      if (t.approach !== 'chemical') continue;
      check(!!t.safetyNotes, `${id}: chemical treatment for "${problem?.name?.en}" has no safety notes`);
      check(!!problem?.name, `${id}: chemical treatment with no named target problem`);
    }
  }
  for (const w of p.feedingSchedule?.windows ?? []) {
    for (const o of w.chemicalOptions ?? []) {
      check(!!o.safetyNotes, `${id}: chemical feed "${o.name}" has no safety notes`);
      check(!!o.applicationRate, `${id}: chemical feed "${o.name}" has no dose`);
    }
  }

  // Every per-pot dose is meaningless without a pot size to hang it on.
  const hasPerPotDose = /per pot|per \d+-inch|per plant/i.test(visible);
  check(
    !hasPerPotDose || !!p.minContainerLitres || /\d+-inch/.test(visible),
    `${id}: gives a per-pot dose but no container size`
  );

  // Bloom-induction levers without a magnitude and a risk are how "stress it to
  // flower" gets published and kills plants.
  for (const lv of p.bloomProfile?.inductionLevers ?? []) {
    check(!!lv.magnitude, `${id}: induction lever "${lv.lever}" has no magnitude`);
    check(!!lv.risk, `${id}: induction lever "${lv.lever}" has no stated risk`);
  }

  // Caudex work is the same hazard class as a bloom-induction lever and it is
  // checked the same way. Every technique cuts into a living water store, in a
  // season that decides whether the wound closes or rots, so a technique with no
  // risk statement and no month is not an instruction — it is a suggestion that
  // the reader will act on in July.
  for (const tech of p.caudexCare?.techniques ?? []) {
    const name = tech?.name?.en ?? 'unnamed technique';
    check(!!tech.risk, `${id}: caudex technique "${name}" has no stated risk`);
    check(
      !!tech.timing || (tech.timingMonths ?? []).length > 0,
      `${id}: caudex technique "${name}" says when to do it nowhere`
    );
    check(
      (tech.timingMonths ?? []).every((m) => m >= 1 && m <= 12),
      `${id}: caudex technique "${name}" has a month outside 1–12`
    );
  }
  if (p.caudexCare) {
    // The buy-the-right-plant question. Only a seed-grown adenium builds its own
    // caudex; a cutting never does and a grafted plant's belongs to the
    // rootstock. A caudex section that omits this sells the reader the wrong
    // plant and then explains how to shape what it does not have.
    check(
      !!p.caudexCare.whatMakesIt,
      `${id}: caudexCare does not say which plants actually form one`
    );
    warn(
      (p.caudexCare.mistakes ?? []).length >= 2,
      `${id}: caudexCare lists fewer than two mistakes — the failure modes are the section`
    );
  }

  /* ---- Authoring metadata must not ship ---- */

  for (const k of ['outstandingResearch', 'researchCaptures', 'sourceReferences', 'contentStatus']) {
    check(!(k in p), `${id}: ${k} stripped from the bundle`);
  }

  /* ---- Depth ---- */

  for (const k of REQUIRED_SECTIONS) {
    check(!!p[k], `${id}: missing required guide section "${k}"`);
  }
  for (const k of EXPECTED_SECTIONS) {
    warn(!!p[k], `${id}: no "${k}" section — the guide will render thinner than it should`);
  }

  /* ---- Season calendar ---- */

  for (const e of p.seasonCalendar?.entries ?? []) {
    check((e.months ?? []).every((m) => m >= 1 && m <= 12), `${id}: season months within 1–12`);
  }
  for (let m = 1; m <= 12; m++) {
    const all = (p.seasonCalendar?.entries ?? []).filter(
      (e) => e.zone === 'all' && (e.months ?? []).includes(m)
    );
    check(all.length <= 1, `${id}: month ${m} matches ${all.length} 'all' entries — ambiguous`);
  }

  // Pruning guidance is only safe when we have said what the plant flowers on.
  if (p.pruningOperations?.length) {
    check(!!p.bloomProfile?.bloomsOn, `${id}: has pruning guidance but no bloomsOn`);
  }

  /* ---- Repotting ---- */

  // The guide renders one shared method with this plant's own dates slotted in.
  // Without the dates the reader gets a general procedure and no answer to "so
  // when do I do it?", which is the only question they came with.
  const rep = p.careProfile?.repotting;
  check(!!rep, `${id}: no careProfile.repotting — the repotting section has no timing to show`);
  if (rep) {
    check(
      !!rep.frequencyMonths || !!p.pottingMedia?.refreshMonths,
      `${id}: repotting has no interval`
    );
    check(!!rep.signsItIsNeeded, `${id}: repotting has no signs it is needed`);
    check(
      (rep.bestWindowMonths ?? []).every((m) => m >= 1 && m <= 12),
      `${id}: repotting window months within 1–12`
    );
  }

  /* ---- Problem classification ---- */

  // The guide splits problems into insects, diseases and everything else by
  // `problemType`. An unclassified problem still renders — it falls into "other"
  // rather than vanishing — but it lands in the section nobody opens first.
  for (const problem of p.commonProblems ?? []) {
    warn(
      !!problem.problemType,
      `${id}: problem "${problem?.name?.en}" has no problemType — it will render under "Other problems"`
    );
  }
}

/* ------------------------------------------------------------------ *
 * SHARED CONTENT
 *
 * The repotting method and the common-disease reference are carried by every
 * plant's guide, so a gap here is a gap in the whole catalogue at once. That is
 * the argument for checking them harder than a single plant record, not softer.
 * ------------------------------------------------------------------ */

console.log('\nChecking shared content');

const sharedContent = bundle.shared ?? {};
const rm = sharedContent.repottingMethod;
const cd = sharedContent.commonDiseases;

check(!!rm, 'shared: repottingMethod is missing from the bundle');
if (rm) {
  check((rm.steps ?? []).length >= 5, 'shared: repotting method has fewer than five steps');
  check(!!rm.potSizing, 'shared: repotting method does not say what size pot to use');
  check((rm.afterCare ?? []).length > 0, 'shared: repotting method has no aftercare');
  // The three mistakes with the worst consequences are the reason this section
  // exists. A method that omits them is a method that reads well and still
  // kills plants.
  check((rm.mistakes ?? []).length >= 3, 'shared: repotting method lists fewer than three mistakes');
}

check(!!cd, 'shared: commonDiseases is missing from the bundle');
if (cd) {
  check((cd.diseases ?? []).length >= 4, 'shared: fewer than four common diseases');
  // Triage is the block that decides whether the reader opens the right section
  // at all. Four routes: insect, disease, feeding, roots.
  check((cd.triage ?? []).length >= 4, 'shared: triage does not cover all four routes');
  check(!!cd.approachLadder, 'shared: no cultural-then-organic-then-chemical ladder stated');
  check(!!cd.spraySafety, 'shared: names sprays with no safety note');

  for (const d of cd.diseases ?? []) {
    const name = d?.name?.en ?? 'unnamed';
    check(!!d.oneLine, `shared: disease "${name}" has no one-line summary`);
    check((d.whatYouSee ?? []).length > 0, `shared: disease "${name}" has no symptoms`);
    check((d.whatToDo ?? []).length > 0, `shared: disease "${name}" has no treatment`);
  }

  const sharedVisible = JSON.stringify(cd) + JSON.stringify(rm ?? {});
  const sharedHit = sharedVisible.match(BLOCKED);
  check(!sharedHit, `shared: names a substance banned in India ("${sharedHit?.[0]}")`);
}

console.log(
  failures
    ? `\n✗ ${failures} failure(s), ${warnings} warning(s)`
    : `\n✓ all content invariants hold${warnings ? ` (${warnings} warning(s))` : ''}`
);
process.exit(failures ? 1 : 0);
