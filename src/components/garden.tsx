import React, { useMemo } from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import { colour, space, radius, shadow, typeFor } from '../theme';
import { useLang } from '../i18n';
import { artFor } from '../art';
import { Icon } from './icon';
import { PressScale } from '../motion';

/**
 * The Garden group.
 *
 * 2026-08-18 — compacted. The plant card carried a 76pt image, 16pt padding, a
 * 24pt radius, a border and a shadow, which made four catalogue entries fill two
 * full screens. The identity block is the same information at roughly half the
 * height: a 52pt image, three tight lines of text, and a chevron.
 *
 * `PlantCard.state` still carries per-plant health, which nothing in this build
 * records — the garden holds catalogue entries, not user observations. The prop
 * exists so the UI is ready the day that data lands, and no caller gives it a
 * fabricated value.
 *
 * The image slot falls back to the plant's illustration (see src/art.ts). An
 * illustration is not a photograph and is labelled as one on the detail screen,
 * so nothing here claims to show the user's actual plant.
 */

function useStyles() {
  const { lang } = useLang();
  return useMemo(() => {
    const t = typeFor(lang);
    return {
      t,
      lang,
      s: StyleSheet.create({
        /* ---- HealthBadge ---- */
        badge: {
          flexDirection: 'row',
          alignItems: 'center',
          gap: space.sm,
          paddingHorizontal: space.md,
          paddingVertical: 3,
          borderRadius: radius.pill,
          alignSelf: 'flex-start',
        },
        badgeDot: { width: 6, height: 6, borderRadius: 3 },
        badgeText: { ...t.caption, fontWeight: '600' },
        badgeTextSm: { ...t.caption },

        /* ---- PlantCard ---- */
        card: {
          backgroundColor: colour.surface,
          borderRadius: radius.card,
          padding: space.md,
          gap: space.md,
          ...shadow.card,
        },
        cardRow: { flexDirection: 'row', alignItems: 'center', gap: space.md },
        slot: {
          width: 56,
          height: 56,
          flexShrink: 0,
        },
        // The status chip drops below the names when they need the width, so a
        // small phone never breaks a plant's name mid-word.
        identity: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space.xs },
        names: { flexGrow: 1, flexShrink: 1, flexBasis: 124, gap: 1 },
        name: { ...t.bodyStrong, color: colour.text },
        vernacular: { ...t.small, color: colour.text2 },
        botanical: { ...t.caption, color: colour.textFaint, fontStyle: 'italic' },
        meta: { ...t.small, color: colour.textMuted },
        location: { ...t.caption, color: colour.textFaint },
      }),
    };
  }, [lang]);
}

/* ------------------------------------------------------------ HealthBadge ---- */

export type HealthState = 'healthy' | 'stressed' | 'diseased' | 'dormant';

/**
 * Four states, all from the core palette — never a new red or amber. The label
 * is mandatory and not optional-with-a-default: a bare colour dot is not
 * accessible, and colour is never the only signal.
 */
export const HealthBadge = ({
  state = 'dormant',
  label,
  size = 'md',
}: {
  state?: HealthState;
  label: string;
  size?: 'sm' | 'md';
}) => {
  const { s } = useStyles();
  const tone = {
    healthy: { bg: colour.healthyBg, fg: colour.healthy },
    stressed: { bg: colour.stressedBg, fg: colour.stressed },
    diseased: { bg: colour.diseasedBg, fg: colour.diseased },
    dormant: { bg: colour.dormantBg, fg: colour.dormant },
  }[state];

  return (
    <View style={[s.badge, { backgroundColor: tone.bg }]}>
      <View style={[s.badgeDot, { backgroundColor: tone.fg }]} />
      <Text style={[size === 'sm' ? s.badgeTextSm : s.badgeText, { color: tone.fg }]}>{label}</Text>
    </View>
  );
};

/* ------------------------------------------------------------- PlantImage ---- */

