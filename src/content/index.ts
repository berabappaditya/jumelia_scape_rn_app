import bundle from './plants.json';
import type { LocalizedText } from '../i18n';
import type { Lang } from '../i18n';

/**
 * The content bundle, built from data/seed/plants/*.yaml by tools/build-content.mjs.
 *
 * Nothing here parses YAML or hits the network. The catalogue ships with the app
 * and is fully readable offline (ADR-0002). Fields are optional throughout,
 * because a record may genuinely not carry a section — an absent field means the
 * section is omitted, not that an empty box is drawn.
 *
 * 2026-08-18 — this type grew a lot. The guide previously showed a fraction of
 * what the seed records held, because most of the detail had no field to live in
 * and sat in YAML comments instead. Every block below exists because there was
 * real authored content with nowhere to go: planting setup, watering technique,
 * feeding doses, deficiency diagnosis, routine tasks, local terminology.
 *
 * `sourceReferences` is deliberately gone. Provenance is tracked in the repo,
 * not shown to the reader.
 */

/* ---------------------------------------------------------- primitives ---- */

export type Severity = 'critical' | 'important';

export type Treatment = {
  approach?: 'cultural' | 'organic' | 'chemical';
  description?: LocalizedText;
  availabilityInIndia?: string;
  safetyNotes?: LocalizedText;
};

export type CommonProblem = {
  problemType?: string;
  name?: LocalizedText;
  symptoms?: string[];
  causes?: string[];
  /** When and in what conditions it strikes. Prose, not a month list. */
  conditions?: LocalizedText;
  peakMonths?: number[];
  treatments?: Treatment[];
  prevention?: LocalizedText;
};

export type SeasonEntry = {
  zone?: string;
  months?: number[];
  phase?: string;
  watering?: { intervalDays?: number; adjustmentNote?: LocalizedText };
  feeding?: { apply?: boolean; formulation?: string; note?: LocalizedText };
  pruning?: { operation?: string; note?: LocalizedText };
  tasks?: LocalizedText[];
  watchFor?: string[];
  explanation?: LocalizedText;
};

export type PruningOperation = {
  type?: string;
  purpose?: string;
  timingMonths?: number[];
  frequency?: string;
  severityPercent?: { min?: number; max?: number };
  technique?: LocalizedText[] | LocalizedText;
  cutLocation?: LocalizedText;
  doNotPruneMonths?: number[];
  /** Blade sharpness and sterilisation. Carries more weight than it looks —
   *  a crushed or dirty cut is how dieback enters. */
  toolsAndHygiene?: LocalizedText;
  aftercare?: LocalizedText;
};

export type PropagationMethod = {
  method?: string;
  difficulty?: string;
  bestMonths?: number[];
  materialSpec?: LocalizedText;
  steps?: LocalizedText[] | LocalizedText;
  rootingMedium?: string[];
  expectedDaysToRoot?: { min?: number; max?: number };
  /** Honest expectations. Stops a beginner concluding they failed. */
  successRateNote?: LocalizedText;
  commonFailures?: string[];
  note?: LocalizedText;
};

export type FeedOption = {
  name?: string;
  availabilityInIndia?: string;
  applicationRate?: string;
  applicationMethod?: string;
  note?: LocalizedText;
  safetyNotes?: LocalizedText;
};

export type FeedingWindow = {
  months?: number[];
  purpose?: string;
  npkBias?: string;
  frequencyDays?: number;
  skipIf?: string[];
  organicOptions?: FeedOption[];
  chemicalOptions?: FeedOption[];
};

export type InductionLever = {
  lever?: string;
  description?: LocalizedText;
  timing?: { monthsBeforeBloom?: number; durationDays?: number };
  /** How much. A lever without a magnitude is not an instruction. */
  magnitude?: LocalizedText;
  /** What it costs if overdone. Mandatory in practice — "stress it to flower"
   *  without limits kills plants. */
  risk?: LocalizedText;
  evidenceStrength?: string;
};

/* -------------------------------------------------------------- blocks ---- */

/** Setup-time guidance: read once, before the plant goes in the pot. High
 *  consequence and usually invisible to a beginner until it is too late. */
export type PlantingSetup = {
  intro?: LocalizedText;
  rules?: { title?: LocalizedText; body?: LocalizedText; severity?: Severity }[];
  steps?: LocalizedText[];
  containerGuidance?: LocalizedText;
};

export type WateringGuide = {
  /** The observable trigger — a finger test, a droop, a dry depth. Preferred
   *  over an interval, because an interval is wrong in two seasons out of four. */
  trigger?: LocalizedText;
  method?: LocalizedText;
  frequencyNote?: LocalizedText;
  signsOfTooMuch?: LocalizedText[];
  signsOfTooLittle?: LocalizedText[];
  cautions?: LocalizedText[];
};

export type LightGuide = {
  requirement?: LocalizedText;
  placement?: LocalizedText;
  seasonalProtection?: { title?: LocalizedText; body?: LocalizedText }[];
};

