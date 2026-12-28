/**
 * Compiles data/seed/plants/*.yaml into a single JSON bundle the app ships with.
 *
 * Why this exists: content stays authored as YAML in git (D11) and reviewed there.
 * The app never parses YAML at runtime — it reads one pre-built JSON file, which
 * keeps startup cheap on the reference device and keeps the app fully offline
 * (ADR-0002).
 *
 * Two things it deliberately does:
 *
 *  1. Strips empty fields. Every unauthored field is a real gap, not a value.
 *     Shipping nulls would make the app render empty rows and look broken.
 *
 *  2. Excludes substances that are ILLEGAL IN INDIA. See the safety filter
 *     below. This is a build-time exclusion, not a UI flag, because a UI flag
 *     can be forgotten and a missing record cannot.
 *
 * 2026-08-18 — the source-validation filters were removed on Bappaditya's
 * instruction: the blanket drop of every chemical treatment, and the pH
 * suppression. Both withheld usable, legal advice on provenance grounds. The
 * banned-substance gate stays, because that is a legal line, not a sourcing one.
 *
 * Usage:  node tools/build-content.mjs
 */

import { existsSync, readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs';
import { join, dirname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as yaml from 'js-yaml';

const HERE = dirname(fileURLToPath(import.meta.url));
const SEED_DIR = join(HERE, '..', '..', 'data', 'seed', 'plants');
const SHARED_DIR = join(HERE, '..', '..', 'data', 'seed', 'shared');
const OUT_FILE = join(HERE, '..', 'src', 'content', 'plants.json');

/* ------------------------------------------------------------------ *
 * SAFETY FILTER — banned substances only
 *
 * Every term here is a pesticide prohibited for use in India, or a trade name
 * for a formulation of one. Monocrotophos alone is classified highly hazardous
 * by WHO/FAO and banned in 112 countries; it was recommended by name in one of
 * our source documents, to people gardening on balconies around children.
 *
 * This list is not about whether a claim is sourced. It is about whether the
 * substance is legal to sell and use. Do not add entries for anything whose
 * only problem is that it has not been verified — that decision has been made,
 * and the answer there is to publish it.
 *
 * Do not remove entries without a dated CIB&RC check.
 * ------------------------------------------------------------------ */

const BLOCKED_TERMS = [
  // Prohibited active ingredients
  'monocrotophos', 'endosulfan', 'aldrin', 'phorate', 'aldicarb', 'benomyl',
  'dicofol', 'methomyl', 'carbofuran', 'methyl parathion', 'phosphamidon',
  'heptachlor', 'lindane', 'paraquat',
  // Trade names for the above
  'monocil', 'nuvacron',
];

const dropped = [];

function isBlockedText(str, context) {
  const low = String(str).toLowerCase();
  const hit = BLOCKED_TERMS.find((t) => low.includes(t));
  if (hit) {
    dropped.push({ reason: `names a substance banned in India ("${hit}")`, context });
    return true;
  }
  return false;
}

/**
 * Authoring metadata that must not ship to a device.
 *
 * `outstandingResearch` and `researchCaptures` are how we track what is still
 * unknown. They are essential in the repo and meaningless-to-alarming in a
 * user's hands. Source references are stripped too: they were rendered in the
 * app as a Sources card under every plant, and were removed from the UI on
 * 2026-08-18 — the reader wants the instruction, not the bibliography.
 */
const AUTHORING_ONLY_KEYS = new Set([
  'outstandingResearch',
  'researchCaptures',
  'sourceRefs',
  'sourceReferences',
  'relevantTo',
  'reviewedBy',
  'reviewedAt',
  'ruleFormatVersion',
  'contentStatus',
]);

function stripAuthoringMetadata(value) {
  if (Array.isArray(value)) return value.map(stripAuthoringMetadata);
  if (value && typeof value === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(value)) {
      if (AUTHORING_ONLY_KEYS.has(k)) continue;
      out[k] = stripAuthoringMetadata(v);
    }
    return out;
  }
  return value;
}

/** Strip nulls, empty strings, empty arrays and objects that bottom out empty. */
function prune(value) {
  if (value === null || value === undefined) return undefined;
  if (typeof value === 'string') return value.trim() === '' ? undefined : value;
  if (Array.isArray(value)) {
    const out = value.map(prune).filter((v) => v !== undefined);
    return out.length ? out : undefined;
  }
  if (typeof value === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(value)) {
      const p = prune(v);
      if (p !== undefined) out[k] = p;
    }
    return Object.keys(out).length ? out : undefined;
  }
  return value;
}

/** Remove anything naming a substance banned in India. */
function applySafetyFilters(plant) {
  const slug = plant.slug;

  if (Array.isArray(plant.commonProblems)) {
    plant.commonProblems = plant.commonProblems
      .map((problem) => {
        if (Array.isArray(problem.treatments)) {
          problem.treatments = problem.treatments.filter(
            (t) =>
              !isBlockedText(
                JSON.stringify(t ?? {}),
                `${slug} › ${problem?.name?.en ?? 'problem'} › treatment`
              )
          );
        }
        return problem;
      })
      .filter(
        (problem) =>
          !isBlockedText(
            JSON.stringify(problem?.name ?? {}) + JSON.stringify(problem?.symptoms ?? []),
            `${slug} › problem`
          )
      );
  }

  if (Array.isArray(plant.feedingSchedule?.windows)) {
    plant.feedingSchedule.windows = plant.feedingSchedule.windows.filter(
      (w) => !isBlockedText(JSON.stringify(w ?? {}), `${slug} › feeding window`)
    );
  }

  return plant;
}

