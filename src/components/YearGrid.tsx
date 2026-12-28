import React, { useMemo } from 'react';
import { Pressable, Text, View } from 'react-native';
import { colour, space, typeFor } from '../theme';
import { useLang, type Strings } from '../i18n';
import { num } from '../i18n/num';
import type { Plant } from '../content';
import type { IconName } from '../icons';
import { Icon } from './icon';
import { makeStyles } from './pictureLook';

type YearRow = { label: string; icon: IconName; tint: string; months: number[] };

/** Which months it flowers, eats, gets cut and moves pot. */
function yearRows(plant: Plant, t: Strings): YearRow[] {
  const uniq = (list: (number[] | undefined)[]) => [...new Set(list.flatMap((m) => m ?? []))].sort((a, b) => a - b);
  const all: YearRow[] = [
    { label: t.picYearFlowers, icon: 'flowering', tint: colour.terracottaLight, months: plant.bloomProfile?.naturalSeasonMonths ?? [] },
    { label: t.picYearFeed, icon: 'feed', tint: colour.sage, months: uniq((plant.feedingSchedule?.windows ?? []).map((w) => w.months)) },
    { label: t.picYearCut, icon: 'prune', tint: colour.accentDeep, months: uniq((plant.pruningOperations ?? []).filter((o) => o.type === 'hard-prune').map((o) => o.timingMonths)) },
    { label: t.picYearRepot, icon: 'repotting', tint: colour.soil, months: plant.careProfile?.repotting?.bestWindowMonths ?? [] },
  ];
  return all.filter((r) => r.months.length);
}

/**
 * The year as a picture. Everything here is read from the plant's own record, so
 * it cannot disagree with the Season tab.
 */
export function YearGrid({ plant, month, onMonth }: { plant: Plant; month: number; onMonth?: (m: number) => void }) {
  const { t, lang, monthList } = useLang();
  const scale = typeFor(lang);
  const s = useMemo(() => makeStyles(scale), [scale]);
  const rows = yearRows(plant, t);
  if (!rows.length) return null;

  return (
    <View style={[s.tile, s.year]}>
      <View style={s.yearCells} importantForAccessibility={onMonth ? 'auto' : 'no-hide-descendants'}>
        {t.monthNames.map((name, i) => (
          <Pressable
            key={name}
            disabled={!onMonth}
            onPress={() => onMonth?.(i)}
            accessibilityRole="button"
            accessibilityLabel={name}
            accessibilityState={{ selected: i === month }}
            // The numbers sit close together, so each takes the height of a full touch target.
            hitSlop={{ top: 10, bottom: 10 }}
            style={[s.yearMonth, i === month && s.yearNow]}
          >
            <Text style={[s.yearMonthText, i === month && { color: colour.primaryFg }]}>{num(i + 1, lang)}</Text>
          </Pressable>
        ))}
      </View>
      {rows.map((r) => (
        <View key={r.label} accessible accessibilityLabel={`${r.label}: ${monthList(r.months)}`} style={{ gap: space.xs }}>
          <View style={s.yearLabel}>
            <Icon name={r.icon} size={15} color={r.tint} />
            <Text style={s.yearLabelText}>{r.label}</Text>
          </View>
          <View style={s.yearCells}>
            {t.monthNames.map((name, i) => (
              <View key={name} style={[s.yearCell, r.months.includes(i + 1) && { backgroundColor: r.tint }]} />
            ))}
          </View>
        </View>
      ))}
    </View>
  );
}
