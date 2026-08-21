import { LOCALES, type Lang } from './registry';

/**
 * Numerals.
 *
 * Devanagari and Bengali have their own digits, and a Bengali sentence carrying
 * Latin numerals reads like a half-finished translation — which is exactly what
 * it is. Which digits a language uses is a property of the language, so it is
 * declared once in the locale registry and read from there rather than branched
 * on at each call site.
 *
 * `Intl.NumberFormat` would do this in one line on the web, but React Native's
 * Hermes engine ships without full ICU on Android, so the mapping is explicit.
 * That is a deliberate trade: a 30-line table that always works beats a
 * one-liner that silently returns Latin digits on the reference device.
 */

const DIGITS: Record<string, string[]> = {
  latin: ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'],
  devanagari: ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'],
  bengali: ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'],
};

/**
 * Render a number in the reader's numerals.
 *
 * Non-digit characters pass through untouched, so a decimal point, a minus sign
 * or an en dash inside a range survives. `'?'` and other placeholder strings
 * pass through as-is rather than throwing — an unknown value should render as
 * something readable, not crash a screen.
 */
export function num(value: number | string, lang: Lang): string {
  const set = DIGITS[LOCALES[lang]?.numerals ?? 'latin'] ?? DIGITS.latin;
  if (set === DIGITS.latin) return String(value);
  return String(value).replace(/[0-9]/g, (d) => set[Number(d)]);
}

/** A percentage as a whole number, in the reader's numerals. */
export const percent = (fraction: number, lang: Lang): string =>
  num(Math.round(fraction * 100), lang);
