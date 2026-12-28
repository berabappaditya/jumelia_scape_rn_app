import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { colour, hairline, motion, radius, space, typeFor } from '../theme';
import { useLang } from '../i18n';
import { compostGuides, type CompostGuide as Guide, type HaveKey } from '../content/compost';
import { AppHeader, Banner, Heading } from '../components/ui';
import { Icon } from '../components/icon';
import { Scene } from '../components/compost/Scene';
import { useReadyTime } from '../components/compost/amount';
import CompostGuide from './CompostGuide';

/**
 * Compost — the list of recipes, and the guide once one is picked.
 *
 * It opens with a question the reader can answer by looking around the kitchen.
 * "Vermicompost or jeevamrut?" is a question only someone who already knows the
 * answer can choose from; "what do you have?" is not.
 */
export default function Compost({ onBack }: { onBack: () => void }) {
  const { t, lang, isFallback } = useLang();
  const type = typeFor(lang);
  const c = t.compost;
  const [open, setOpen] = useState<Guide | null>(null);
  const [have, setHave] = useState<HaveKey | null>(null);

  if (open) return <CompostGuide key={open.id} guide={open} onBack={() => setOpen(null)} />;

  const filters: { key: HaveKey | null; label: string }[] = [
    { key: null, label: c.haveAll },
    { key: 'leaves', label: c.haveLeaves },
    { key: 'scraps', label: c.haveScraps },
    { key: 'dung', label: c.haveDung },
    { key: 'quick', label: c.haveQuick },
  ];
  const shown = compostGuides.filter((g) => !have || g.have.includes(have));
  const groups = [
    { key: 'compost', title: c.composts, note: c.compostsNote },
    { key: 'liquid', title: c.liquids, note: c.liquidsNote },
  ] as const;

  return (
    <View style={s.screen}>
      <AppHeader title={c.title} subtitle={c.subtitle} onBack={onBack} backLabel={t.back} />
      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
        {isFallback(compostGuides[0].tagline) && <Banner tone="fallback" title={t.fallbackNote} />}
        <View style={{ gap: space.md }}>
          <Heading>{c.have}</Heading>
          <View style={s.chips}>
            {filters.map((f) => {
              const active = f.key === have;
              return (
                <Pressable
                  key={f.label}
                  onPress={() => setHave(f.key)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  style={[s.chip, active && s.chipActive]}
                >
                  {active && <Icon name="check" size={14} color={colour.primaryFg} />}
                  <Text style={{ ...type.label, color: active ? colour.primaryFg : colour.text2 }}>{f.label}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {groups.map((group) => {
          const list = shown.filter((g) => g.kind === group.key);
          if (!list.length) return null;
          return (
            <View key={group.key} style={{ gap: space.md }}>
              <View style={{ gap: space.xxs }}>
                <Heading>{group.title}</Heading>
                <Text style={{ ...type.small, color: colour.textMuted }}>{group.note}</Text>
              </View>
              {list.map((g) => (
                <GuideCard key={g.id} guide={g} onPress={() => setOpen(g)} />
              ))}
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

function GuideCard({ guide, onPress }: { guide: Guide; onPress: () => void }) {
  const { t, L, lang } = useLang();
  const type = typeFor(lang);
  const time = useReadyTime(guide);
  const name = guide.name[lang] || guide.name.en;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={name}
      style={({ pressed }) => [s.card, pressed && { opacity: motion.pressOpacity }]}
    >
      <View style={[s.cardArt, { backgroundColor: guide.tint }]}>
        <Scene spec={guide.cover} accent={guide.accent} tint={guide.tint} still />
      </View>
      <View style={s.cardText}>
        <Text style={{ ...type.heading, color: colour.text }}>{name}</Text>
        <Text style={{ ...type.small, color: colour.textMuted }}>{L(guide.tagline)}</Text>
        <View style={s.cardMeta}>
          <Icon name="routine" size={14} color={colour.textMuted} />
          <Text style={{ ...type.label, color: colour.text2, flexShrink: 1 }}>
            {time} · {t.compost.effortLevel[guide.effort]}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colour.bg },
  scroll: { paddingHorizontal: space.padScreen, paddingBottom: space.xxl, gap: space.xl },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
    minHeight: space.touchMin,
    paddingHorizontal: space.lg,
    borderRadius: radius.pill,
    backgroundColor: colour.surface,
    borderWidth: hairline,
    borderColor: colour.border,
  },
  chipActive: { backgroundColor: colour.primary, borderColor: colour.primary },
  card: { flexDirection: 'row', backgroundColor: colour.surface, borderRadius: radius.card, overflow: 'hidden' },
  cardArt: { width: '42%', justifyContent: 'center' },
  cardText: { flex: 1, padding: space.lg, gap: space.xs, justifyContent: 'center' },
  cardMeta: { flexDirection: 'row', alignItems: 'center', gap: space.xs, marginTop: space.xs },
});
