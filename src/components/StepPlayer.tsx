import React, { useMemo, useRef, useState } from 'react';
import { Image, Modal, PanResponder, Platform, Pressable, SafeAreaView, ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';
import { colour, hairline, radius, space, typeFor } from '../theme';
import { useLang } from '../i18n';
import { num } from '../i18n/num';
import type { Lesson } from '../content/visual';
import { Scene, type PlantKind } from '../illustrations/Scene';
import { SPRITES, type SpriteName } from '../illustrations/sprites';
import { Button } from './ui';
import { Icon } from './icon';

/**
 * A lesson, one step per screen.
 *
 * The reader is standing on a terrace with wet hands. So: one picture that shows
 * the action, one instruction, big buttons at the bottom where a thumb is, and
 * nothing to scroll unless the text is enlarged. Swiping works too, but the
 * buttons are always there, because a swipe nobody knows about is not a control.
 */
export function StepPlayer({ lesson, plant, onClose }: { lesson: Lesson; plant: PlantKind; onClose: () => void }) {
  const { t, L, lang, term } = useLang();
  const scale = typeFor(lang);
  const s = useMemo(() => makeStyles(scale), [scale]);
  const [i, setI] = useState(0);
  const last = lesson.steps.length - 1;
  const step = lesson.steps[i];

  const go = (d: number) => setI((n) => Math.min(last, Math.max(0, n + d)));

  const pan = useRef(
    PanResponder.create({
      // Claim only a clearly sideways drag, so scrolling enlarged text still works.
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 18 && Math.abs(g.dx) > Math.abs(g.dy) * 2,
      onPanResponderRelease: (_, g) => {
        if (Math.abs(g.dx) > 48) go(g.dx < 0 ? 1 : -1);
      },
    })
  ).current;

  return (
    <Modal visible animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={s.safe}>
        <View style={s.column}>
          <View style={s.top}>
            <View style={s.bars}>
              {lesson.steps.map((_, n) => (
                <View key={n} style={[s.bar, n <= i && s.barOn]} />
              ))}
            </View>
            <View style={s.topRow}>
              <Text style={s.lessonTitle}>{L(lesson.title)}</Text>
              <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel={t.picClose} hitSlop={6} style={s.close}>
                <Icon name="close" size={20} color={colour.text} />
              </Pressable>
            </View>
          </View>

          <View style={{ flex: 1 }} {...pan.panHandlers}>
            {/* Keyed by step, so each one opens at the top with its movement at the start. */}
            <ScrollView key={i} contentContainerStyle={s.body}>
              <Scene spec={step.scene} plant={plant} radius={radius.card} />
              <View style={{ gap: space.sm }} accessibilityLiveRegion="polite">
                <Text style={s.count}>{t.picStepOf(i + 1, lesson.steps.length)}</Text>
                <Text style={s.title} accessibilityRole="header">{L(step.title)}</Text>
                <Text style={s.text}>{L(step.text)}</Text>
              </View>
              {/* The picture shows proportions; the names have to be real text, so
                  they translate and can be read aloud. Top layer first, to match. */}
              {step.scene.k === 'mix' && (
                <View style={s.recipe}>
                  {[...step.scene.parts].reverse().map((p) => (
                    <View key={p.material} style={s.recipeRow}>
                      <Image source={SPRITES[`mix-${p.material}` as SpriteName]?.src} resizeMode="cover" accessible={false} style={s.swatch} />
                      <Text style={s.recipeName}>{term(p.material)}</Text>
                      <Text style={s.recipeParts}>{num(p.parts, lang)}</Text>
                    </View>
                  ))}
                </View>
              )}
              {!!L(step.avoid) && (
                <View style={s.avoid}>
                  <Icon name="problems" size={16} color={colour.accentDeep} style={{ marginTop: 2 }} />
                  <View style={{ flex: 1, gap: 1 }}>
                    <Text style={s.avoidLabel}>{t.picAvoid}</Text>
                    <Text style={s.avoidText}>{L(step.avoid)}</Text>
                  </View>
                </View>
              )}
            </ScrollView>
          </View>

          <View style={s.foot}>
            <View style={{ flex: 1 }}>{i > 0 && <Button label={t.picBack} variant="quiet" onPress={() => go(-1)} />}</View>
            <View style={{ flex: 2 }}>
              <Button label={i === last ? t.picDone : t.picNext} onPress={() => (i === last ? onClose() : go(1))} />
            </View>
          </View>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const makeStyles = (scale: ReturnType<typeof typeFor>) =>
  StyleSheet.create({
    safe: {
      flex: 1,
      backgroundColor: colour.bg,
      // Android draws a modal behind the status bar; SafeAreaView only helps on iOS.
      paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight ?? 0 : 0,
    },
    column: { flex: 1, width: '100%', maxWidth: 560, alignSelf: 'center' },
    top: { paddingHorizontal: space.padScreen, paddingTop: space.md },
    bars: { flexDirection: 'row', gap: space.xs },
    bar: { flex: 1, height: 4, borderRadius: 2, backgroundColor: colour.surface3 },
    barOn: { backgroundColor: colour.sage },
    topRow: { flexDirection: 'row', alignItems: 'center', gap: space.md },
    lessonTitle: { ...scale.label, color: colour.textMuted, flex: 1 },
    close: { width: space.touchMin, height: space.touchMin, alignItems: 'center', justifyContent: 'center', marginRight: -space.md },
    body: { paddingHorizontal: space.padScreen, paddingBottom: space.xl, gap: space.xl },
    count: { ...scale.label, color: colour.calm },
    title: { ...scale.title, color: colour.text },
    // A size up from the app's body text: this is read at arm's length, outdoors.
    text: { ...scale.read, fontSize: 17, lineHeight: scale.read.lineHeight + 3, color: colour.text2 },
    recipe: { backgroundColor: colour.surface, borderRadius: radius.lg, padding: space.lg, gap: space.md },
    recipeRow: { flexDirection: 'row', alignItems: 'center', gap: space.md },
    swatch: { width: 40, height: 28, borderRadius: radius.sm, backgroundColor: colour.soil },
    recipeName: { ...scale.body, color: colour.text, flex: 1 },
    recipeParts: { ...scale.heading, color: colour.text },
    avoid: { flexDirection: 'row', gap: space.md, backgroundColor: colour.accentSoft, borderRadius: radius.lg, padding: space.lg },
    avoidLabel: { ...scale.label, color: colour.accentDeep },
    avoidText: { ...scale.body, color: colour.text },
    foot: {
      flexDirection: 'row',
      gap: space.md,
      paddingHorizontal: space.padScreen,
      paddingVertical: space.md,
      borderTopWidth: hairline,
      borderTopColor: colour.separator,
    },
  });
