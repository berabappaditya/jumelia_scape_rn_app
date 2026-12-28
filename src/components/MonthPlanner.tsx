import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colour, radius, space, typeFor } from '../theme';
import { useLang } from '../i18n';
import type { Plant } from '../content';
import type { Month } from '../content/visual';
import { Scene, type PlantKind } from '../illustrations/Scene';
import { Icon } from './icon';
import { Head, makeStyles as shared } from './pictureLook';
import { YearGrid } from './YearGrid';

/** One card per month, opening on the month it is now: a picture, one job, one thing to watch. */
export function MonthPlanner({ months, plant, record }: { months: Month[]; plant: PlantKind; record: Plant }) {
  const { t, L, lang } = useLang();
  const scale = typeFor(lang);
  const c = useMemo(() => shared(scale), [scale]);
  const s = useMemo(() => makeStyles(scale), [scale]);
  const now = new Date().getMonth();
  const [m, setM] = useState(now);
  const month = months[m];
  const turn = (d: number) => setM((v) => (v + d + 12) % 12);

  return (
    <View style={{ gap: space.md }}>
      <Head title={t.picPlanTitle} intro={t.picPlanIntro} />
      <View style={c.tile}>
        <View style={s.bar}>
          <Pressable onPress={() => turn(-1)} accessibilityRole="button" accessibilityLabel={t.picPlanPrev} style={s.arrow}>
            <Icon name="back" size={24} color={colour.primary} />
          </Pressable>
          <View style={s.name} accessibilityLiveRegion="polite">
            <Text style={s.month}>{t.monthNames[m]}</Text>
            {m === now && <Text style={s.now}>{t.picPlanNow}</Text>}
          </View>
          <Pressable onPress={() => turn(1)} accessibilityRole="button" accessibilityLabel={t.picPlanNext} style={s.arrow}>
            <Icon name="chevron" size={24} color={colour.primary} />
          </Pressable>
        </View>
        <Scene key={m} spec={month.scene} plant={plant} />
        <View style={s.body}>
          <Text style={s.phase} accessibilityRole="header">{L(month.phase)}</Text>
          <View style={s.line}>
            <Icon name="check" size={18} color={colour.calm} style={{ marginTop: 3 }} />
            <View style={{ flex: 1 }}>
              <Text style={c.kicker}>{t.picPlanJob}</Text>
              <Text style={s.text}>{L(month.job)}</Text>
            </View>
          </View>
          <View style={[s.line, s.watch]}>
            <Icon name="problems" size={18} color={colour.accentDeep} style={{ marginTop: 3 }} />
            <View style={{ flex: 1 }}>
              <Text style={[c.kicker, { color: colour.accentDeep }]}>{t.picPlanWatch}</Text>
              <Text style={s.text}>{L(month.watch)}</Text>
            </View>
          </View>
        </View>
      </View>
      <YearGrid plant={record} month={m} onMonth={setM} />
    </View>
  );
}

const makeStyles = (scale: ReturnType<typeof typeFor>) =>
  StyleSheet.create({
    bar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: space.xs, paddingVertical: space.xs },
    arrow: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
    name: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: space.sm },
    month: { ...scale.h2, color: colour.text },
    now: { ...scale.label, color: colour.primaryFg, backgroundColor: colour.primary, paddingHorizontal: space.md, paddingVertical: 2, borderRadius: radius.lg, overflow: 'hidden' },
    body: { padding: space.lg, gap: space.md },
    phase: { ...scale.title, color: colour.text },
    line: { flexDirection: 'row', gap: space.md, alignItems: 'flex-start' },
    watch: { backgroundColor: colour.accentSoft, borderRadius: radius.lg, padding: space.md },
    text: { ...scale.read, color: colour.text },
  });
