import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colour, motion, radius, space, typeFor } from '../../theme';
import { useLang } from '../../i18n';
import { compostGuides } from '../../content/compost';
import { Icon } from '../icon';
import { Scene } from './Scene';

/** The way into the compost guides. One self-contained card, placed anywhere. */
export function CompostEntry({ onPress }: { onPress: () => void }) {
  const { t, lang } = useLang();
  const type = typeFor(lang);
  const lead = compostGuides[0];
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={t.compost.title}
      style={({ pressed }) => [s.card, pressed && { opacity: motion.pressOpacity }]}
    >
      <Scene spec={lead.cover} accent={lead.accent} tint={lead.tint} style={s.art} />
      <View style={s.text}>
        <View style={{ flex: 1, gap: space.xxs }}>
          <Text style={{ ...type.heading, color: colour.text }}>{t.compost.title}</Text>
          <Text style={{ ...type.small, color: colour.textMuted }}>{t.compost.entryBody(compostGuides.length)}</Text>
        </View>
        <Icon name="chevron" size={18} color={colour.textMuted} />
      </View>
    </Pressable>
  );
}

const s = StyleSheet.create({
  card: { backgroundColor: colour.surface, borderRadius: radius.card, overflow: 'hidden' },
  art: { aspectRatio: 320 / 190 },
  text: { flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.lg },
});
