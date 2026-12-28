import type { LocalizedText } from '../../i18n';
import type { SceneSpec } from '../../illustrations/scenes';
import type { SymptomPic } from '../../illustrations/symptoms';
import type { PlantKind } from '../../illustrations/plants';
import type { SpriteName } from '../../illustrations/sprites';
import type { IconName } from '../../icons';

/**
 * The picture guide: what to do, one picture and one sentence at a time.
 *
 * It sits in front of the written guide in `plants.json`, and does not replace
 * it. The written guide answers "why" at length; this answers "what do I do with
 * my hands now". Doses, months and depths here must match the plant's record,
 * so change both together.
 *
 * `tools/check-visual.mjs` holds the format to its promise: a step longer than
 * 34 words fails the build, because the text this replaced was also well meant.
 */
export type Step = {
  scene: SceneSpec;
  title: LocalizedText;
  text: LocalizedText;
  /** The mistake or hazard at this step. Shown as "Watch out", so it may be a do or a do not. */
  avoid?: LocalizedText;
};

export type LessonKey = 'best' | 'pot' | 'place' | 'water' | 'feed' | 'cut' | 'season' | 'shape' | 'leaves' | 'new';

export type Lesson = {
  key: LessonKey;
  icon: IconName;
  title: LocalizedText;
  cover: SceneSpec;
  steps: Step[];
};

export type Symptom = {
  pic: SymptomPic;
  /** What it looks like, in the words someone would use on the phone. */
  see: LocalizedText;
  means: LocalizedText;
  /** In order. The first one is today's job. */
  now: LocalizedText[];
};

/** One yes-or-not-yet question about the reader's own plant. */
export type BloomCheck = {
  scene: SceneSpec;
  /** The lesson that shows how to put it right. */
  lesson: LessonKey;
  /** Worded so that "yes" is the good answer. */
  ask: LocalizedText;
  fix: LocalizedText;
};

export type Month = {
  scene: SceneSpec;
  /** What the plant is doing. */
  phase: LocalizedText;
  job: LocalizedText;
  watch: LocalizedText;
};

export type Variety = {
  /** The name on the nursery label, so it is not translated. */
  name: string;
  art: SpriteName;
  /** Good in a small pot, two colours, patterned leaves. */
  tags: ('pot' | 'two' | 'leaf')[];
  note: LocalizedText;
};

export type VisualGuide = {
  plant: PlantKind;
  /** `best` always comes first: it is the plan the other lessons serve. */
  lessons: Lesson[];
  symptoms: Symptom[];
  /** Why it may not be flowering, most likely cause first. */
  check?: BloomCheck[];
  /** January to December, all twelve. */
  months?: Month[];
  varieties?: Variety[];
};

/*
 * ---- Authoring shorthand ----
 *
 * English and Bengali sit side by side so that a changed dose is changed in
 * both; `check-visual.mjs` fails if either is missing or their numbers differ.
 * Bengali uses Bengali digits, except fertiliser grades such as 19:19:19, which
 * stay as printed on the packet. Add `hi` to the same object.
 */

const text = (v: string | { en: string; hi?: string; bn?: string }): LocalizedText => (typeof v === 'string' ? { en: v } : v);
type T = Parameters<typeof text>[0];

export const step = (scene: SceneSpec, title: T, body: T, avoid?: T): Step => ({
  scene,
  title: text(title),
  text: text(body),
  ...(avoid ? { avoid: text(avoid) } : {}),
});

export const lesson = (key: LessonKey, icon: IconName, title: T, cover: SceneSpec, steps: Step[]): Lesson => ({
  key,
  icon,
  title: text(title),
  cover,
  steps,
});

export const symptom = (pic: SymptomPic, see: T, means: T, now: T[]): Symptom => ({
  pic,
  see: text(see),
  means: text(means),
  now: now.map(text),
});
