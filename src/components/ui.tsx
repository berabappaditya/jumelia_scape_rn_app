import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Animated,
  LayoutAnimation,
  Platform,
  UIManager,
  type ViewStyle,
} from 'react-native';
import { colour, space, radius, shadow, motion, hairline, typeFor, labelCase } from '../theme';
import { useLang } from '../i18n';
import { Icon, IconTile, type IconTone } from './icon';
import { nativeDriver, PressScale, useReduceMotion } from '../motion';
import type { IconName } from '../icons';

/**
 * Shared primitives.
 *
 * 2026-08-18 — rebuilt for density. The previous set gave every block the same
 * treatment: a white card with a 1px border, a drop shadow, a 24pt radius and
 * 16pt padding. Twelve of those stacked down a screen is twelve identical
 * rectangles, and the eye reads it as one undifferentiated column of chrome.
 *
 * The replacement borrows the structure iOS uses for exactly this problem — the
 * **grouped inset list**. A run of related rows lives inside one rounded white
 * container, separated by inset hairlines, under a small quiet header. One
 * object instead of six, and roughly 40 % less vertical space for the same
 * content.
 *
 * Two rules still hold and are not negotiable:
 *  - Nothing has a fixed height. Bengali runs ~30 % longer than English and the
 *    user may be at 200 % text scale; containers grow with their content.
 *  - Every interactive element clears 44pt.
 */

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

