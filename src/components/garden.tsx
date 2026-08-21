import React, { useMemo } from 'react';
import { View, Text, Image, StyleSheet, Pressable } from 'react-native';
import { colour, space, radius, shadow, motion, typeFor, labelCase } from '../theme';
import { useLang } from '../i18n';
import { artFor } from '../art';
import { Icon } from './icon';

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
          width: 52,
          height: 52,
          borderRadius: radius.md,
          backgroundColor: colour.surface2,
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
          flexShrink: 0,
        },
        names: { flex: 1, gap: 1 },
        name: { ...t.bodyStrong, color: colour.text },
        vernacular: { ...t.small, color: colour.text2 },
        botanical: { ...t.caption, color: colour.textFaint, fontStyle: 'italic' },
        meta: { ...t.small, color: colour.textMuted },
        location: { ...t.caption, color: colour.textFaint },

        /* ---- RituBanner ---- */
        ritu: {
          borderRadius: radius.card,
          paddingHorizontal: space.lg,
          paddingVertical: space.md,
          overflow: 'hidden',
        },
        rituRow: { flexDirection: 'row', alignItems: 'center', gap: space.md },
        rituText: { flex: 1, gap: 1 },
        rituName: { ...t.heading, color: colour.textInverse },
        rituMonths: { ...t.overline, color: colour.textOnDark2, textTransform: labelCase(lang) },
        rituNote: { ...t.small, color: colour.textOnDark2 },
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
    style={{ width: size, height: size, borderRadius: Math.max(radius.sm, size * 0.22) }}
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
            <PlantImage plantId={plantId} size={52} />
          </View>
        )}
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
    <Pressable onPress={onOpen} accessibilityRole="button">
      {({ pressed }) => (
        <View style={[s.card, pressed && { opacity: motion.pressOpacity }]}>{body}</View>
      )}
    </Pressable>
  );
};

/* ------------------------------------------------------------- RituBanner ---- */

export type Ritu = 'vasant' | 'grishma' | 'varsha' | 'sharad' | 'hemant' | 'shishir';

/**
 * The current Indian season. Six ritus, not four Western seasons — this is the
 * model Indian gardeners plan against.
 *
 * Presentational only: it renders the ritu it is given and computes nothing. The
 * month → ritu mapping that drives it is not sourced in this repo (see
 * src/care/ritu.ts), so this names the season and never implies a care action
 * timed to it.
 *
 * Rendered as the one saturated block on the screen, which is the design
 * system's emphasis device: at most one per screen.
 */
export const RituBanner = ({
  ritu,
  name,
  months,
  note,
  onPress,
}: {
  ritu: Ritu;
  /** Season name in the reader's language. */
  name: string;
  /** Month range, already localised. */
  months?: string;
  note?: string;
  onPress?: () => void;
}) => {
  const { s } = useStyles();

  const bg = {
    vasant: colour.rituVasant,
    grishma: colour.rituGrishma,
    varsha: colour.rituVarsha,
    sharad: colour.rituSharad,
    hemant: colour.rituHemant,
    shishir: colour.rituShishir,
  }[ritu];

  // Two of the six ritus are pale enough that cream text on them fails contrast.
  // Colour is chosen from the palette per season, so the ink has to follow it
  // rather than the other way round.
  const paleSeason = ritu === 'vasant';
  const ink = paleSeason ? colour.text : colour.textInverse;
  const inkSoft = paleSeason ? colour.text2 : colour.textOnDark2;

  const content = (
    <View style={[s.ritu, { backgroundColor: bg }]}>
      <View style={s.rituRow}>
        <View style={s.rituText}>
          {!!months && <Text style={[s.rituMonths, { color: inkSoft }]}>{months}</Text>}
          <Text style={[s.rituName, { color: ink }]}>{name}</Text>
          {!!note && <Text style={[s.rituNote, { color: inkSoft }]}>{note}</Text>}
        </View>
        <Icon name="season" size={22} color={ink} style={{ opacity: 0.5 }} />
      </View>
    </View>
  );

  if (!onPress) return content;
  return (
    <Pressable onPress={onPress} accessibilityRole="button">
      {content}
    </Pressable>
  );
};
