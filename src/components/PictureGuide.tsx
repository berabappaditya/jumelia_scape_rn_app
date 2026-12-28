import React, { useMemo, useState } from 'react';
import { Modal, Pressable, SafeAreaView, ScrollView, Text, View } from 'react-native';
import { colour, radius, space, typeFor } from '../theme';
import { useLang } from '../i18n';
import { num } from '../i18n/num';
import type { Plant } from '../content';
import type { Lesson, Symptom, VisualGuide } from '../content/visual';
import { Scene, type PlantKind } from '../illustrations/Scene';
import { BloomCheckCard } from './BloomCheckCard';
import { Icon } from './icon';
import { Head, makeStyles } from './pictureLook';
import { MonthPlanner } from './MonthPlanner';
import { StepPlayer } from './StepPlayer';
import { VarietyPicker } from './VarietyPicker';
import { YearGrid } from './YearGrid';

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

      {!!guide.check && (
        <BloomCheckCard
          check={guide.check}
          plant={guide.plant}
          onLesson={(key) => setLesson(guide.lessons.find((l) => l.key === key) ?? null)}
        />
      )}

      {guide.months ? <MonthPlanner months={guide.months} plant={guide.plant} record={plant} /> : <YearCard plant={plant} />}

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

      {!!guide.varieties && <VarietyPicker varieties={guide.varieties} />}

      {!!lesson && <StepPlayer lesson={lesson} plant={guide.plant} onClose={() => setLesson(null)} />}
      {!!symptom && <SymptomSheet symptom={symptom} plant={guide.plant} onClose={() => setSymptom(null)} />}
    </View>
  );
}

/** The year for a plant that has no month-by-month plan yet. */
function YearCard({ plant }: { plant: Plant }) {
  const { t } = useLang();
  const now = new Date().getMonth();
  return (
    <View style={{ gap: space.md }}>
      <Head title={t.picYearTitle} intro={t.picYearNow(t.monthNames[now])} />
      <YearGrid plant={plant} month={now} />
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
