import type { Plant, SeasonEntry } from '../content';
import type { LocalizedText } from '../i18n';

/**
 * A first, deliberately small care engine.
 *
 * It keeps the four properties the spec requires (docs/03-data/02-care-rules-engine.md):
 *
 *   Pure          — no I/O, no clock. `now` is injected.
 *   Deterministic — same inputs, same output. Needed for the future fixture suite.
 *   Total         — never throws. Missing input degrades to a labelled baseline.
 *   Explainable   — every value carries why, and where it came from.
 *
 * What it is NOT yet: there are no zone multipliers, no container-volume curve
 * and no rooftop adjustments, because none of those have sourced numbers. Rather
 * than invent them, the engine returns `baseline` confidence and the UI says the
 * guidance is general. That is the honest version of not knowing.
 *
 * ## The engine returns values, never sentences
 *
 * An earlier version returned strings: `Every 5 days`, `Feeding window`, `Will
 * not do well indoors`. That broke CLAUDE.md's first localisation rule — no
 * hardcoded user-facing strings in any language — and it broke it invisibly,
 * because in English the app looked correct. In Bengali the entire Now tab was
 * English.
 *
 * So every value below is a tagged variant carrying the raw numbers, and the
 * language layer turns it into a sentence. A pure engine should not know what
 * language its reader speaks.
 */

export type Confidence = 'personalised' | 'partial' | 'baseline';

export type Dimension = 'water' | 'light' | 'feed' | 'prune' | 'repot';

/**
 * What the engine concluded, as data. `undefined` means genuinely unauthored and
 * the UI must say so rather than guess.
 */
export type DimensionValue =
  | { kind: 'waterEvery'; days: number }
  | { kind: 'light'; requirement: string; minHoursDirect?: number }
  | { kind: 'feedNow' }
  | { kind: 'feedStop' }
  /** Sources exist and none of them names this month — a real answer, not a gap. */
  | { kind: 'feedNotThisMonth'; nextMonths: number[] }
  | { kind: 'pruneBlocked' }
  | { kind: 'pruneOperation'; operation: string }
  | { kind: 'repotEvery'; months: number };

export type DimensionResult = {
  dimension: Dimension;
  value?: DimensionValue;
  detail?: LocalizedText;
  /** Set when the plant record explicitly rules indoor growing out. */
  indoorRuledOut?: boolean;
  explanation?: LocalizedText;
  confidence: Confidence;
};

export type DueItem =
  | { kind: 'pruningWindow'; note?: LocalizedText }
  /** The season calendar has something to say about pruning this month and it is
   *  "don't". Separate from `pruningWindow` because the two need opposite
   *  headings — see the note where this is pushed. */
  | { kind: 'pruningHold'; note?: LocalizedText }
  | { kind: 'feedingWindow'; note?: LocalizedText }
  | { kind: 'stopFeeding'; note?: LocalizedText }
  | { kind: 'task'; text: LocalizedText };

export type CareResult = {
  month: number;
  season?: SeasonEntry;
  dimensions: DimensionResult[];
  /** Explicit, never an empty array — see FR-11. */
  dueNow: 'NOTHING_DUE' | DueItem[];
};

export type Context = {
  now: Date;
  /** Zone is not yet used to adjust anything — ADR-0005 is unresolved. */
  zone?: string;
};

/** Season entries list explicit months. `zone: all` applies everywhere. */
export function seasonEntryFor(plant: Plant, month: number, zone?: string): SeasonEntry | undefined {
  const entries = plant.seasonCalendar?.entries ?? [];
  const matches = entries.filter((e) => (e.months ?? []).includes(month));
  if (matches.length === 0) return undefined;
  // A zone-specific entry wins over `all` — the data model says `all` is the
  // default that a zone entry overrides.
  return matches.find((e) => zone && e.zone === zone) ?? matches.find((e) => e.zone === 'all') ?? matches[0];
}

const monthsOverlap = (months: number[] | undefined, month: number) => (months ?? []).includes(month);

/**
 * Whether feeding is due, and on whose authority.
 *
 * ## The bug this replaces
 *
 * Feeding used to be driven straight off `season.feeding.apply`. Jasmine's
 * flowering entry spans March–October and carries the note "Second feeding
 * window, June–July", so in *August* the app announced an open feeding window and
 * captioned it with a month range that did not contain August. Meanwhile the same
 * record's `feedingSchedule.windows` — the field that exists precisely to say
 * which months — listed [6,7] and [11]. The app was contradicting its own source
 * and telling the user to feed outside every window that source names.
 *
 * ## The rule
 *
 * A month-precise source outranks a seasonal one. If the plant publishes feeding
 * windows with explicit months, those windows decide whether feeding is due now,
 * and the season entry only supplies the prose. If it publishes none, the season
 * entry is the only evidence there is and it decides.
 *
 * `apply: false` is exempt from all of this. "Do not feed now" is a safety
 * statement and is surfaced whenever it is authored, from whichever source.
 */
function feedingState(plant: Plant, season: SeasonEntry | undefined, month: number) {
  const windows = plant.feedingSchedule?.windows ?? [];
  const dated = windows.filter((w) => (w.months?.length ?? 0) > 0);
  const openWindow = dated.find((w) => monthsOverlap(w.months, month));

  const stop = season?.feeding?.apply === false;
  const note = season?.feeding?.note;

  if (stop) return { due: false as const, stop: true as const, note, authority: 'season' as const };

  if (dated.length > 0) {
    if (openWindow) return { due: true as const, stop: false as const, note, authority: 'window' as const };
    // Sources exist and none covers this month. Naming the months that *are*
    // covered turns a blank into an answer.
    const next = Array.from(new Set(dated.flatMap((w) => w.months ?? []))).sort((a, b) => a - b);
    return { due: false as const, stop: false as const, note: undefined, nextMonths: next, authority: 'window' as const };
  }

  if (season?.feeding?.apply) return { due: true as const, stop: false as const, note, authority: 'season' as const };
  return { due: false as const, stop: false as const, note: undefined, authority: 'none' as const };
}