export type DeficiencySign = {
  sign?: LocalizedText;
  /** Plural on purpose. One symptom maps to several causes, and publishing a
   *  one-to-one lookup produces confident wrong diagnoses. */
  likelyCauses?: LocalizedText[];
  whatToDo?: LocalizedText;
};

export type RoutineTask = {
  task?: LocalizedText;
  frequency?: LocalizedText;
  how?: LocalizedText;
};

export type LocalTerm = {
  term?: string;
  script?: string;
  meaning?: LocalizedText;
};

export type Variety = {
  name?: LocalizedText;
  note?: LocalizedText;
  bestFor?: LocalizedText;
  /** `common` | `regional` | `rare`. Whether the reader can actually buy it. */
  availabilityInIndia?: string;
};

/**
 * Deliberate shaping of the plant's trunk or swollen base — the caudex block.
 *
 * Added 2026-08-19 with adenium. The reason it is a section rather than three
 * bullets scattered through `routineCare`, `propagationMethods` and
 * `careProfile.repotting` is that caudex work is the *point* of growing the
 * plant. A guide that mentions caudex lifting inside the repotting steps has
 * technically covered it and has entirely failed to answer what the reader came
 * for.
 *
 * It generalises past adenium: any caudiciform or trained-trunk plant — an
 * arabicum, a frangipani, a ficus grown as bonsai — has the same shape of
 * content, which is a technique with a season, a procedure, and a specific way
 * of going badly wrong. Absent on every other plant today, and absent means the
 * section is simply not drawn.
 *
 * `risk` is not optional in practice. Every technique here cuts into a living
 * water store, and `check-content.mjs` fails a technique without one for exactly
 * the reason it fails an induction lever without one.
 */
export type CaudexTechnique = {
  name?: LocalizedText;
  /** Prose timing, for the reader. `timingMonths` is the machine-readable one. */
  timing?: LocalizedText;
  timingMonths?: number[];
  difficulty?: string;
  body?: LocalizedText;
  steps?: LocalizedText[];
  /** What it costs when overdone. Mandatory — see the note above. */
  risk?: LocalizedText;
  evidenceStrength?: string;
};

export type CaudexCare = {
  intro?: LocalizedText;
  /** Which propagation route produces a caudex at all — decides what to buy. */
  whatMakesIt?: LocalizedText;
  techniques?: CaudexTechnique[];
  mistakes?: { title?: LocalizedText; body?: LocalizedText }[];
};

/* --------------------------------------------------------------- plant ---- */

export type Plant = {
  id: string;
  slug: string;
  scientificName?: string;
  family?: string;
  categories?: string[];
  growthHabit?: string;
  difficulty?: string;
  containerSuitability?: string;
  minContainerLitres?: number;
  rooftopSuitability?: string;
  nativeRange?: string;
  lifespanYears?: { min?: number; max?: number };
  matureSizeCm?: { height?: number; width?: number };
  toxicity?: { toHumans?: string; toPets?: string; notes?: LocalizedText };
  display: { en: string; bn: string; hi: string };
  depth: number;

  varieties?: Variety[];
  plantingSetup?: PlantingSetup;

  pottingMedia?: {
    drainageRequirement?: string;
    phRange?: { min?: number; max?: number };
    phNote?: LocalizedText;
    components?: {
      material?: string;
      parts?: number;
      optional?: boolean;
      substitutes?: string[];
      availabilityInIndia?: string;
    }[];
    mixNote?: LocalizedText;
    additives?: { name?: LocalizedText; purpose?: LocalizedText }[];
    containerNote?: LocalizedText;
    avoid?: LocalizedText[];
    refreshMonths?: number;
  };

  careProfile?: {
    light?: { requirement?: string; minHoursDirect?: number; toleratesIndoor?: boolean };
    water?: {
      baselineFrequencyDays?: number;
      soilMoisturePreference?: string;
      droughtTolerance?: string;
      overwaterSensitivity?: string;
    };
    temperature?: {
      optimalRangeC?: { min?: number; max?: number };
      heatStressAboveC?: number;
      coldStressBelowC?: number;
    };
    repotting?: { frequencyMonths?: number; bestWindowMonths?: number[]; signsItIsNeeded?: LocalizedText };
  };

  wateringGuide?: WateringGuide;
  lightGuide?: LightGuide;

  seasonCalendar?: { entries?: SeasonEntry[] };

  bloomProfile?: {
    produces?: string;
    naturalSeasonMonths?: number[];
    monthsToFirstBloom?: { min?: number; max?: number };
    bloomsOn?: string;
    postBloomCare?: LocalizedText;
    inductionLevers?: InductionLever[];
    commonBlockers?: { cause?: string; indicator?: LocalizedText; remedy?: LocalizedText }[];
  };

  caudexCare?: CaudexCare;

  pruningOperations?: PruningOperation[];
  propagationMethods?: PropagationMethod[];

  feedingSchedule?: {
    principle?: LocalizedText;
    windows?: FeedingWindow[];
    overFeedingSigns?: LocalizedText[];
    /** Explicit negatives. Rarer and more useful than a list of what to use —
     *  and the mustard-cake case proves a feed can be right for one plant and
     *  destructive on another. */
    doNotUse?: { name?: LocalizedText; reason?: LocalizedText }[];
  };

  commonProblems?: CommonProblem[];
  deficiencySigns?: DeficiencySign[];
  routineCare?: RoutineTask[];
  localTerms?: LocalTerm[];
};

