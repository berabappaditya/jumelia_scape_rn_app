import { useLang } from '../../i18n';
import { num } from '../../i18n/num';
import type { CompostGuide, Unit } from '../../content/compost';

/** "700 g", "1.4 kg", "½ bucket" — in the reader's own digits and units. */
export function useAmount() {
  const { t, lang } = useLang();
  const u = t.compost.unit;
  const plain = (n: number) => num(String(Math.round(n * 100) / 100), lang);
  return (qty: number, unit: Unit): string => {
    if (unit === 'g') return qty >= 1000 ? u.kg(plain(qty / 1000)) : u.g(plain(Math.round(qty)));
    if (unit === 'ml') return qty >= 1000 ? u.l(plain(qty / 1000)) : u.ml(plain(Math.round(qty)));
    // Nobody measures out 0.5 of a bucket.
    return u[unit](qty === 0.5 ? '½' : plain(qty));
  };
}

/** Long waits read better in months, short ones in days. */
export function useReadyTime({ readyDays: { min, max } }: Pick<CompostGuide, 'readyDays'>): string {
  const { t } = useLang();
  return min >= 60 ? t.compost.months(Math.round(min / 30), Math.round(max / 30)) : t.compost.days(min, max);
}
