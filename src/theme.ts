/**
 * Design tokens.
 *
 * 2026-08-18 — retuned for density. The previous scale was built around a 16px
 * floor for *everything* and 16–24px gaps between every element, which read as
 * bloated rather than accessible: a screen of 24-radius cards with drop shadows
 * and 20px headings looks like a prototype, not a product.
 *
 * The replacement follows Apple's own numbers rather than inventing a smaller
 * set, because Apple already solved this trade-off for a phone held at arm's
 * length in daylight:
 *
 *   - 15pt body, 13pt secondary, 11–12pt labels
 *   - 44pt minimum touch target
 *   - hairline separators, not 1px borders and shadows
 *   - a strict 2pt grid, with most gaps at 4/6/10/14
 *   - separation from grouping and hairlines, never from elevation
 *
 * What did NOT move: colour and contrast. Outdoor legibility is a contrast
 * problem, not a size problem, and every pairing here still clears 4.5:1.
 * Nothing a user must *act on* went below 15pt; 13 and under stays metadata.
 */

import { StyleSheet } from 'react-native';
import { LOCALES, type Lang } from './i18n/registry';

/**
 * A small palette, nothing invented outside it.
 *
 * 2026-12-28 — brightened. The structure and sizes from August stand; what read
 * as boring was a near-black green on beige with one accent. The green is now a
 * leaf rather than a shadow, the page is a pale leaf tint rather than grey-beige,
 * and marigold joins terracotta as a second warm colour. Every text pairing
 * still clears 4.5:1. The far wider set used by the drawings is in
 * `scenery/palette.ts` and stays out of the interface.
 *
 * Plant health, ritu seasons, care activities, diagnosis confidence and evidence
 * tiers all reuse this palette — the design system forbids introducing a new red
 * or amber for any of them.
 */
export const colour = {
  // ---- core palette ----
  forest: '#1A2E1A',
  forestLight: '#2D4A2D',
  forestDeep: '#0F1E0F',
  terracotta: '#C45D3E',
  terracottaLight: '#D97A5E',
  terracottaDeep: '#A04826',
  cream: '#FAF8F5',
  creamDark: '#F0EBE4',
  creamDarker: '#E8E3DC',
  sage: '#5C8A5C',
  sageLight: '#A3C9A3',
  sageDeep: '#3F6B3F',
  soil: '#8B7355',
  soilLight: '#B09A7D',
  soilDeep: '#6B5A40',

  // ---- semantic surfaces ----
  bg: '#F3F7EA', // pale leaf tint, deep enough that white groups lift off it
  surface: '#FFFFFF',
  surface2: '#E8EEDC', // recessed blocks, segmented-control track
  surface3: '#D9E2CA',
  surfaceDark: '#1A2E1A', // the dark hero card — at most one per screen

  // ---- ink ----
  text: '#1A2E1A',
  text2: '#3A4C38',
  textMuted: '#5A6656', // AA at 13pt on white
  textFaint: '#63705E', // AA on white and on the page tint
  textInverse: '#FAF8F5',
  textOnDark2: 'rgba(250,248,245,0.70)',

  // ---- lines ----
  border: '#D9D3CA',
  /** The hairline. Separation comes from this, not from shadow. */
  separator: 'rgba(60,60,67,0.14)',
  borderSoft: 'rgba(60,60,67,0.10)',
  borderOnDark: 'rgba(250,248,245,0.16)',

  // ---- actions ----
  primary: '#1F6B3F',
  primaryFg: '#FAF8F5',
  primaryHover: '#2A7D4C',
  primaryDark: '#17502F',
  primarySoft: '#DDEFD9',
  accent: '#C45D3E',
  accentSoft: '#FDE7DC',
  accentDeep: '#A04826',
  /** The second warm colour. A fill only: too light to be text. */
  marigold: '#F6A821',
  marigoldSoft: '#FFEDC2',
  marigoldDeep: '#865006', // AA on marigoldSoft
  water: '#1F6C8C', // AA on waterSoft
  waterSoft: '#DAEEF5',
  focusRing: 'rgba(26,46,26,0.18)',

  /** "Nothing needed" — informational, never alarming. */
  calm: '#3F6B3F',
  calmSoft: '#DDEFD9',

  // ---- plant health ----
  healthy: '#3F6B3F',
  healthyBg: '#E7EEE6',
  stressed: '#6B5A40',
  stressedBg: '#F3EDE3',
  diseased: '#A04826',
  diseasedBg: '#F8EAE4',
  dormant: '#7C8878',
  dormantBg: '#EFEAE3',

  // ---- care activities (the care engine's dimensions) ----
  actWater: '#1A2E1A',
  actFertilize: '#3F6B3F',
  actPrune: '#C45D3E',
  actRepot: '#8B7355',
  actPest: '#A04826',
  actHarvest: '#5C8A5C',

  // ---- ritu, the six Indian seasons ----
  rituVasant: '#A3C9A3',
  rituGrishma: '#D97A5E',
  rituVarsha: '#1A2E1A',
  rituSharad: '#8B7355',
  rituHemant: '#6B7A6B',
  rituShishir: '#4A5A4A',

  // ---- diagnosis confidence — advice is never presented as certain ----
  confHigh: '#3F6B3F',
  confHighBg: '#E7EEE6',
  confMedium: '#6B5A40',
  confMediumBg: '#F3EDE3',
  confLow: '#7C8878',
  confLowBg: '#EFEAE3',

  // ---- evidence tiers ----
  tierA: '#3F6B3F',
  tierABg: '#E7EEE6',
  tierB: '#6B5A40',
  tierBBg: '#F3EDE3',
  tierNone: '#7C8878',
  tierNoneBg: '#EFEAE3',

  // ---- system states ----
  offline: '#6B5A40',
  offlineBg: '#F3EDE3',
  fallback: '#A04826',
  fallbackBg: '#F8EAE4',
} as const;