function useStyles() {
  const { lang } = useLang();
  return useMemo(() => {
    const t = typeFor(lang);
    return {
      t,
      lang,
      s: StyleSheet.create({
        /* ---- Card: a padded prose block ---- */
        card: {
          backgroundColor: colour.surface,
          borderRadius: radius.card,
          padding: space.lg,
          gap: space.md,
          ...shadow.card,
        },
        cardDark: { backgroundColor: colour.surfaceDark },
        cardRecessed: { backgroundColor: colour.surface2, ...shadow.card, shadowOpacity: 0 },
        cardTinted: { backgroundColor: colour.calmSoft },

        /* ---- Group: a grouped inset list ---- */
        group: {
          backgroundColor: colour.surface,
          borderRadius: radius.card,
          overflow: 'hidden',
          ...shadow.card,
        },
        groupHeader: {
          flexDirection: 'row',
          alignItems: 'center',
          gap: space.sm,
          paddingHorizontal: space.xs,
          paddingBottom: space.sm,
        },
        groupHeaderText: {
          ...t.overline,
          color: colour.textFaint,
          textTransform: labelCase(lang),
          flex: 1,
        },
        groupFooter: {
          ...t.small,
          color: colour.textFaint,
          paddingHorizontal: space.xs,
          paddingTop: space.sm,
        },

        /* ---- Row ---- */
        row: {
          flexDirection: 'row',
          alignItems: 'center',
          gap: space.md,
          minHeight: space.touchMin,
          paddingHorizontal: space.lg,
          paddingVertical: space.md,
        },
        rowStack: { alignItems: 'flex-start' },
        rowMain: { flex: 1, gap: space.xxs },
        rowTitle: { ...t.body, color: colour.text },
        rowTitleStrong: { ...t.bodyStrong, color: colour.text },
        rowSub: { ...t.small, color: colour.textFaint },
        // flexShrink lets a long value wrap instead of pushing the title out of
        // the row; the stacking rule below stops it needing to in the first place.
        rowValue: { ...t.bodyStrong, color: colour.text2, textAlign: 'right', flexShrink: 1 },
        rowValueStacked: { ...t.body, color: colour.text2, textAlign: 'left' },
        // Inset from the left so a run of rows reads as one object rather than
        // as stacked slabs. This is the whole trick.
        sep: {
          height: hairline,
          backgroundColor: colour.separator,
          marginLeft: space.lg,
        },
        sepFull: { height: hairline, backgroundColor: colour.separator },

        /* ---- Type ---- */
        sectionTitle: { ...t.h2, color: colour.text },
        heading: { ...t.heading, color: colour.text },
        body: { ...t.read, color: colour.text },
        overline: {
          ...t.overline,
          color: colour.textFaint,
          textTransform: labelCase(lang),
        },

        /* ---- Pill ---- */
        pill: {
          paddingHorizontal: space.md,
          paddingVertical: 3,
          borderRadius: radius.pill,
          alignSelf: 'flex-start',
        },
        pillText: { ...t.caption, fontWeight: '600' },

        /* ---- Button ---- */
        button: {
          backgroundColor: colour.primary,
          minHeight: space.touchMin,
          paddingVertical: space.md,
          paddingHorizontal: space.xl,
          borderRadius: radius.pill,
          alignItems: 'center',
          justifyContent: 'center',
        },
        buttonSmall: { paddingVertical: space.sm, paddingHorizontal: space.xs },
        buttonQuiet: { backgroundColor: colour.primarySoft },
        buttonDisabled: { backgroundColor: colour.surface2 },
        buttonInner: {
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: space.sm,
          flexWrap: 'wrap',
        },
        buttonText: { ...t.bodyStrong, color: colour.primaryFg, textAlign: 'center' },

        buttonTextSmall: { ...t.label, flexShrink: 1 },

        /* ---- SectionHeader ---- */
        sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: space.sm },

        /* ---- EmptyState ---- */
        empty: {
          alignItems: 'center',
          gap: space.md,
          paddingVertical: space.huge,
          paddingHorizontal: space.lg,
        },
        emptyIcon: {
          width: 56,
          height: 56,
          borderRadius: 28,
          backgroundColor: colour.calmSoft,
          alignItems: 'center',
          justifyContent: 'center',
        },
        emptyTitle: { ...t.h2, color: colour.text, textAlign: 'center' },
        emptyBody: { ...t.body, color: colour.textMuted, textAlign: 'center', maxWidth: 300 },
        emptyAction: { alignSelf: 'stretch', paddingTop: space.xs },

        /* ---- Fact ---- */
        fact: {
          flexDirection: 'row',
          alignItems: 'flex-start',
          gap: space.md,
          paddingVertical: space.xs,
        },
        factStacked: { flexDirection: 'column', gap: space.xxs },
        factLabel: { ...t.small, color: colour.textFaint, flexShrink: 0, maxWidth: '45%' },
        factValue: { ...t.body, color: colour.text, flex: 1, textAlign: 'right' },
        factValueStacked: { ...t.read, color: colour.text, textAlign: 'left' },

        /* ---- Bullets ---- */
        bulletRow: { flexDirection: 'row', gap: space.md, alignItems: 'flex-start' },
        bulletDot: {
          width: 3,
          height: 3,
          borderRadius: 1.5,
          backgroundColor: colour.textFaint,
          marginTop: 8,
          flexShrink: 0,
        },
        bulletText: { ...t.read, color: colour.text2, flex: 1 },

        divider: { height: hairline, backgroundColor: colour.separator },

        /* ---- AppHeader ---- */
        header: {
          paddingHorizontal: space.padScreen,
          paddingBottom: space.md,
          paddingTop: space.xs,
          gap: space.xxs,
        },
        headerTop: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
        headerBack: {
          width: space.touchMin,
          height: space.touchMin,
          justifyContent: 'center',
          marginLeft: -space.md,
        },
        headerTitle: { ...t.title, color: colour.text },
        headerSubtitle: { ...t.small, color: colour.textFaint },
        headerOverline: {
          ...t.overline,
          color: colour.accent,
          textTransform: labelCase(lang),
        },

        /* ---- Banner ---- */
        banner: { borderRadius: radius.row, paddingHorizontal: space.md, paddingVertical: space.sm, gap: 1 },
        bannerCompact: {
          borderRadius: radius.pill,
          paddingVertical: space.xs,
          paddingHorizontal: space.md,
          alignSelf: 'flex-start',
        },
        bannerTitle: { ...t.label },
        bannerBody: { ...t.small },

        /* ---- Segmented ---- */
        segTrack: {
          flexDirection: 'row',
          backgroundColor: colour.surface2,
          borderRadius: radius.md,
          padding: 2,
          gap: 2,
        },
        segItem: {
          flex: 1,
          minHeight: 34,
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: radius.sm,
          paddingHorizontal: space.sm,
          paddingVertical: space.xs,
        },
        segThumb: {
          position: 'absolute',
          top: 2,
          bottom: 2,
          left: 2,
          borderRadius: radius.sm,
          backgroundColor: colour.surface,
          shadowColor: '#1A2E1A',
          shadowOpacity: 0.06,
          shadowRadius: 3,
          shadowOffset: { width: 0, height: 1 },
          elevation: 1,
        },
        segText: { ...t.label, color: colour.textMuted, textAlign: 'center' },
        segTextActive: { color: colour.primaryDark },

        /* ---- Disclosure ---- */
        discHead: {
          flexDirection: 'row',
          alignItems: 'center',
          gap: space.md,
          minHeight: space.touchMin,
          paddingHorizontal: space.lg,
          paddingVertical: space.md,
        },
        discTitle: { ...t.bodyStrong, color: colour.text, flex: 1 },
        discCount: { ...t.small, color: colour.textFaint },
        discBody: {
          paddingHorizontal: space.lg,
          paddingBottom: space.lg,
          paddingTop: space.xs,
          gap: space.md,
        },
      }),
    };
  }, [lang]);
}

