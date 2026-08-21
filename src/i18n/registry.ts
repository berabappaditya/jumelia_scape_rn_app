/**
 * The locale registry — the one place a language is declared.
 *
 * ## Adding a language
 *
 * Three steps, and nothing else in the app changes:
 *
 *   1. Write `locales/<code>.ts` exporting a `Translation` (a deep-partial of
 *      the English source of truth — you do NOT have to translate everything
 *      before it is useful).
 *   2. Add a descriptor to `LOCALES` below.
 *   3. Run `npm run i18n` to see exactly what is still missing.
 *
 * Screens, the type scale, the numeral system, the Settings list and the
 * fallback labelling all read from this file, so none of them needs editing.
 * That is the entire point: before this existed, `Lang` was a hand-written
 * union, the type scale branched on `lang === 'en'`, and Settings hardcoded two
 * options — adding a third language meant hunting through five files.
 *
 * ## Why a descriptor rather than just a string code
 *
 * A language is not only a set of strings. It carries a script, and the script
 * decides line height, whether tracking is safe, whether uppercasing means
 * anything, and which digits to render. Those are properties of the language and
 * they belong next to it.
 */

/** Every language the app can display. Derived — never hand-written. */
export type Lang = keyof typeof LOCALES;

export type ScriptClass = 'latin' | 'indic';

export type LocaleDescriptor = {
  /** BCP-47 code. Also the filename in `locales/`. */
  code: string;
  /** English name, for logs and tooling. */
  name: string;
  /** The name as its own speakers write it. This is what Settings shows. */
  nativeName: string;
  /**
   * Drives type metrics in theme.ts. Indic scripts need more leading and zero
   * tracking — negative tracking on a conjunct damages it.
   */
  script: ScriptClass;
  /**
   * Whether the script has letter case. Devanagari and Bengali do not, so
   * uppercasing a label is a no-op at best and a rendering hazard at worst.
   */
  hasLetterCase: boolean;
  /**
   * Digits. `latin` = 0-9; the others are the script's own numerals. Kept
   * separate from `script` because a locale can use a script for letters and
   * Latin digits for numbers, which is common in practice.
   */
  numerals: 'latin' | 'devanagari' | 'bengali';
  /**
   * Where to look when a key is missing here. Resolution walks this chain and
   * ends at English, which is the authoring language and the only complete one.
   */
  fallback?: Lang;
  /**
   * Honest status, shown in Settings and enforced by `tools/check-i18n.mjs`.
   *
   *   complete   — every key translated AND reviewed by a speaker
   *   draft      — every key translated, not yet reviewed by a speaker
   *   partial    — some keys missing; the app falls back and labels it
   *
   * `draft` is not a euphemism. Machine translation may draft and may never
   * publish, so a locale written by an assistant sits at `draft` until a human
   * who speaks the language has read it.
   */
  status: 'complete' | 'draft' | 'partial';
};

export const LOCALES = {
  en: {
    code: 'en',
    name: 'English',
    nativeName: 'English',
    script: 'latin',
    hasLetterCase: true,
    numerals: 'latin',
    status: 'complete',
  },
  bn: {
    code: 'bn',
    name: 'Bengali',
    nativeName: 'বাংলা',
    script: 'indic',
    hasLetterCase: false,
    numerals: 'bengali',
    fallback: 'en',
    status: 'draft',
  },
  hi: {
    code: 'hi',
    name: 'Hindi',
    nativeName: 'हिन्दी',
    script: 'indic',
    hasLetterCase: false,
    numerals: 'devanagari',
    fallback: 'en',
    // Deliberately partial. Hindi was previously "out of scope", which in
    // practice meant it did not exist at all and adding it looked like a
    // rewrite. It now exists as a real, incomplete locale: the navigation and
    // the most-used screens are translated, everything else falls back to
    // English and says so. That is a translation job with a visible finish line
    // rather than a scope decision.
    status: 'partial',
  },
} as const satisfies Record<string, Omit<LocaleDescriptor, 'fallback'> & { fallback?: string }>;

export const LANGS = Object.keys(LOCALES) as Lang[];

export const DEFAULT_LANG: Lang = 'en';

export const descriptorFor = (lang: Lang): LocaleDescriptor =>
  LOCALES[lang] as unknown as LocaleDescriptor;

/**
 * The chain to walk when a key is missing, nearest first, always ending at the
 * default. Cycles are impossible to express safely in data, so they are broken
 * here rather than trusted not to exist.
 */
export function fallbackChain(lang: Lang): Lang[] {
  const chain: Lang[] = [];
  let cur: Lang | undefined = lang;
  const seen = new Set<Lang>();
  while (cur && !seen.has(cur)) {
    seen.add(cur);
    chain.push(cur);
    cur = (LOCALES[cur] as { fallback?: Lang }).fallback;
  }
  if (!seen.has(DEFAULT_LANG)) chain.push(DEFAULT_LANG);
  return chain;
}
