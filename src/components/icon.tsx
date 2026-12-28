import React from 'react';
import { View, StyleSheet, type StyleProp, type TextStyle } from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { colour, radius, space } from '../theme';
import { GLYPH, type IconName } from '../icons';

export type { IconName };

/**
 * An icon.
 *
 * 2026-08-18 — moved from tinted PNGs to Material Community Icons. The PNGs were
 * generated at a fixed raster size and tinted at runtime, which was a reasonable
 * answer to "no SVG library installed" and a poor one to "the app now needs
 * thirty glyphs including eight weather states". A font renders crisply at any
 * size and takes its colour from a prop.
 *
 * Icons here are decoration, never information. Every one of them sits beside a
 * text label — an icon-only control would fail the same accessibility rule the
 * design system applies to colour, and would be unreadable to a user who does
 * not share the visual idiom the glyph borrows from.
 *
 * Default size is 18. At 24 an icon beside 15pt text is larger than the text it
 * labels, which inverts the hierarchy.
 */
export const Icon = ({
  name,
  size = 18,
  color = colour.text,
  style,
}: {
  name: IconName;
  size?: number;
  color?: string;
  style?: StyleProp<TextStyle>;
}) => (
  <MaterialCommunityIcons
    name={GLYPH[name]}
    size={size}
    color={color}
    // Decorative: the adjacent text is the accessible name, so the icon must not
    // be announced separately and repeat it.
    accessibilityElementsHidden
    importantForAccessibility="no"
    style={style}
  />
);

export type IconTone = 'neutral' | 'accent' | 'calm' | 'primary' | 'soil' | 'marigold' | 'water';

/**
 * An icon on a soft tinted rounded square. Used where an icon needs to hold its
 * own as a visual anchor — a care dimension heading, a section marker — rather
 * than sitting inline in a line of text.
 */
export const IconTile = ({
  name,
  tone = 'neutral',
  size = 28,
}: {
  name: IconName;
  tone?: IconTone;
  size?: number;
}) => {
  const tones = {
    neutral: { bg: colour.surface2, fg: colour.textMuted },
    accent: { bg: colour.accentSoft, fg: colour.accentDeep },
    calm: { bg: colour.calmSoft, fg: colour.calm },
    primary: { bg: colour.primarySoft, fg: colour.primaryDark },
    soil: { bg: colour.stressedBg, fg: colour.stressed },
    marigold: { bg: colour.marigoldSoft, fg: colour.marigoldDeep },
    water: { bg: colour.waterSoft, fg: colour.water },
  }[tone];

  return (
    <View
      style={[
        s.tile,
        {
          width: size,
          height: size,
          // The radius tracks the tile, so a 28pt tile is not given a corner
          // meant for a 44pt one.
          borderRadius: Math.max(radius.xs, size * 0.3),
          backgroundColor: tones.bg,
        },
      ]}
    >
      <Icon name={name} size={size * 0.6} color={tones.fg} />
    </View>
  );
};

const s = StyleSheet.create({
  tile: { alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
});

/** The care dimensions, mapped to their glyph. Kept here so the mapping is not
 *  duplicated across Garden, Season and Plant Detail. */
export const DIMENSION_ICON: Record<'water' | 'light' | 'feed' | 'prune' | 'repot', IconName> = {
  water: 'water',
  light: 'light',
  feed: 'feed',
  prune: 'prune',
  repot: 'repot',
};

/** Each dimension keeps one colour everywhere, so it can be found by colour as
 *  well as by glyph and name. */
export const DIMENSION_TONE: Record<keyof typeof DIMENSION_ICON, IconTone> = {
  water: 'water',
  light: 'marigold',
  feed: 'primary',
  prune: 'accent',
  repot: 'soil',
};

export const iconGap = space.sm;