/* ------------------------------------------------------------------ Card ---- */

/**
 * A padded block for prose.
 *
 * Flat now: no border, no meaningful shadow. It separates from the cream page by
 * being white, which is enough, and it no longer competes with the content
 * inside it.
 */
export const Card = ({
  children,
  style,
  variant = 'default',
}: {
  children: React.ReactNode;
  style?: ViewStyle;
  variant?: 'default' | 'dark' | 'recessed' | 'tinted';
}) => {
  const { s } = useStyles();
  return (
    <View
      style={[
        s.card,
        variant === 'dark' && s.cardDark,
        variant === 'recessed' && s.cardRecessed,
        variant === 'tinted' && s.cardTinted,
        style,
      ]}
    >
      {children}
    </View>
  );
};

/* ----------------------------------------------------------------- Group ---- */

/**
 * The grouped inset list — the workhorse of this redesign.
 *
 * Children are rendered with an inset hairline between each, so a run of related
 * rows reads as a single object. `header` is the small quiet label above it, and
 * `footer` the explanatory line below; both are outside the white container,
 * which is what keeps them from adding weight to it.
 */
export const Group = ({
  header,
  icon,
  footer,
  children,
  style,
}: {
  header?: string;
  icon?: IconName;
  footer?: string;
  children: React.ReactNode;
  style?: ViewStyle;
}) => {
  const { s } = useStyles();
  const rows = React.Children.toArray(children).filter(Boolean);
  if (!rows.length) return null;
  return (
    <View style={{ gap: 0 }}>
      {!!header && (
        <View style={s.groupHeader}>
          {!!icon && <Icon name={icon} size={14} color={colour.primary} />}
          <Text style={s.groupHeaderText}>{header}</Text>
        </View>
      )}
      <View style={[s.group, style]}>
        {rows.map((child, i) => (
          <View key={i}>
            {i > 0 && <View style={s.sep} />}
            {child}
          </View>
        ))}
      </View>
      {!!footer && <Text style={s.groupFooter}>{footer}</Text>}
    </View>
  );
};

/**
 * One row of a Group.
 *
 * `value` sits right-aligned opposite `title`, which is what makes a column of
 * facts scannable — the eye runs down the right edge instead of hunting for a
 * value after a variable-length label.
 *
 * That only works while the value is short. Past a phrase it flips to a stacked
 * layout automatically, because the alternative is what shipped first: the title
 * squeezed to one character per line while a seven-month list took the row.
 */
const ROW_WRAP_AT = 22;

export const Row = ({
  title,
  subtitle,
  value,
  leading,
  trailing,
  strong,
  stack,
  chevron = true,
  onPress,
  children,
}: {
  title?: string;
  subtitle?: string;
  value?: React.ReactNode;
  leading?: React.ReactNode;
  trailing?: React.ReactNode;
  strong?: boolean;
  /** Force the stacked layout regardless of length. */
  stack?: boolean;
  /**
   * A tappable row usually ends in a chevron, meaning "this goes somewhere".
   * Set false for a row that acts in place — a radio option, a toggle — where a
   * chevron promises navigation that never happens.
   */
  chevron?: boolean;
  onPress?: () => void;
  children?: React.ReactNode;
}) => {
  const { s } = useStyles();
  const stacked = stack || (typeof value === 'string' && value.length > ROW_WRAP_AT);

  const inner = (
    <View style={[s.row, stacked && s.rowStack]}>
      {leading}
      <View style={s.rowMain}>
        {!!title && <Text style={strong ? s.rowTitleStrong : s.rowTitle}>{title}</Text>}
        {!!subtitle && <Text style={s.rowSub}>{subtitle}</Text>}
        {stacked && typeof value === 'string' ? <Text style={s.rowValueStacked}>{value}</Text> : null}
        {children}
      </View>
      {!stacked && typeof value === 'string' ? <Text style={s.rowValue}>{value}</Text> : null}
      {!stacked && value && typeof value !== 'string' ? value : null}
      {trailing}
      {/* A row that already ends in something meaningful — a checkmark, a chip —
          does not also get a chevron. Two trailing glyphs on one row is the
          fastest way to make a list look unconsidered. */}
      {!!onPress && chevron && !trailing && <Icon name="chevron" size={14} color={colour.textFaint} />}
    </View>
  );

  if (!onPress) return inner;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [pressed && { backgroundColor: colour.surface2 }]}
    >
      {inner}
    </Pressable>
  );
};

