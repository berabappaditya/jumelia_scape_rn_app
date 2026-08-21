import type { Ritu } from '../components/garden';

/**
 * The six Indian seasons, mapped to Gregorian months.
 *
 * ⚠️ THE MAPPING BELOW IS NOT SOURCED. Read this before using it for anything.
 *
 * Nothing in `docs/` or `data/` defines a ritu calendar — the content model keys
 * seasons to explicit month arrays and has no ritu concept at all. This table is
 * the classical ṣaḍ-ṛtu division, which is widely known but:
 *
 *   - is lunisolar, so its true boundaries shift by a couple of weeks each year
 *     against these fixed Gregorian months;
 *   - varies regionally — the onset of Varsha in Kerala and in Delhi are
 *     six weeks apart, and this table cannot express that;
 *   - is a cultural calendar, not an agronomic one for any specific zone.
 *
 * CLAUDE.md rule 1a calls seasonal timing the most dangerous error class in this
 * project, so the constraint on this file is deliberate and narrow:
 *
 *   **This mapping may label a season. It must never time a care action.**
 *
 * Care timing comes from `seasonCalendar.entries[].months` in the plant content,
 * which is authored and reviewed per plant. Nothing here feeds the care engine,
 * and `evaluate()` does not import this module. Keep it that way until a sourced
 * per-zone ritu calendar exists — see Q33 in docs/01-research/09-open-questions.md.
 */

/** ⚠️ Unsourced — see the file header. One table, one place to correct. */
export const RITU_MONTHS: Record<Ritu, number[]> = {
  shishir: [1, 2], // winter
  vasant: [3, 4], // spring
  grishma: [5, 6], // summer
  varsha: [7, 8], // monsoon
  sharad: [9, 10], // autumn
  hemant: [11, 12], // pre-winter
};

/**
 * The ritu containing a 1-indexed Gregorian month.
 *
 * Total by construction: the table covers all twelve months, so there is no
 * "unknown season" branch to leak into the UI.
 */
export function rituForMonth(month: number): Ritu {
  const entries = Object.entries(RITU_MONTHS) as [Ritu, number[]][];
  const found = entries.find(([, months]) => months.includes(month));
  // Unreachable while the table covers 1–12; falling back rather than throwing
  // keeps this total, matching the care engine's own contract.
  return found ? found[0] : 'vasant';
}

/** "March – April", using the caller's already-localised month names. */
export function rituMonthRange(ritu: Ritu, monthNames: readonly string[]): string {
  const months = RITU_MONTHS[ritu];
  const first = monthNames[months[0] - 1];
  const last = monthNames[months[months.length - 1] - 1];
  return first === last ? first : `${first} – ${last}`;
}
