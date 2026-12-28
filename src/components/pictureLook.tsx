import React from 'react';
import { Platform, StatusBar, StyleSheet, Text, View } from 'react-native';
import { colour, radius, space, typeFor } from '../theme';
import { useLang } from '../i18n';

/** The heading and card styles every part of the picture guide shares. */
export function Head({ title, intro }: { title: string; intro: string }) {
  const { lang } = useLang();
  const scale = typeFor(lang);
  return (
    <View style={{ gap: space.xxs, paddingHorizontal: space.xs }}>
      <Text style={{ ...scale.h2, color: colour.text }} accessibilityRole="header">{title}</Text>
      <Text style={{ ...scale.small, color: colour.textMuted }}>{intro}</Text>
    </View>
  );
}

export const makeStyles = (scale: ReturnType<typeof typeFor>) =>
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
