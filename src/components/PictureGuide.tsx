import React, { useMemo, useState } from 'react';
import { Modal, Platform, Pressable, SafeAreaView, ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';
import { colour, radius, space, typeFor } from '../theme';
import { useLang } from '../i18n';
import { num } from '../i18n/num';
import type { Plant } from '../content';
import type { Lesson, Symptom, VisualGuide } from '../content/visual';
import { Scene, type PlantKind } from '../illustrations/Scene';
import { Icon } from './icon';
import { StepPlayer } from './StepPlayer';
import type { IconName } from '../icons';

/** The illustrated front of the Guide tab: lessons, the year, and the symptom finder. */
export function PictureGuide({ guide, plant }: { guide: VisualGuide; plant: Plant }) {
  const { t, L, lang } = useLang();
  const scale = typeFor(lang);
  const s = useMemo(() => makeStyles(scale), [scale]);
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [symptom, setSymptom] = useState<Symptom | null>(null);
  const [first, ...rest] = guide.lessons;

  return (
    <View style={{ gap: space.xl }}>
      <View style={{ gap: space.md }}>
        <Head title={t.picTitle} intro={t.picIntro} />

        <Pressable
          onPress={() => setLesson(first)}
          accessibilityRole="button"
          accessibilityLabel={`${L(first.title)}. ${t.picSteps(first.steps.length)}`}
          style={({ pressed }) => [s.tile, pressed && s.pressed]}
        >
          <Scene spec={first.cover} plant={guide.plant} />
          <View style={s.heroText}>
            <View style={{ flex: 1, gap: 1 }}>
              <Text style={s.kicker}>{t.picStartHere}</Text>
              <Text style={s.heroTitle}>{L(first.title)}</Text>
              <Text style={s.steps}>{t.picSteps(first.steps.length)}</Text>
            </View>
            <View style={s.play}>
              <Icon name="chevron" size={22} color={colour.primaryFg} />
            </View>
          </View>
        </Pressable>

        <View style={s.grid}>
          {rest.map((l) => (
            <Pressable
              key={l.key}
              onPress={() => setLesson(l)}
              accessibilityRole="button"
              accessibilityLabel={`${L(l.title)}. ${t.picSteps(l.steps.length)}`}
              style={({ pressed }) => [s.tile, s.half, pressed && s.pressed]}
            >
              <Scene spec={l.cover} plant={guide.plant} animated={false} />
              <View style={s.tileText}>
                <Text style={s.tileTitle}>{L(l.title)}</Text>
                <Text style={s.steps}>{t.picSteps(l.steps.length)}</Text>
              </View>
            </Pressable>
          ))}
        </View>
      </View>

      <YearCard plant={plant} />

      <View style={{ gap: space.md }}>
        <Head title={t.picProblemTitle} intro={t.picProblemIntro} />
        <View style={s.grid}>
          {guide.symptoms.map((y) => (
            <Pressable
              key={y.pic}
              onPress={() => setSymptom(y)}
              accessibilityRole="button"
              accessibilityLabel={L(y.see)}
              style={({ pressed }) => [s.tile, s.half, pressed && s.pressed]}
            >
              <Scene spec={{ k: 'symptom', pic: y.pic }} plant={guide.plant} animated={false} />
              <View style={s.tileText}>
                <Text style={s.symptomTitle}>{L(y.see)}</Text>
              </View>
            </Pressable>
          ))}
        </View>
      </View>

      {!!lesson && <StepPlayer lesson={lesson} plant={guide.plant} onClose={() => setLesson(null)} />}
      {!!symptom && <SymptomSheet symptom={symptom} plant={guide.plant} onClose={() => setSymptom(null)} />}
    </View>
  );
}

function Head({ title, intro }: { title: string; intro: string }) {
  const { lang } = useLang();
  const scale = typeFor(lang);
  return (
    <View style={{ gap: space.xxs, paddingHorizontal: space.xs }}>
      <Text style={{ ...scale.h2, color: colour.text }} accessibilityRole="header">{title}</Text>
      <Text style={{ ...scale.small, color: colour.textMuted }}>{intro}</Text>
    </View>
  );
}

/**
 * The year as a picture: which months it flowers, eats, gets cut and moves pot.
 *
 * Everything here is read from the plant's own record, so it cannot disagree with
 * the Season tab.
 */
function YearCard({ plant }: { plant: Plant }) {
  const { t, lang, monthList } = useLang();
  const scale = typeFor(lang);
  const s = useMemo(() => makeStyles(scale), [scale]);
  const now = new Date().getMonth() + 1;

  const uniq = (list: (number[] | undefined)[]) => [...new Set(list.flatMap((m) => m ?? []))].sort((a, b) => a - b);
  const all: { label: string; icon: IconName; tint: string; months: number[] }[] = [
    { label: t.picYearFlowers, icon: 'flowering', tint: colour.terracottaLight, months: plant.bloomProfile?.naturalSeasonMonths ?? [] },
    { label: t.picYearFeed, icon: 'feed', tint: colour.sage, months: uniq((plant.feedingSchedule?.windows ?? []).map((w) => w.months)) },
    { label: t.picYearCut, icon: 'prune', tint: colour.accentDeep, months: uniq((plant.pruningOperations ?? []).filter((o) => o.type === 'hard-prune').map((o) => o.timingMonths)) },
    { label: t.picYearRepot, icon: 'repotting', tint: colour.soil, months: plant.careProfile?.repotting?.bestWindowMonths ?? [] },
  ];
  const rows = all.filter((r) => r.months.length);
  if (!rows.length) return null;

  return (
    <View style={{ gap: space.md }}>
      <Head title={t.picYearTitle} intro={t.picYearNow(t.monthNames[now - 1])} />
      <View style={[s.tile, s.year]}>
        <View style={s.yearCells} importantForAccessibility="no-hide-descendants">
          {Array.from({ length: 12 }, (_, i) => (
            <View key={i} style={[s.yearMonth, i + 1 === now && s.yearNow]}>
              <Text style={[s.yearMonthText, i + 1 === now && { color: colour.primaryFg }]}>{num(i + 1, lang)}</Text>
            </View>
          ))}
        </View>
        {rows.map((r) => (
          <View key={r.label} accessible accessibilityLabel={`${r.label}: ${monthList(r.months)}`} style={{ gap: space.xs }}>
            <View style={s.yearLabel}>
              <Icon name={r.icon} size={15} color={r.tint} />
              <Text style={s.yearLabelText}>{r.label}</Text>
            </View>
            <View style={s.yearCells}>
              {Array.from({ length: 12 }, (_, i) => (
                <View key={i} style={[s.yearCell, r.months.includes(i + 1) && { backgroundColor: r.tint }]} />
              ))}
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

/** One problem: the picture, what it means, and what to do, in order. */
function SymptomSheet({ symptom, plant, onClose }: { symptom: Symptom; plant: PlantKind; onClose: () => void }) {
  const { t, L, lang } = useLang();
  const scale = typeFor(lang);
  const s = useMemo(() => makeStyles(scale), [scale]);
  return (
    <Modal visible animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={s.sheetSafe}>
        <View style={s.sheetTop}>
          <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel={t.picClose} hitSlop={6} style={s.close}>
            <Icon name="close" size={20} color={colour.text} />
          </Pressable>
        </View>
        <ScrollView contentContainerStyle={s.sheet}>
          <Scene spec={{ k: 'symptom', pic: symptom.pic }} plant={plant} radius={radius.card} />
          <Text style={{ ...scale.title, color: colour.text }} accessibilityRole="header">{L(symptom.see)}</Text>
          <View style={{ gap: space.xs }}>
            <Text style={s.kicker}>{t.picMeans}</Text>
            <Text style={s.big}>{L(symptom.means)}</Text>
          </View>
          <View style={{ gap: space.md }}>
            <Text style={s.kicker}>{t.picDoNow}</Text>
            {symptom.now.map((n, i) => (
              <View key={i} style={s.now}>
                <View style={s.nowNum}>
                  <Text style={s.nowNumText}>{num(i + 1, lang)}</Text>
                </View>
                <Text style={[s.big, { flex: 1 }]}>{L(n)}</Text>
              </View>
            ))}
          </View>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

const makeStyles = (scale: ReturnType<typeof typeFor>) =>
  StyleSheet.create({
    tile: { backgroundColor: colour.surface, borderRadius: radius.card, overflow: 'hidden' },
    pressed: { opacity: 0.8 },
    grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md },
    // Two to a row, and a lone last tile keeps its size rather than stretching.
    half: { width: '48.4%' },
    heroText: { flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.lg },
    heroTitle: { ...scale.h2, color: colour.text },
    kicker: { ...scale.label, color: colour.calm },
    steps: { ...scale.small, color: colour.textMuted },
    play: { width: 44, height: 44, borderRadius: 22, backgroundColor: colour.primary, alignItems: 'center', justifyContent: 'center' },
    tileText: { padding: space.md, gap: 1 },
    tileTitle: { ...scale.bodyStrong, color: colour.text },
    symptomTitle: { ...scale.label, color: colour.text },

    year: { padding: space.lg, gap: space.md },
    yearCells: { flexDirection: 'row', gap: 3 },
    yearMonth: { flex: 1, alignItems: 'center', paddingVertical: 3, borderRadius: radius.xs },
    yearNow: { backgroundColor: colour.primary },
    yearMonthText: { ...scale.caption, color: colour.textMuted, fontWeight: '600' },
    yearCell: { flex: 1, height: 14, borderRadius: 4, backgroundColor: colour.surface2 },
    yearLabel: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
    yearLabelText: { ...scale.small, color: colour.text },

    sheetSafe: { flex: 1, backgroundColor: colour.bg, paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight ?? 0 : 0 },
    sheetTop: { flexDirection: 'row', justifyContent: 'flex-end', paddingHorizontal: space.sm, width: '100%', maxWidth: 560, alignSelf: 'center' },
    close: { width: space.touchMin, height: space.touchMin, alignItems: 'center', justifyContent: 'center' },
    sheet: { paddingHorizontal: space.padScreen, paddingBottom: space.huge, gap: space.xl, width: '100%', maxWidth: 560, alignSelf: 'center' },
    big: { ...scale.read, fontSize: 17, lineHeight: scale.read.lineHeight + 3, color: colour.text },
    now: { flexDirection: 'row', gap: space.md, alignItems: 'flex-start' },
    nowNum: { width: 26, height: 26, borderRadius: 13, backgroundColor: colour.primary, alignItems: 'center', justifyContent: 'center' },
    nowNumText: { ...scale.label, color: colour.primaryFg },
  });
