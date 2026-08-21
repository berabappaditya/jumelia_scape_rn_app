import React, { useMemo } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { colour, space, radius, typeFor, labelCase } from '../theme';
import { useLang } from '../i18n';
import { Icon } from './icon';

/**
 * The Guidance group.
 *
 * These exist because a product requirement would otherwise be unenforceable:
 *
 *   WhyCard         FR-3 — no unexplained instructions. Shows the reasoning
 *                   *and* the inputs that produced it.
 *   ConfidenceMeter FR-7 — a diagnosis is honest about confidence, and never
 *                   invents a percentage the engine did not produce.
 *   SourceCite      retained for internal tooling only. It is no longer used in
 *                   the app: the Sources UI was removed on 2026-08-18.
 *
 * Colour is never the only signal in any of them: each carries a text label, and
 * ConfidenceMeter additionally changes shape.
 *
 * 2026-08-18 — compacted. The Why affordance was a 48pt row holding a "+" and a
 * word; it is now an inline 13pt control with a rotating chevron, which is what
 * a disclosure looks like everywhere else in the app.
 */

function useStyles() {
  const { lang } = useLang();
  return useMemo(() => {
    const t = typeFor(lang);
    return {
      t,
      lang,
      s: StyleSheet.create({
        /* ---- SourceCite ---- */
        cite: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space.sm },
        citeTier: { paddingHorizontal: space.sm, paddingVertical: 1, borderRadius: radius.pill },
        citeTierText: { ...t.caption, fontWeight: '600', textTransform: labelCase(lang) },
        citeLabel: { ...t.caption, color: colour.textMuted, flexShrink: 1 },
        citeTappable: { minHeight: space.touchMin, justifyContent: 'center' },

        /* ---- ConfidenceMeter ---- */
        meter: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
        meterBars: { flexDirection: 'row', gap: 1.5, alignItems: 'flex-end' },
        meterBar: { width: 2.5, borderRadius: 1.5 },
        meterLabel: { ...t.caption },

        /* ---- WhyCard ---- */
        whyToggle: {
          flexDirection: 'row',
          alignItems: 'center',
          gap: space.xs,
          minHeight: 28,
          alignSelf: 'flex-start',
          paddingRight: space.sm,
        },
        whyToggleText: { ...t.label, color: colour.textMuted },
        whyBody: {
          gap: space.sm,
          paddingLeft: space.md,
          borderLeftWidth: 2,
          borderLeftColor: colour.primarySoft,
        },
        whyText: { ...t.small, color: colour.textMuted },
        factorRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
        factorLabel: { ...t.caption, color: colour.textFaint, flexShrink: 0 },
        factorValue: { ...t.caption, color: colour.text2, flex: 1, textAlign: 'right' },
      }),
    };
  }, [lang]);
}

/* ------------------------------------------------------------- SourceCite ---- */

export type SourceTier = 'A' | 'B' | 'C' | 'none';

/**
 * Retained for repo tooling and possible future internal views. Not rendered
 * anywhere in the shipping app — provenance lives in `research/`, not in front
 * of the reader.
 */
export const SourceCite = ({
  tier = 'none',
  label,
  citation,
  onOpen,
}: {
  tier?: SourceTier;
  /** Short, already-localised. */
  label?: string;
  citation?: string;
  onOpen?: () => void;
}) => {
  const { s } = useStyles();
  const { t: strings } = useLang();

  const tone = {
    A: { bg: colour.tierABg, fg: colour.tierA, text: strings.tierA },
    B: { bg: colour.tierBBg, fg: colour.tierB, text: strings.tierB },
    C: { bg: colour.tierNoneBg, fg: colour.tierNone, text: strings.tierC },
    none: { bg: colour.tierNoneBg, fg: colour.tierNone, text: strings.tierNone },
  }[tier];

  const content = (
    <View style={s.cite}>
      <View style={[s.citeTier, { backgroundColor: tone.bg }]}>
        <Text style={[s.citeTierText, { color: tone.fg }]}>{tone.text}</Text>
      </View>
      {!!(label ?? citation) && (
        <Text style={s.citeLabel} numberOfLines={onOpen ? 2 : undefined}>
          {label ?? citation}
        </Text>
      )}
    </View>
  );

  if (!onOpen) return content;
  return (
    <Pressable onPress={onOpen} accessibilityRole="button" style={s.citeTappable}>
      {content}
    </Pressable>
  );
};

/* -------------------------------------------------------- ConfidenceMeter ---- */

/** The care engine's confidence, mapped to the design system's three levels. */
export type ConfidenceLevel = 'high' | 'medium' | 'low';

export const ConfidenceMeter = ({ level = 'low', label }: { level?: ConfidenceLevel; label: string }) => {
  const { s } = useStyles();

  const tone = {
    high: { fg: colour.confHigh, filled: 3 },
    medium: { fg: colour.confMedium, filled: 2 },
    low: { fg: colour.confLow, filled: 1 },
  }[level];

  return (
    // The bars are decorative — the label carries the meaning, so the whole
    // thing reads as one string to a screen reader rather than three anonymous
    // bars.
    <View style={s.meter} accessibilityRole="text" accessibilityLabel={label}>
      <View style={s.meterBars} importantForAccessibility="no-hide-descendants">
        {[5, 7.5, 10].map((h, i) => (
          <View
            key={h}
            style={[
              s.meterBar,
              { height: h, backgroundColor: i < tone.filled ? tone.fg : colour.surface3 },
            ]}
          />
        ))}
      </View>
      <Text style={[s.meterLabel, { color: tone.fg }]}>{label}</Text>
    </View>
  );
};

/* ---------------------------------------------------------------- WhyCard ---- */

export type CareFactor = { label: string; value: string };

/**
 * "Why" is one tap away — visible enough to invite curiosity, quiet enough not
 * to clutter. We are teaching gardening, not issuing commands.
 *
 * The factor list is what makes care feel computed rather than generic: it names
 * the inputs that produced this specific advice.
 */
export const WhyCard = ({
  why,
  factors,
  source,
  open,
  onToggle,
  expandLabel,
}: {
  why: string;
  factors?: CareFactor[];
  source?: React.ReactNode;
  open: boolean;
  onToggle: () => void;
  /** Already-localised "Why?" affordance label. */
  expandLabel: string;
}) => {
  const { s } = useStyles();

  return (
    <View style={{ gap: space.sm }}>
      <Pressable
        onPress={onToggle}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        hitSlop={10}
        style={s.whyToggle}
      >
        <Icon
          name="chevron"
          size={11}
          color={colour.textFaint}
          style={{ transform: [{ rotate: open ? '90deg' : '0deg' }] }}
        />
        <Text style={s.whyToggleText}>{expandLabel}</Text>
      </Pressable>

      {open && (
        <View style={s.whyBody}>
          <Text style={s.whyText}>{why}</Text>

          {!!factors?.length && (
            <View style={{ gap: space.xs }}>
              {factors.map((f) => (
                <View key={f.label} style={s.factorRow}>
                  <Text style={s.factorLabel}>{f.label}</Text>
                  <Text style={s.factorValue}>{f.value}</Text>
                </View>
              ))}
            </View>
          )}

          {source}
        </View>
      )}
    </View>
  );
};