/**
 * A plant's picture at any size. One component so that swapping illustrations
 * for real photographs later is a change in src/art.ts and nothing else.
 */
export const PlantImage = ({ plantId, size = 52 }: { plantId: string; size?: number }) => (
  <Image
    source={artFor(plantId)}
    resizeMode="cover"
    // The plant's name is always rendered next to this, so announcing the
    // picture as well would just repeat it.
    accessibilityElementsHidden
    importantForAccessibility="no"
    style={{ width: size, height: size, borderRadius: size / 2 }}
  />
);

/* -------------------------------------------------------------- PlantCard ---- */

/**
 * A plant in the user's garden or the catalogue.
 *
 * CR-2 wants three names: the English common name, the vernacular name in the
 * reader's script, and the Latin botanical name. The Latin one is the string
 * that never translates, which is exactly why it is worth showing — it is the
 * only name that means the same thing to a Kolkata balcony grower and a nursery
 * catalogue.
 *
 * `vernacular` is skipped when it would just repeat `name` — showing "Gerbera"
 * twice reads as a rendering bug rather than as thoroughness.
 */
export const PlantCard = ({
  plantId,
  name,
  vernacular,
  botanical,
  meta,
  location,
  state,
  stateLabel,
  status,
  footer,
  onOpen,
}: {
  /** Drives the illustration. Omit only if the card is not about one plant. */
  plantId?: string;
  name: string;
  vernacular?: string;
  botanical?: string;
  meta?: string;
  location?: string;
  state?: HealthState;
  stateLabel?: string;
  /**
   * Addition to the design system's contract, not a substitute for `state`.
   *
   * The DS reserves the coloured badge for plant *health*, and the action line
   * (`meta`) is deliberately quiet text. This app has no health data but does
   * have a real per-plant care status from the engine, which is worth more than
   * a grey line — so it gets its own slot rather than being smuggled through
   * `state`, which would mean claiming a health reading we never took.
   */
  status?: React.ReactNode;
  /** Actions, pills, anything that belongs below the identity block. */
  footer?: React.ReactNode;
  onOpen?: () => void;
}) => {
  const { s } = useStyles();
  const showVernacular = !!vernacular && vernacular !== name;

  const body = (
    <>
      <View style={s.cardRow}>
        {!!plantId && (
          <View style={s.slot}>
            <PlantImage plantId={plantId} size={56} />
          </View>
        )}
        <View style={s.identity}>
          <View style={s.names}>
            <Text style={s.name}>{name}</Text>
            {showVernacular && <Text style={s.vernacular}>{vernacular}</Text>}
            {!!botanical && <Text style={s.botanical}>{botanical}</Text>}
            {!!location && <Text style={s.location}>{location}</Text>}
          </View>
          {/* The status chip rides in the identity row rather than below it —
              one line saved on every card, and it reads as a property of the
              plant instead of as a separate announcement. */}
          {status}
        </View>
        {!!onOpen && <Icon name="chevron" size={14} color={colour.textFaint} />}
      </View>

      {/* A health badge only renders when the app actually knows the state. It
          is never defaulted to "healthy" — claiming a plant is fine without
          having looked is the one thing this badge must not do. */}
      {!!state && !!stateLabel && <HealthBadge state={state} label={stateLabel} />}

      {!!meta && <Text style={s.meta}>{meta}</Text>}

      {footer}
    </>
  );

  if (!onOpen) return <View style={s.card}>{body}</View>;

  return (
    <PressScale onPress={onOpen} accessibilityRole="button" style={s.card}>
      {body}
    </PressScale>
  );
};

/* ------------------------------------------------------------------ ritu ---- */

/** Six ritus, not four Western seasons: the model Indian gardeners plan against.
 *  Drawn by `scenery/TerraceScene.tsx`. */
export type Ritu = 'vasant' | 'grishma' | 'varsha' | 'sharad' | 'hemant' | 'shishir';