/* -------------------------------------------------------------- shared ---- */

/**
 * Content that belongs to container growing rather than to a species.
 *
 * Two things live here, and both were gaps the guide had on 2026-08-18.
 *
 * `repottingMethod` — the procedure genuinely does not vary between a rose and a
 * jasmine. What varies is the month, the interval and the signs, and those stay
 * in each plant's `careProfile.repotting`. The guide renders the shared method
 * with the reader's own plant's numbers slotted in, so one procedure is written
 * once and four records cannot drift apart on technique.
 *
 * `commonDiseases` — each plant lists what it is prone to, but the diseases that
 * actually kill plants on a terrace are the same six whatever is in the pot, and
 * a reader whose plant is dying does not yet know which section to open. It
 * leads with triage (insect / disease / feeding / roots) because getting that
 * wrong is how somebody sprays fungicide at a watering problem for a month.
 *
 * This is content, not UI copy: it ships in the bundle and can be corrected in
 * hours, where a string in `en.ts` would need a release.
 */

export type TriageLine = { ifYouSee?: LocalizedText; itIs?: LocalizedText };

export type Disease = {
  name?: LocalizedText;
  /** The one sentence to read if you read nothing else. */
  oneLine?: LocalizedText;
  whatYouSee?: LocalizedText[];
  whyItHappens?: LocalizedText;
  worstWhen?: LocalizedText;
  whatToDo?: LocalizedText[];
  prevention?: LocalizedText[];
};

export type RepottingMethod = {
  intro?: LocalizedText;
  whyItMatters?: LocalizedText;
  whenPrinciple?: LocalizedText;
  monsoonNote?: LocalizedText;
  potSizing?: LocalizedText;
  steps?: LocalizedText[];
  afterCare?: LocalizedText[];
  mistakes?: { title?: LocalizedText; body?: LocalizedText }[];
  sameSizeOption?: { title?: LocalizedText; body?: LocalizedText };
};

export type CommonDiseases = {
  intro?: LocalizedText;
  triage?: TriageLine[];
  approachLadder?: LocalizedText;
  spraySafety?: LocalizedText;
  diseases?: Disease[];
};

export type SharedContent = {
  repottingMethod?: RepottingMethod;
  commonDiseases?: CommonDiseases;
};

export const plants: Plant[] = (bundle as any).plants;

export const shared: SharedContent = (bundle as any).shared ?? {};

export const getPlant = (id: string) => plants.find((p) => p.id === id);

/**
 * Split a plant's problems the way a worried owner actually asks the question.
 *
 * `commonProblems` mixes insects, fungal disease and growing-condition disorders
 * in one list, ordered by whoever authored the record. That is fine as storage
 * and wrong as a reading experience: "there are aphids on it" and "the leaves
 * have spots" send you to completely different treatments, and a single
 * fifteen-item list makes the reader do the sorting.
 *
 * Anything with an unrecognised `problemType` falls into `other` rather than
 * being dropped — a new problem type in a future record must not make content
 * silently vanish from the guide.
 */
export function splitProblems(list: CommonProblem[] | undefined) {
  const pests: CommonProblem[] = [];
  const diseases: CommonProblem[] = [];
  const other: CommonProblem[] = [];
  for (const p of list ?? []) {
    if (p.problemType === 'pest') pests.push(p);
    else if (p.problemType === 'disease' || p.problemType === 'fungal-disease') diseases.push(p);
    else other.push(p);
  }
  return { pests, diseases, other };
}

/** Display name in the active language, falling back to English. */
export const primaryName = (p: Plant, lang: Lang) => p.display[lang] || p.display.en;

/**
 * The other name worth showing beside the primary one.
 *
 * CR-2 asks for the common name, the vernacular name and the Latin name. Which
 * of the first two leads depends on who is reading, so the pair is computed
 * rather than hardcoded — the previous screens assumed an English reader and
 * showed `display.bn` as "the alternative", which is backwards in a Bengali
 * session.
 *
 * Returns undefined when the two names are the same string, which is the case
 * for every catalogue entry whose vernacular name has not been authored yet.
 * Printing "Gerbera" twice reads as a rendering bug, not as thoroughness.
 */
export const secondaryName = (p: Plant, lang: Lang): string | undefined => {
  const primary = primaryName(p, lang);
  const other = lang === 'en' ? p.display.bn : p.display.en;
  return other && other !== primary ? other : undefined;
};
