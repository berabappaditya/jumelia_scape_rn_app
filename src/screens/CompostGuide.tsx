import React, { useRef, useState } from 'react';
import { Animated, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { colour, radius, space, typeFor } from '../theme';
import { useLang } from '../i18n';
import type { CompostGuide as Guide, Ingredient } from '../content/compost';
import { AppHeader, Banner, Body, Button, Card, Disclosure, Group, Heading, Row, Segmented } from '../components/ui';
import { Icon } from '../components/icon';
import { ItemArt } from '../components/compost/items';
import { Scene } from '../components/compost/Scene';
import { useAmount, useReadyTime } from '../components/compost/amount';
import { useEnter, useReducedMotion } from '../components/compost/motion';

/**
 * One compost recipe, told in pictures.
 *
 * In the order the reader needs it: is this for me, what do I need, what do I do,
 * is it ready, how do I use it, what went wrong. The steps show one at a time,
 * because a person with their hands in cow dung is doing one thing at a time.
 */
export default function CompostGuide({ guide, onBack }: { guide: Guide; onBack: () => void }) {
  const { t, L, lang, isFallback } = useLang();
  const type = typeFor(lang);
  const c = t.compost;
  const amount = useAmount();
  const time = useReadyTime(guide);
  const [batch, setBatch] = useState(0);
  const [problem, setProblem] = useState<number | null>(null);
  const { scale } = guide.batches[batch];

  return (
    <View style={s.screen}>
      <AppHeader title={guide.name[lang] || guide.name.en} subtitle={L(guide.tagline)} onBack={onBack} backLabel={t.back} />
      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
        {isFallback(guide.intro) && <Banner tone="fallback" title={t.fallbackNote} />}

        <View style={s.panel}>
          <Scene spec={guide.cover} accent={guide.accent} tint={guide.tint} />
          <View style={s.panelBody}>
            <Body>{L(guide.intro)}</Body>
            <View style={s.facts}>
              {[
                { label: c.ready, value: time },
                { label: c.effort, value: c.effortLevel[guide.effort] },
                { label: c.smell, value: c.smellLevel[guide.smell] },
              ].map((f) => (
                <View key={f.label} style={[s.fact, { backgroundColor: guide.tint }]}>
                  <Text style={{ ...type.caption, color: colour.textMuted }}>{f.label}</Text>
                  <Text style={{ ...type.label, color: colour.text }}>{f.value}</Text>
                </View>
              ))}
            </View>
            {!!guide.nameNote && (
              <Text style={{ ...type.small, color: colour.textMuted }}>{L(guide.nameNote)}</Text>
            )}
          </View>
        </View>

        {/* Before the recipe, not after it: these decide whether to start. */}
        <Card style={{ backgroundColor: colour.accentSoft }}>
          <View style={s.line}>
            <Icon name="problems" size={18} color={colour.accentDeep} />
            <Text style={{ ...type.heading, color: colour.accentDeep, flex: 1 }}>{c.careful}</Text>
          </View>
          {guide.careful.map((line, i) => (
            <Text key={i} style={{ ...type.body, color: colour.text }}>{L(line)}</Text>
          ))}
        </Card>

        <View style={s.section}>
          <Heading>{c.batch}</Heading>
          <Segmented
            items={guide.batches.map((b, i) => ({ key: String(i), label: amount(b.makes.qty, b.makes.unit) }))}
            value={String(batch)}
            onChange={(key) => setBatch(Number(key))}
          />
        </View>

        <View style={s.section}>
          <Heading>{c.needs}</Heading>
          <View style={s.grid}>
            {guide.ingredients.map((ing) => (
              <View key={ing.id} style={s.gridItem}>
                <View style={[s.itemArt, { backgroundColor: guide.tint }]}>
                  <ItemArt name={ing.item} size={52} />
                </View>
                <Text style={{ ...type.bodyStrong, color: colour.text, textAlign: 'center' }}>
                  {amount(ing.qty * scale, ing.unit)}
                </Text>
                <Text style={{ ...type.small, color: colour.textMuted, textAlign: 'center' }}>{L(ing.name)}</Text>
              </View>
            ))}
          </View>
          {guide.ingredients.some((i) => i.swap) && (
            <Group header={c.orElse}>
              {guide.ingredients.filter((i) => i.swap).map((i) => (
                <Row key={i.id} leading={<ItemArt name={i.item} size={30} />} title={L(i.swap)} />
              ))}
            </Group>
          )}
        </View>

        <Steps guide={guide} scale={scale} />

        <View style={s.section}>
          <Heading>{c.isReady}</Heading>
          <Group>
            {guide.ready.map((line, i) => (
              <Row key={i} leading={<View style={s.tick}><Icon name="check" size={16} color={colour.calm} /></View>} title={L(line)} />
            ))}
          </Group>
        </View>

        <View style={s.section}>
          <Heading>{c.use}</Heading>
          <View style={s.panel}>
            <Scene spec={guide.use.scene} accent={guide.accent} tint={guide.tint} />
            <View style={s.panelBody}>
              <Ratio guide={guide} />
              {guide.use.how.map((line, i) => <Body key={i}>{L(line)}</Body>)}
            </View>
          </View>
          <Group>
            <Row title={c.often} value={L(guide.use.often)} stack strong />
            <Row title={c.keeps} value={L(guide.use.keeps)} stack strong />
          </Group>
        </View>

        {!!guide.keepOut && (
          <View style={s.section}>
            <Heading>{c.keepOut}</Heading>
            <View style={s.grid}>
              {guide.keepOut.map((k, i) => (
                <View key={i} style={s.gridItem}>
                  <View style={[s.itemArt, { backgroundColor: colour.accentSoft }]}>
                    <ItemArt name={k.item} size={48} />
                    <View style={s.no}><Icon name="close" size={14} color="#fff" /></View>
                  </View>
                  <Text style={{ ...type.small, color: colour.text2, textAlign: 'center' }}>{L(k.name)}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        <View style={s.section}>
          <Heading>{c.problems}</Heading>
          {guide.problems.map((p, i) => (
            <Disclosure
              key={i}
              title={L(p.sign) ?? ''}
              open={problem === i}
              onToggle={() => setProblem(problem === i ? null : i)}
            >
              <Body>{L(p.fix)}</Body>
            </Disclosure>
          ))}
        </View>

        <Group>
          <Row leading={<Icon name="light" color={colour.accent} size={22} />} title={c.summer} value={L(guide.season.summer)} stack strong />
          <Row leading={<Icon name="weatherRain" color={colour.sage} size={22} />} title={c.monsoon} value={L(guide.season.monsoon)} stack strong />
        </Group>
      </ScrollView>
    </View>
  );
}

/* ---------------------------------------------------------------- steps ---- */

function Steps({ guide, scale }: { guide: Guide; scale: number }) {
  const { t, L, lang } = useLang();
  const type = typeFor(lang);
  const c = t.compost;
  const amount = useAmount();
  const reduced = useReducedMotion();
  const [i, setI] = useState(0);
  const enter = useEnter(i, !reduced);
  const from = useRef(1);

  const go = (n: number) => {
    from.current = n >= i ? 1 : -1;
    setI(n);
  };

  const step = guide.steps[i];
  const last = i === guide.steps.length - 1;
  const uses = (step.uses ?? [])
    .map((id) => guide.ingredients.find((x) => x.id === id))
    .filter((x): x is Ingredient => !!x);

  return (
    <View style={s.section}>
      <Heading>{c.steps}</Heading>
      <View style={s.panel}>
        <Animated.View
          style={{
            opacity: enter,
            transform: [{ translateX: enter.interpolate({ inputRange: [0, 1], outputRange: [36 * from.current, 0] }) }],
          }}
        >
          <Scene key={i} spec={step.scene} accent={guide.accent} tint={guide.tint} />
          <View style={[s.panelBody, { paddingBottom: space.xs }]} accessibilityLiveRegion="polite">
            <View style={s.stepMeta}>
              <Text style={{ ...type.label, color: colour.textMuted }}>{c.stepOf(i + 1, guide.steps.length)}</Text>
              <View style={[s.day, { backgroundColor: guide.tint }]}>
                <Text style={{ ...type.label, color: colour.text }}>
                  {step.days.to ? c.dayRange(step.days.from, step.days.to) : c.day(step.days.from)}
                </Text>
              </View>
            </View>
            <Text style={{ ...type.h2, color: colour.text }}>{L(step.title)}</Text>
            <Body>{L(step.body)}</Body>
            {uses.length > 0 && (
              <View style={s.uses}>
                {uses.map((ing) => (
                  <View key={ing.id} style={s.use}>
                    <ItemArt name={ing.item} size={24} />
                    <View style={{ flexShrink: 1 }}>
                      <Text style={{ ...type.label, color: colour.text }}>{amount(ing.qty * scale, ing.unit)}</Text>
                      <Text style={{ ...type.caption, color: colour.textMuted }}>{L(ing.name)}</Text>
                    </View>
                  </View>
                ))}
              </View>
            )}
            {!!step.why && (
              <View style={[s.why, { borderLeftColor: guide.accent }]}>
                <Text style={{ ...type.label, color: colour.text }}>{c.why}</Text>
                <Text style={{ ...type.small, color: colour.textMuted }}>{L(step.why)}</Text>
              </View>
            )}
          </View>
        </Animated.View>

        <View style={s.track}>
          {guide.steps.map((st, n) => (
            <Pressable
              key={n}
              onPress={() => go(n)}
              accessibilityRole="button"
              accessibilityLabel={`${c.stepOf(n + 1, guide.steps.length)}. ${L(st.title)}`}
              accessibilityState={{ selected: n === i }}
              style={s.trackItem}
            >
              <View style={[s.trackBar, { backgroundColor: n <= i ? guide.accent : colour.surface3 }]} />
            </Pressable>
          ))}
        </View>
        <View style={s.nav}>
          <Pressable
            onPress={() => go(i - 1)}
            disabled={i === 0}
            accessibilityRole="button"
            accessibilityLabel={c.previous}
            accessibilityState={{ disabled: i === 0 }}
            style={[s.prev, i === 0 && { opacity: 0.35 }]}
          >
            <Icon name="back" size={22} color={colour.primary} />
          </Pressable>
          <View style={{ flex: 1 }}>
            <Button label={last ? c.seeReady : c.next} onPress={() => go(last ? 0 : i + 1)} variant={last ? 'quiet' : 'primary'} />
          </View>
        </View>
      </View>
    </View>
  );
}

/* ---------------------------------------------------------------- ratio ---- */

/** The one number that burns a plant when it is wrong, so it is drawn. */
function Ratio({ guide }: { guide: Guide }) {
  const { t, lang } = useLang();
  const type = typeFor(lang);
  const amount = useAmount();
  const { dilute, mix } = guide.use;

  if (dilute) {
    const parts = [
      { item: 'feed' as const, qty: dilute.feedMl, label: t.compost.feed },
      { item: 'water' as const, qty: dilute.waterMl, label: t.compost.water },
    ];
    return (
      <View style={[s.ratio, { backgroundColor: guide.tint }]}>
        {parts.map((p, i) => (
          <React.Fragment key={p.label}>
            {i > 0 && <Icon name="plus" size={20} color={colour.textMuted} />}
            <View style={s.ratioPart}>
              <ItemArt name={p.item} size={i === 0 ? 34 : 50} />
              <Text style={{ ...type.h2, color: colour.text }}>{amount(p.qty, 'ml')}</Text>
              <Text style={{ ...type.small, color: colour.textMuted }}>{p.label}</Text>
            </View>
          </React.Fragment>
        ))}
      </View>
    );
  }
  if (!mix) return null;
  return (
    <View style={[s.ratioCol, { backgroundColor: guide.tint }]}>
      <View style={s.blocks}>
        {Array.from({ length: mix.compost + mix.rest }, (_, i) => (
          <View key={i} style={[s.block, { backgroundColor: i < mix.compost ? '#46301F' : '#C9A77E' }]}>
            {i < mix.compost && <ItemArt name="compost" size={30} />}
          </View>
        ))}
      </View>
      <Text style={{ ...type.bodyStrong, color: colour.text, textAlign: 'center' }}>
        {t.compost.compostParts(mix.compost)} + {t.compost.mixParts(mix.rest)}
      </Text>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colour.bg },
  scroll: { paddingHorizontal: space.padScreen, paddingBottom: space.huge, gap: space.xl },
  section: { gap: space.md },
  panel: { backgroundColor: colour.surface, borderRadius: radius.card, overflow: 'hidden' },
  panelBody: { padding: space.lg, gap: space.md },
  line: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  facts: { flexDirection: 'row', gap: space.sm },
  fact: { flex: 1, borderRadius: radius.md, padding: space.md, gap: space.xxs },
  grid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: space.lg },
  gridItem: { width: '33.33%', alignItems: 'center', gap: space.xxs, paddingHorizontal: space.xs },
  itemArt: { width: 76, height: 76, borderRadius: 38, alignItems: 'center', justifyContent: 'center', marginBottom: space.xs },
  no: {
    position: 'absolute', right: 0, top: 0, width: 24, height: 24, borderRadius: 12,
    backgroundColor: colour.accentDeep, alignItems: 'center', justifyContent: 'center',
  },
  tick: { width: 28, height: 28, borderRadius: 14, backgroundColor: colour.calmSoft, alignItems: 'center', justifyContent: 'center' },
  stepMeta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.md },
  day: { borderRadius: radius.pill, paddingHorizontal: space.md, paddingVertical: space.xs },
  uses: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  use: {
    flexDirection: 'row', alignItems: 'center', gap: space.sm, maxWidth: '100%',
    backgroundColor: colour.surface2, borderRadius: radius.md, paddingHorizontal: space.md, paddingVertical: space.sm,
  },
  why: { borderLeftWidth: 3, paddingLeft: space.md, gap: space.xxs },
  track: { flexDirection: 'row', gap: space.xs, paddingHorizontal: space.lg },
  trackItem: { flex: 1, minHeight: space.touchMin, justifyContent: 'center' },
  trackBar: { height: 6, borderRadius: 3 },
  nav: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingHorizontal: space.lg, paddingBottom: space.lg },
  prev: {
    width: space.touchMin, height: space.touchMin, borderRadius: radius.button,
    backgroundColor: colour.surface2, alignItems: 'center', justifyContent: 'center',
  },
  ratio: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-evenly', borderRadius: radius.md, padding: space.lg },
  ratioPart: { alignItems: 'center', gap: space.xxs },
  ratioCol: { borderRadius: radius.md, padding: space.lg, gap: space.md },
  blocks: { flexDirection: 'row', gap: space.sm, justifyContent: 'center' },
  block: { width: 46, height: 46, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center' },
});