/**
 * A 2pt grid. Most real gaps land on 4 / 6 / 10 / 14 — the previous scale
 * started at 8 and jumped to 16, which is why every screen breathed twice as
 * hard as it needed to.
 */
export const space = {
  xxs: 2,
  xs: 4,
  sm: 6,
  md: 10,
  lg: 14,
  xl: 20,
  xxl: 28,
  huge: 40,

  // ---- app semantics ----
  /**
   * Apple's floor, and the real one. 48 was a self-imposed extra 4pt that cost
   * height on every row in the app and bought nothing measurable.
   */
  touchMin: 44,
  /** Standard iOS inset. Groups sit inside this, content inside the group. */
  padScreen: 16,
  padCard: 12,
  padCardLg: 14,
  gapCard: 10,
  /** Left inset of a hairline inside a grouped list — separators never reach
   *  the container edge, which is what makes a list read as one object. */
  separatorInset: 12,
  appbarHeight: 48,
  tabbarHeight: 50,
  headerSafeTop: 44,
} as const;

/**
 * Corner radii.
 *
 * `card` came down from 24 to 16. A 24pt radius on a full-width card reads soft
 * and oversized; 16 keeps the softness at a size that looks considered. Small
 * elements get proportionally smaller radii — a chip and a card should not share
 * a corner.
 */
export const radius = {
  xs: 5,
  sm: 7,
  md: 10,
  lg: 13,
  xl: 16,
  xxl: 20,
  pill: 999,

  /** THE signature group radius. */
  card: 16,
  input: 10,
  row: 10,
  /** Rounded rect, not a pill. A full-width pill button reads cheap at this
   *  density; the softness now lives in the corner radius of the group. */
  button: 12,
  tile: 8,
} as const;

/** The system hairline — one physical pixel, whatever the density. */
export const hairline = StyleSheet.hairlineWidth;

/**
 * Elevation is now almost nothing.
 *
 * Cards used to carry a border *and* a shadow, which stacked into visible
 * chrome around every block. Grouping and a hairline do the same job for free
 * and read as far more precise. `overlay` is kept for sheets and popovers,
 * which genuinely float.
 */