export function evaluate(plant: Plant, ctx: Context): CareResult {
  const month = ctx.now.getMonth() + 1;
  const season = seasonEntryFor(plant, month, ctx.zone);
  const dims: DimensionResult[] = [];

  /* ---- water ---------------------------------------------------------- */
  const water = plant.careProfile?.water;
  const seasonInterval = season?.watering?.intervalDays;
  const baseInterval = water?.baselineFrequencyDays;
  const interval = seasonInterval ?? baseInterval;
  dims.push({
    dimension: 'water',
    value: interval ? { kind: 'waterEvery', days: interval } : undefined,
    detail: season?.watering?.adjustmentNote ?? water?.soilMoisturePreference,
    explanation: season?.explanation,
    // Zone and container are not yet applied to any number, so nothing here can
    // honestly be called personalised.
    confidence: seasonInterval ? 'partial' : 'baseline',
  });

  /* ---- light ---------------------------------------------------------- */
  const light = plant.careProfile?.light;
  dims.push({
    dimension: 'light',
    value: light?.requirement
      ? { kind: 'light', requirement: light.requirement, minHoursDirect: light.minHoursDirect }
      : undefined,
    indoorRuledOut: light?.toleratesIndoor === false,
    confidence: 'baseline',
  });

  /* ---- feed ----------------------------------------------------------- */
  const feed = feedingState(plant, season, month);
  dims.push({
    dimension: 'feed',
    value: feed.stop
      ? { kind: 'feedStop' }
      : feed.due
        ? { kind: 'feedNow' }
        : feed.nextMonths?.length
          ? { kind: 'feedNotThisMonth', nextMonths: feed.nextMonths }
          : undefined,
    detail: feed.note,
    explanation: season?.explanation,
    confidence: feed.authority === 'none' ? 'baseline' : 'partial',
  });

  /* ---- prune ----------------------------------------------------------
   *
   * `doNotPruneMonths` belongs to ONE operation, not to the whole plant. A rose
   * must not be hard-pruned during the monsoon and must have its blackening tips
   * cut out weekly during exactly those months, and the record authors both.
   *
   * The previous ordering checked the block first and let it win, so in August
   * the Now tab announced a "Pruning window" from the season calendar directly
   * above a Prune dimension reading "Do not prune this month". Two true
   * statements about two different operations, rendered as one contradiction —
   * and the reader has no way to tell which to believe.
   *
   * So: if an operation is genuinely in season this month, that is the answer.
   * The block becomes the headline only when nothing else is due, which is
   * exactly when the warning is worth the space. Stating the negative window
   * still matters more than the positive one — a plant pruned at the wrong time
   * simply will not flower, and the gardener never connects the two events — but
   * it must not overwrite advice the same record is giving.
   */
  const ops = plant.pruningOperations ?? [];
  const seasonOp = season?.pruning?.operation;
  const pruneNow =
    ops.find((op) => monthsOverlap(op.timingMonths, month)) ??
    // An operation the season calendar names for this month counts as in season
    // even when the operation carries no month list of its own — "as needed"
    // maintenance pruning is dated by the calendar, not by its own entry.
    (seasonOp ? ops.find((op) => op.type === seasonOp) : undefined);
  const blocked = ops.find((op) => monthsOverlap(op.doNotPruneMonths, month));
  dims.push({
    dimension: 'prune',
    value: pruneNow
      ? { kind: 'pruneOperation', operation: String(pruneNow.type ?? 'prune') }
      : blocked
        ? { kind: 'pruneBlocked' }
        : undefined,
    detail: season?.pruning?.note ?? pruneNow?.cutLocation,
    explanation: season?.explanation,
    confidence: pruneNow || blocked ? 'partial' : 'baseline',
  });

  /* ---- repot ---------------------------------------------------------- */
  const repot = plant.careProfile?.repotting;
  dims.push({
    dimension: 'repot',
    value: repot?.frequencyMonths ? { kind: 'repotEvery', months: repot.frequencyMonths } : undefined,
    detail: repot?.signsItIsNeeded,
    confidence: 'baseline',
  });

  /* ---- what is actually due ------------------------------------------- */
  const due: DueItem[] = [];
  // A season entry may carry pruning guidance whose whole content is "do not".
  // Adenium's monsoon entry is the first record to do it: operation null, note
  // "No cutting of any kind." Pushed as a `pruningWindow` that read as the
  // heading "Pruning window" sitting on top of a sentence forbidding pruning —
  // the same class of self-contradiction the ordering above was written to fix,
  // arriving from the other direction. The named operation decides which it is.
  if (season?.pruning?.operation) {
    due.push({ kind: 'pruningWindow', note: season.pruning.note });
  } else if (season?.pruning?.note) {
    due.push({ kind: 'pruningHold', note: season.pruning.note });
  }
  if (feed.due) due.push({ kind: 'feedingWindow', note: feed.note });
  if (feed.stop) due.push({ kind: 'stopFeeding', note: feed.note });
  for (const task of season?.tasks ?? []) due.push({ kind: 'task', text: task });

  return {
    month,
    season,
    dimensions: dims,
    dueNow: due.length ? due : 'NOTHING_DUE',
  };
}