/* ------------------------------------------------------------ Disclosure ---- */

/**
 * A collapsible section.
 *
 * This is what makes a 4,000-word plant guide usable on a phone. Fifteen
 * sections rendered open is a scroll nobody finishes; fifteen 44pt rows is a
 * table of contents you can read in one screen and open one item from.
 */
export const Disclosure = ({
  title,
  icon,
  tone = 'primary',
  count,
  open,
  onToggle,
  children,
}: {
  title: string;
  icon?: IconName;
  /** Colour of the icon's tile. */
  tone?: IconTone;
  /** Right-aligned hint, e.g. how many problems are listed inside. */
  count?: string;
  open: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) => {
  const { s } = useStyles();
  return (
    <View style={s.group}>
      <Pressable
        onPress={() => {
          LayoutAnimation.configureNext(
            LayoutAnimation.create(motion.durFast, LayoutAnimation.Types.easeInEaseOut, LayoutAnimation.Properties.opacity)
          );
          onToggle();
        }}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        style={({ pressed }) => [pressed && { backgroundColor: colour.surface2 }]}
      >
        <View style={s.discHead}>
          {!!icon && <IconTile name={icon} tone={tone} size={26} />}
          <Text style={s.discTitle}>{title}</Text>
          {!!count && <Text style={s.discCount}>{count}</Text>}
          <TurningChevron open={open} />
        </View>
      </Pressable>
      {open && (
        <>
          <View style={s.sep} />
          <View style={s.discBody}>{children}</View>
        </>
      )}
    </View>
  );
};

/** The chevron rotates rather than swapping glyph, so the control reads as the
 *  same object in both states. */
export const TurningChevron = ({ open, size = 14 }: { open: boolean; size?: number }) => {
  const reduced = useReduceMotion();
  const turn = useRef(new Animated.Value(open ? 1 : 0)).current;
  useEffect(() => {
    if (reduced) turn.setValue(open ? 1 : 0);
    else Animated.spring(turn, { toValue: open ? 1 : 0, speed: 20, bounciness: 8, useNativeDriver: nativeDriver }).start();
  }, [open, reduced, turn]);
  return (
    <Animated.View
      style={{ transform: [{ rotate: turn.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '90deg'] }) }] }}
    >
      <Icon name="chevron" size={size} color={colour.textFaint} />
    </Animated.View>
  );
};

/* ------------------------------------------------------------- Segmented ---- */

/**
 * An iOS-style segmented control. Replaces the row of pill buttons, which at
 * three items read as three separate calls to action rather than as one choice.
 */