export const shadow = {
  card: {
    shadowColor: '#1A2E1A',
    shadowOpacity: 0.03,
    shadowRadius: 1,
    shadowOffset: { width: 0, height: 0.5 },
    elevation: 0,
  },
  overlay: {
    shadowColor: '#1A2E1A',
    shadowOpacity: 0.10,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
} as const;

export const motion = {
  durFast: 120,
  durBase: 200,
  durSlow: 320,
  /** Press feedback. Springs back, so it can dip further than a flat fade. */
  pressScale: 0.97,
  pressOpacity: 0.6,
} as const;

/**
 * The Latin type scale.
 *
 * Hierarchy comes from the *ratio* between levels, not from making everything
 * large. A 22pt title above 13pt metadata reads as more designed than a 24pt
 * title above 16pt metadata, and takes a third less room.
 *
 * `letterSpacing` is in px, not em — RN has no em unit.
 *
 * Prefer `typeFor(lang)` in components; these raw values are the Latin metrics
 * and under-lead Devanagari and Bengali.
 */
export const type = {
  display: { fontSize: 30, lineHeight: 35, fontWeight: '700' as const, letterSpacing: -0.6 },
  /** Screen title. */
  title: { fontSize: 22, lineHeight: 27, fontWeight: '700' as const, letterSpacing: -0.45 },
  h2: { fontSize: 19, lineHeight: 24, fontWeight: '700' as const, letterSpacing: -0.35 },
  /** Card and section heading. */
  heading: { fontSize: 16, lineHeight: 21, fontWeight: '600' as const, letterSpacing: -0.25 },
  h4: { fontSize: 15, lineHeight: 20, fontWeight: '600' as const, letterSpacing: -0.15 },

  /** Anything a user must read or act on. The floor. */
  body: { fontSize: 15, lineHeight: 20, fontWeight: '400' as const, letterSpacing: -0.1 },
  /** Long-form care prose — same size, more leading. */
  read: { fontSize: 15, lineHeight: 22, fontWeight: '400' as const, letterSpacing: -0.1 },
  bodyStrong: { fontSize: 15, lineHeight: 20, fontWeight: '600' as const, letterSpacing: -0.15 },

  /** Metadata only — never a care instruction. */
  label: { fontSize: 13, lineHeight: 17, fontWeight: '600' as const, letterSpacing: -0.05 },
  meta: { fontSize: 13, lineHeight: 17, fontWeight: '400' as const, letterSpacing: -0.05 },
  small: { fontSize: 13, lineHeight: 18, fontWeight: '400' as const, letterSpacing: -0.05 },
  /** Tab bar, chips, the very smallest chrome. */
  caption: { fontSize: 11, lineHeight: 14, fontWeight: '500' as const, letterSpacing: 0 },

  /** Grouped-list section header. Uppercase in Latin only. */
  overline: { fontSize: 11, lineHeight: 14, fontWeight: '600' as const, letterSpacing: 0.5 },

  /** Precise numbers — NPK, dosage, pH, soil ratios. */
  mono: { fontSize: 15, lineHeight: 20, fontWeight: '500' as const, letterSpacing: 0 },
} as const;

export type TypeScale = {
  [K in keyof typeof type]: {
    fontSize: number;
    lineHeight: number;
    fontWeight: (typeof type)[K]['fontWeight'] | '400';
    letterSpacing: number;
    fontFamily?: string;
  };
};

/**
 * Baloo, for titles and headings only.
 *
 * An Indian typeface drawn as one family across scripts, so an English, a Hindi
 * and a Bengali heading share the same rounded voice: Baloo 2 holds Latin and
 * Devanagari, Baloo Da 2 holds Bengali. Body text stays on the system font, which
 * is what people read fastest at 15pt. Loaded in App.tsx.
 */
export const headingFont = {
  regular: { bold: 'Baloo2_700Bold', semibold: 'Baloo2_600SemiBold' },
  bengali: { bold: 'BalooDa2_700Bold', semibold: 'BalooDa2_600SemiBold' },
} as const;

/** Baloo is tall, and its ink needs a little more room than the system font's. */
const HEADINGS = {
  display: { face: 'bold', fontSize: 31, lineHeight: 40 },
  title: { face: 'bold', fontSize: 24, lineHeight: 32 },
  h2: { face: 'bold', fontSize: 20, lineHeight: 28 },
  heading: { face: 'semibold', fontSize: 17, lineHeight: 24 },
} as const;

/** The weight is in the font file. Naming it again makes Android fake a bolder one. */
const withHeadings = (scale: TypeScale, lang: Lang): TypeScale => {
  const faces = lang === 'bn' ? headingFont.bengali : headingFont.regular;
  const indic = LOCALES[lang]?.script === 'indic';
  const out = { ...scale };
  for (const [key, h] of Object.entries(HEADINGS) as [keyof typeof HEADINGS, (typeof HEADINGS)[keyof typeof HEADINGS]][]) {
    out[key] = {
      fontFamily: faces[h.face],
      fontSize: h.fontSize,
      lineHeight: h.lineHeight + (indic ? 4 : 0),
      fontWeight: '400',
      letterSpacing: 0,
    };
  }
  return out;
};

/**
 * Devanagari and Bengali need more leading than Latin, and no tracking at all —
 * negative tracking on a conjunct damages it. RN has no cascade, so the scale is
 * computed rather than declared in CSS.
 *
 * These are roughly Latin + 25 %, which is what the two scripts need for their
 * ascenders, matras and conjuncts to clear each other.
 */
const INDIC_LINE_HEIGHT: Partial<Record<keyof typeof type, number>> = {
  display: 42,
  title: 32,
  h2: 29,
  heading: 25,
  h4: 24,
  body: 24,
  read: 26,
  bodyStrong: 24,
  label: 20,
  meta: 20,
  small: 21,
  caption: 17,
  overline: 17,
  mono: 24,
};

const latinScale = type as unknown as TypeScale;

const indicScale = Object.fromEntries(
  Object.entries(type).map(([key, value]) => [
    key,
    {
      ...value,
      lineHeight: INDIC_LINE_HEIGHT[key as keyof typeof type] ?? value.lineHeight,
      letterSpacing: 0,
    },
  ])
) as TypeScale;

/**
 * The type scale for a language. Use this in components rather than `type`.
 *
 * Keyed off the locale's declared script, not off `lang === 'en'`. That branch
 * was correct while there were exactly two languages and silently wrong the
 * moment a third arrived — Hindi would have been handed Latin metrics and its
 * matras would have collided with the line above.
 */
export function typeFor(lang: Lang): TypeScale {
  return (scales[lang] ??= withHeadings(LOCALES[lang]?.script === 'indic' ? indicScale : latinScale, lang));
}

/** Built once per language, so a scale keeps its identity between renders. */
const scales: Partial<Record<Lang, TypeScale>> = {};

/**
 * Neither Devanagari nor Bengali has letter case, so the uppercase overline
 * switches off automatically. Uppercasing them is a no-op at best and a
 * rendering hazard at worst.
 *
 * Also read from the registry: whether a script has case is a fact about the
 * script, and it belongs next to the language rather than inside a component.
 */
export function labelCase(lang: Lang): 'uppercase' | 'none' {
  return LOCALES[lang]?.hasLetterCase ? 'uppercase' : 'none';
}