/** Pick the display name for a language, falling back to English then slug. */
function displayNames(plant) {
  const byLang = {};
  for (const n of plant.names ?? []) {
    if (n?.nameType !== 'primary' && n?.nameType !== 'common') continue;
    if (!byLang[n.language]) byLang[n.language] = n.value;
  }
  return {
    en: byLang.en ?? plant.scientificName ?? plant.slug,
    bn: byLang.bn ?? byLang.en ?? plant.scientificName ?? plant.slug,
    hi: byLang.hi ?? byLang.en ?? plant.scientificName ?? plant.slug,
  };
}

/**
 * How much of the record is actually authored.
 *
 * Used to order the catalogue so the best-documented plants lead. The list grew
 * on 2026-08-18 when the guide gained real sections — a depth score counting
 * only the original eight blocks stopped discriminating once every plant had
 * all eight.
 */
const DEPTH_KEYS = [
  'plantingSetup', 'pottingMedia', 'careProfile', 'wateringGuide', 'lightGuide',
  'seasonCalendar', 'bloomProfile', 'pruningOperations', 'propagationMethods',
  'feedingSchedule', 'commonProblems', 'deficiencySigns', 'routineCare',
  'varieties', 'localTerms',
  // 2026-08-19. Only caudiciforms carry this, so it does not discriminate
  // between the original four — it is here so a plant that needs the section and
  // lacks it sorts below one that has it.
  'caudexCare',
];

/* ------------------------------------------------------------------ *
 * SHARED CONTENT
 *
 * Content that is true of container growing generally rather than of one
 * species: the repotting method, and the diseases that kill potted plants
 * regardless of what is in the pot.
 *
 * It lives in the content pipeline rather than in the i18n locale files, and
 * that distinction is load-bearing. UI strings ship with a release; content
 * ships in hours through the bundle. "Cut every brown root back to firm pale
 * tissue" is a horticultural claim that a reviewer signs off, not a button
 * label — putting it in en.ts would have made every correction a release.
 *
 * Keyed by the file's `kind`, so the app reads `shared.repottingMethod` and a
 * new shared topic is a new YAML file and nothing else.
 * ------------------------------------------------------------------ */

const SHARED_KEY = {
  'repotting-method': 'repottingMethod',
  'common-diseases': 'commonDiseases',
};

function loadShared() {
  let names;
  try {
    names = readdirSync(SHARED_DIR).filter((f) => f.endsWith('.yaml') && !f.startsWith('_'));
  } catch {
    return {}; // The directory is optional; an app with no shared content still builds.
  }
  const out = {};
  for (const file of names) {
    const raw = yaml.load(readFileSync(join(SHARED_DIR, file), 'utf8'));
    const key = SHARED_KEY[raw?.kind];
    if (!key) {
      console.warn(`  ⚠ ${file}: unknown kind "${raw?.kind}" — not bundled`);
      continue;
    }
    // The same safety net as plant records: a banned substance must not reach a
    // device from here either, and shared content reaches every reader at once.
    const pruned = prune(stripAuthoringMetadata(raw)) ?? {};
    if (isBlockedText(JSON.stringify(pruned), `shared › ${file}`)) continue;
    out[key] = pruned;
  }
  return out;
}

/* ------------------------------------------------------------------ */

// The seed YAML lives beside the app folder, outside this repository. A clone
// without it still has the committed bundle, so keep that and let the app start.
if (!existsSync(SEED_DIR) && existsSync(OUT_FILE)) {
  console.warn(`⚠ ${SEED_DIR} not found — keeping the committed src/content/plants.json`);
  process.exit(0);
}

const files = readdirSync(SEED_DIR).filter(
  (f) => f.endsWith('.yaml') && !f.startsWith('_')
);

const plants = files.map((file) => {
  const raw = yaml.load(readFileSync(join(SEED_DIR, file), 'utf8'));
  const filtered = applySafetyFilters(raw);
  const pruned = prune(stripAuthoringMetadata(filtered)) ?? {};
  return {
    ...pruned,
    id: pruned.slug ?? basename(file, '.yaml'),
    display: displayNames(pruned),
    depth: DEPTH_KEYS.filter((k) => pruned[k] !== undefined).length,
  };
});

plants.sort((a, b) => b.depth - a.depth);

const shared = loadShared();

mkdirSync(dirname(OUT_FILE), { recursive: true });
writeFileSync(
  OUT_FILE,
  JSON.stringify({ builtAt: new Date().toISOString(), plants, shared }, null, 2)
);

console.log(`✓ ${plants.length} plants → ${OUT_FILE}`);
for (const p of plants) {
  console.log(`    ${p.id.padEnd(22)} depth ${p.depth}/${DEPTH_KEYS.length}`);
}
console.log(`✓ shared: ${Object.keys(shared).join(', ') || 'none'}`);
console.log(`\n✂  ${dropped.length} item(s) excluded — banned substances only:`);
for (const d of dropped) console.log(`    ${d.context.padEnd(38)} ${d.reason}`);