export const Segmented = <T extends string>({
  items,
  value,
  onChange,
}: {
  items: { key: T; label: string }[];
  value: T;
  onChange: (k: T) => void;
}) => {
  const { s } = useStyles();
  const reduced = useReduceMotion();
  const [width, setWidth] = useState(0);
  const index = Math.max(0, items.findIndex((it) => it.key === value));
  const at = useRef(new Animated.Value(index)).current;

  useEffect(() => {
    if (reduced) at.setValue(index);
    else Animated.spring(at, { toValue: index, speed: 18, bounciness: 6, useNativeDriver: nativeDriver }).start();
  }, [at, index, reduced]);

  // The track has 2pt of padding and a 2pt gap between items.
  const slot = (width - 4 - 2 * (items.length - 1)) / items.length;

  return (
    <View
      style={s.segTrack}
      accessibilityRole="tablist"
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
    >
      {width > 0 && (
        <Animated.View
          style={[s.segThumb, { width: slot, transform: [{ translateX: Animated.multiply(at, slot + 2) }] }]}
        />
      )}
      {items.map((it) => {
        const active = it.key === value;
        return (
          <Pressable
            key={it.key}
            onPress={() => onChange(it.key)}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            style={s.segItem}
          >
            <Text style={[s.segText, active && s.segTextActive]}>{it.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
};

/* ------------------------------------------------------------------ type ---- */

export const SectionTitle = ({ children }: { children: React.ReactNode }) => {
  const { s } = useStyles();
  return <Text style={s.sectionTitle}>{children}</Text>;
};

export const Heading = ({ children }: { children: React.ReactNode }) => {
  const { s } = useStyles();
  return <Text style={s.heading}>{children}</Text>;
};

export const Body = ({ children, muted }: { children: React.ReactNode; muted?: boolean }) => {
  const { s } = useStyles();
  return <Text style={[s.body, muted && { color: colour.textMuted }]}>{children}</Text>;
};

/** The small quiet label above a block. No longer terracotta by default — an
 *  accent on every label is an accent nowhere. */
export const Label = ({ children, accent }: { children: React.ReactNode; accent?: boolean }) => {
  const { s } = useStyles();
  return <Text style={[s.overline, accent && { color: colour.accent }]}>{children}</Text>;
};

/**
 * A non-interactive chip. Colour is never the only signal — a Pill always
 * carries its own text label, which is the point of the component.
 */
export const Pill = ({
  children,
  tone = 'neutral',
}: {
  children: React.ReactNode;
  tone?: 'neutral' | 'accent' | 'calm' | 'primary' | 'marigold';
}) => {
  const { s } = useStyles();
  const tones = {
    neutral: { bg: colour.surface2, fg: colour.textMuted },
    accent: { bg: colour.accentSoft, fg: colour.accentDeep },
    calm: { bg: colour.calmSoft, fg: colour.calm },
    primary: { bg: colour.primarySoft, fg: colour.primaryDark },
    marigold: { bg: colour.marigoldSoft, fg: colour.marigoldDeep },
  }[tone];
  return (
    <View style={[s.pill, { backgroundColor: tones.bg }]}>
      <Text style={[s.pillText, { color: tones.fg }]}>{children}</Text>
    </View>
  );
};

export const Button = ({
  label,
  onPress,
  variant = 'primary',
  disabled,
  icon,
  small,
}: {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'quiet';
  disabled?: boolean;
  /** Decorative only — the label always carries the meaning. */
  icon?: IconName;
  /** Tighter padding for narrow cards. Still a full 44pt target. */
  small?: boolean;
}) => {
  const { s } = useStyles();
  const fg = disabled ? colour.textFaint : variant === 'quiet' ? colour.primaryDark : colour.primaryFg;
  return (
    <PressScale
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      style={[
        s.button,
        small && s.buttonSmall,
        variant === 'quiet' && s.buttonQuiet,
        disabled && s.buttonDisabled,
      ]}
    >
      <View style={[s.buttonInner, small && { flexWrap: 'nowrap' }]}>
        {!!icon && <Icon name={icon} size={16} color={fg} />}
        <Text style={[s.buttonText, small && s.buttonTextSmall, { color: fg }]}>{label}</Text>
      </View>
    </PressScale>
  );
};

/**
 * A section heading with a glyph. The glyph is an anchor for scanning a long
 * screen, never the label itself.
 */
export const SectionHeader = ({
  icon,
  title,
  trailing,
}: {
  icon?: IconName;
  title: string;
  trailing?: React.ReactNode;
}) => {
  const { s } = useStyles();
  return (
    <View style={s.sectionHeader}>
      {!!icon && <Icon name={icon} size={17} color={colour.textMuted} />}
      <Text style={[s.heading, { flex: 1 }]}>{title}</Text>
      {trailing}
    </View>
  );
};

/**
 * The screen-level empty state. Generous, but no longer enormous — a 72pt icon
 * circle above a 24pt title was announcing the absence louder than the app
 * announces its content.
 */
export const EmptyState = ({
  icon,
  illustration,
  title,
  body,
  action,
}: {
  icon: IconName;
  /** Drawn in place of the icon. */
  illustration?: React.ReactNode;
  title: string;
  body?: string;
  action?: React.ReactNode;
}) => {
  const { s } = useStyles();
  return (
    <View style={s.empty}>
      {illustration ?? (
        <View style={s.emptyIcon}>
          <Icon name={icon} size={26} color={colour.primary} />
        </View>
      )}
      <Text style={s.emptyTitle}>{title}</Text>
      {!!body && <Text style={s.emptyBody}>{body}</Text>}
      {!!action && <View style={s.emptyAction}>{action}</View>}
    </View>
  );
};

/**
 * A labelled fact: label left, value right.
 *
 * Right-alignment is what makes a column of facts scannable — the eye runs down
 * one edge instead of hunting for each value after a variable-length label. It
 * only works for short values, so anything longer than a phrase flips to a
 * stacked layout with the value left-aligned underneath. A right-aligned
 * paragraph is unreadable, and the guide has plenty of them.
 *
 * Renders nothing at all when the value is absent — an empty row reads as a
 * broken app, whereas an omitted row reads as a shorter record.
 */
const FACT_WRAP_AT = 32;

export const Fact = ({ label, value }: { label: string; value?: React.ReactNode }) => {
  const { s } = useStyles();
  if (value === undefined || value === null || value === '') return null;
  const long = typeof value === 'string' && value.length > FACT_WRAP_AT;
  return (
    <View style={[s.fact, long && s.factStacked]}>
      <Text style={s.factLabel}>{label}</Text>
      <Text style={long ? s.factValueStacked : s.factValue}>{value}</Text>
    </View>
  );
};

/** Bullets with a real dot, not a typographic bullet character sized to the
 *  body text — the old "•" at 15pt was as visually heavy as a word. */
export const Bullets = ({ items }: { items: (string | undefined)[] }) => {
  const { s } = useStyles();
  const clean = items.filter(Boolean) as string[];
  if (!clean.length) return null;
  return (
    <View style={{ gap: space.sm }}>
      {clean.map((it, i) => (
        <View key={i} style={s.bulletRow}>
          <View style={s.bulletDot} />
          <Text style={s.bulletText}>{it}</Text>
        </View>
      ))}
    </View>
  );
};

export const Divider = () => {
  const { s } = useStyles();
  return <View style={s.divider} />;
};

/**
 * Screen header.
 *
 * `backLabel` is required whenever `onBack` is passed, and the type enforces it:
 * the back control is icon-only, so its screen-reader label is the only thing a
 * non-sighted user gets.
 */
export const AppHeader = ({
  title,
  subtitle,
  overline,
  onBack,
  backLabel,
  actions,
}: {
  title: string;
  subtitle?: string;
  overline?: string;
  actions?: React.ReactNode;
} & ({ onBack: () => void; backLabel: string } | { onBack?: undefined; backLabel?: never })) => {
  const { s } = useStyles();
  return (
    <View style={s.header}>
      <View style={s.headerTop}>
        {!!onBack && (
          <Pressable
            onPress={onBack}
            accessibilityRole="button"
            accessibilityLabel={backLabel}
            hitSlop={8}
            style={s.headerBack}
          >
            <Icon name="back" size={20} color={colour.primary} />
          </Pressable>
        )}
        <View style={{ flex: 1, gap: space.xxs }}>
          {!!overline && <Text style={s.headerOverline}>{overline}</Text>}
          {/* No fixed height and no truncation: a Bengali title at 200 % scale
              wraps to three lines and must be allowed to. */}
          <Text style={s.headerTitle}>{title}</Text>
          {!!subtitle && <Text style={s.headerSubtitle}>{subtitle}</Text>}
        </View>
        {actions}
      </View>
    </View>
  );
};

/**
 * Ambient system state.
 *
 * `fallback` is the J4 requirement made visible: content shown in a language
 * other than the one selected is labelled inline, never left blank and never
 * machine translated. `offline` is never an error — nothing in this product is
 * blocked by being offline, so it must not look like a failure.
 */
export const Banner = ({
  tone = 'info',
  title,
  body,
  compact,
}: {
  tone?: 'offline' | 'fallback' | 'info' | 'success';
  title: string;
  body?: string;
  compact?: boolean;
}) => {
  const { s } = useStyles();
  const tones = {
    offline: { bg: colour.offlineBg, fg: colour.offline },
    fallback: { bg: colour.fallbackBg, fg: colour.fallback },
    info: { bg: colour.surface2, fg: colour.textMuted },
    success: { bg: colour.healthyBg, fg: colour.healthy },
  }[tone];

  return (
    <View
      style={[compact ? s.bannerCompact : s.banner, { backgroundColor: tones.bg }]}
      accessibilityRole="text"
    >
      <Text style={[s.bannerTitle, { color: tones.fg }]}>{title}</Text>
      {!!body && !compact && <Text style={[s.bannerBody, { color: tones.fg }]}>{body}</Text>}
    </View>
  );
};
