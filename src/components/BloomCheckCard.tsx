import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colour, hairline, radius, space, typeFor } from '../theme';
import { useLang } from '../i18n';
import type { BloomCheck, LessonKey } from '../content/visual';
import { Scene, type PlantKind, type SceneSpec } from '../illustrations/Scene';
import { Head, makeStyles as shared } from './pictureLook';
import { Button } from './ui';

/**
 * Why it is not flowering, found by answering a few questions.
 *
 * The questions run from the most likely cause to the least, so the first "not
 * yet" is the one worth fixing, and it is the only one the card talks about. The
 * plant at the top comes into flower as the answers turn to yes.
 */
export function BloomCheckCard({ check, plant, onLesson }: { check: BloomCheck[]; plant: PlantKind; onLesson: (key: LessonKey) => void }) {
  const { t, L, lang } = useLang();
  const scale = typeFor(lang);
  const c = useMemo(() => shared(scale), [scale]);
  const s = useMemo(() => makeStyles(scale), [scale]);
  const [answers, setAnswers] = useState<(boolean | undefined)[]>(() => check.map(() => undefined));

  const right = answers.filter(Boolean).length;
  const all = right === check.length;
  const first = check[answers.indexOf(false)];
  const stage = all ? 'bloom' : right >= Math.ceil(check.length / 2) ? 'bud' : 'leafy';
  // Kept between renders, or every answer would restart the picture.
  const meter = useMemo<SceneSpec>(() => ({ k: 'plant', stage, sparkle: stage === 'bloom' }), [stage]);

  return (
    <View style={{ gap: space.md }}>
      <Head title={t.picCheckTitle} intro={t.picCheckIntro} />
      <View style={c.tile}>
        <Scene spec={meter} plant={plant} />
        <View style={s.score} accessibilityLiveRegion="polite">
          <Text style={s.scoreText}>{t.picCheckScore(right, check.length)}</Text>
          <View style={s.dots}>
            {answers.map((a, i) => (
              <View key={i} style={[s.dot, a === true && { backgroundColor: colour.sage }, a === false && { backgroundColor: colour.terracotta }]} />
            ))}
          </View>
        </View>

        {(first || all) && (
          <View style={s.result} accessibilityLiveRegion="polite">
            {first ? (
              <>
                <Text style={[c.kicker, { color: colour.accentDeep }]}>{t.picCheckFirst}</Text>
                <Text style={s.fix}>{L(first.fix)}</Text>
                <Button label={t.picCheckHow} onPress={() => onLesson(first.lesson)} />
              </>
            ) : (
              <Text style={s.fix}>{t.picCheckAllGood}</Text>
            )}
          </View>
        )}

        {check.map((q, i) => (
          <View key={i} style={s.row}>
            <View style={s.thumb}>
              <Scene spec={q.scene} plant={plant} animated={false} radius={radius.lg} />
            </View>
            <View style={{ flex: 1, gap: space.sm }}>
              <Text style={s.ask}>{L(q.ask)}</Text>
              <View style={s.choices} accessibilityRole="radiogroup" accessibilityLabel={L(q.ask)}>
                {([true, false] as const).map((v) => {
                  const on = answers[i] === v;
                  return (
                    <Pressable
                      key={String(v)}
                      onPress={() => setAnswers((list) => list.map((a, n) => (n === i ? v : a)))}
                      accessibilityRole="radio"
                      accessibilityState={{ checked: on }}
                      style={[s.choice, on && { backgroundColor: v ? colour.primary : colour.accentDeep, borderColor: 'transparent' }]}
                    >
                      <Text style={[s.choiceText, on && { color: colour.primaryFg }]}>{v ? t.picCheckYes : t.picCheckNo}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

const makeStyles = (scale: ReturnType<typeof typeFor>) =>
  StyleSheet.create({
    score: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.md, paddingHorizontal: space.lg, paddingVertical: space.md },
    scoreText: { ...scale.heading, color: colour.text, flex: 1 },
    dots: { flexDirection: 'row', gap: space.xs },
    dot: { width: 14, height: 14, borderRadius: 7, backgroundColor: colour.surface3 },
    result: { marginHorizontal: space.lg, marginBottom: space.lg, padding: space.lg, gap: space.sm, borderRadius: radius.lg, backgroundColor: colour.accentSoft },
    fix: { ...scale.read, color: colour.text },
    row: { flexDirection: 'row', gap: space.md, padding: space.lg, borderTopWidth: hairline, borderTopColor: colour.separator },
    thumb: { width: 116 },
    ask: { ...scale.bodyStrong, color: colour.text },
    choices: { flexDirection: 'row', gap: space.sm },
    choice: { flex: 1, minHeight: space.touchMin, alignItems: 'center', justifyContent: 'center', borderRadius: radius.lg, borderWidth: 1, borderColor: colour.border, paddingHorizontal: space.sm },
    choiceText: { ...scale.bodyStrong, color: colour.text },
  });
