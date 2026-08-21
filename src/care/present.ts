import { useLang } from '../i18n';
import type { DimensionValue, DueItem } from './engine';

/**
 * The language layer for the care engine.
 *
 * The engine returns tagged values (`{ kind: 'waterEvery', days: 3 }`) and never
 * a sentence, so this is the one place those values become words. Keeping it out
 * of the engine keeps the engine pure and testable, and keeps every user-facing
 * string in i18n where CLAUDE.md requires it.
 *
 * Nothing here is built by concatenating a number onto a phrase — Bengali does
 * not put the pieces in the same order as English, so each case delegates to a
 * whole-sentence function in strings.ts.
 */
export function useCareText() {
  const { t, term, monthList, L } = useLang();

  /** The headline value on a care dimension. `undefined` means unauthored, and
   *  the caller must say so rather than substituting a plausible default. */
  const dimensionValue = (v?: DimensionValue): string | undefined => {
    if (!v) return undefined;
    switch (v.kind) {
      case 'waterEvery':
        return t.waterEvery(v.days);
      case 'light':
        return t.lightNeed(term(v.requirement) ?? v.requirement, v.minHoursDirect);
      case 'feedNow':
        return t.feedNow;
      case 'feedStop':
        return t.feedStop;
      case 'feedNotThisMonth':
        return t.feedNotThisMonth;
      case 'pruneBlocked':
        return t.pruneBlocked;
      case 'pruneOperation':
        return term(v.operation);
      case 'repotEvery':
        return t.repotEvery(v.months);
    }
  };

  /**
   * A second line that adds real information rather than restating the first.
   * Only `feedNotThisMonth` has one today: knowing which months *are* feeding
   * months is the useful half of being told this one is not.
   */
  const dimensionSupport = (v?: DimensionValue): string | undefined => {
    if (v?.kind === 'feedNotThisMonth') {
      const months = monthList(v.nextMonths);
      return months ? t.feedNextMonths(months) : undefined;
    }
    return undefined;
  };

  const dueTitle = (d: DueItem): string | undefined => {
    switch (d.kind) {
      case 'pruningWindow':
        return t.duePruning;
      case 'pruningHold':
        return t.duePruningHold;
      case 'feedingWindow':
        return t.dueFeeding;
      case 'stopFeeding':
        return t.dueStopFeeding;
      case 'task':
        return L(d.text);
    }
  };

  /** The note authored alongside a due item, if any. Tasks carry no separate
   *  note — the task text is the whole thing. */
  const dueNote = (d: DueItem): string | undefined => (d.kind === 'task' ? undefined : L(d.note));

  /** Which glyph belongs to a due item. */
  const dueIcon = (d: DueItem) =>
    d.kind === 'pruningWindow' || d.kind === 'pruningHold'
      ? ('prune' as const)
      : d.kind === 'task'
        ? ('garden' as const)
        : ('feed' as const);

  return { dimensionValue, dimensionSupport, dueTitle, dueNote, dueIcon };
}
