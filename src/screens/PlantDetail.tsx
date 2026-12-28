import React, { useMemo, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable, LayoutAnimation } from 'react-native';
import { colour, space, radius, motion, typeFor, labelCase } from '../theme';
import type { Lang } from '../i18n';
import { useLang, type LocalizedText } from '../i18n';
import { num } from '../i18n/num';
import { evaluate, type Confidence, type DimensionResult } from '../care/engine';
import { useCareText } from '../care/present';
import { primaryName, secondaryName, shared, splitProblems, type Plant } from '../content';
import {
  Card,
  Group,
  Row,
  Disclosure,
  Segmented,
  Heading,
  Body,
  Label,
  Pill,
  Fact,
  Bullets,
  Divider,
  Banner,
  TurningChevron,
} from '../components/ui';
import { Icon, IconTile, DIMENSION_ICON, DIMENSION_TONE, type IconTone } from '../components/icon';
import { Enter } from '../motion';
import { CareArt, PruneArt } from '../scenery/care';
import { PlantStage } from '../scenery/PlantStage';
import { ConfidenceMeter, WhyCard, type ConfidenceLevel } from '../components/guidance';
import { PictureGuide } from '../components/PictureGuide';
import { visualGuideFor } from '../content/visual';
import type { IconName } from '../icons';

/**
 * Plant Detail — Now / Season / Guide.
 *
 * Now and Season are dated: what to do today, what changes this month. Guide is
 * undated reference — read once before planting, returned to when something goes
 * wrong (docs/00-product/08-care-cadence-model.md).
 *
 * 2026-08-18, second pass — density. The guide had the right *content* and the
 * wrong *shape*: fifteen sections rendered open is a scroll nobody finishes. It
 * is now a table of contents you can take in at a glance, with one section open
 * at a time, and the Now tab is a grouped list rather than five stacked cards.
 * Same information, roughly 40 % of the height.
 */

type Tab = 'now' | 'season' | 'guide';

const listify = (v: LocalizedText | LocalizedText[] | undefined): LocalizedText[] =>
  v === undefined ? [] : Array.isArray(v) ? v : [v];

const ease = () =>
  LayoutAnimation.configureNext(
    LayoutAnimation.create(motion.durFast, LayoutAnimation.Types.easeInEaseOut, LayoutAnimation.Properties.opacity)
  );

/**
 * The care engine's confidence, mapped to the design system's three levels.
 *
 * `personalised` is unreachable today — no zone multiplier or container curve has
 * a sourced number yet, so the engine never returns it. The mapping is written
 * out in full anyway so that the day one lands, the UI already tells the truth.
 */
const CONFIDENCE_LEVEL: Record<Confidence, ConfidenceLevel> = {
  personalised: 'high',
  partial: 'medium',
  baseline: 'low',
};

export default function PlantDetail({ plant, onBack }: { plant: Plant; onBack: () => void }) {
  const { t, lang, isFallback } = useLang();
  const scale = typeFor(lang);
  const s = useMemo(() => makeStyles(scale, lang), [scale, lang]);
  const [tab, setTab] = useState<Tab>('now');
  const result = useMemo(() => evaluate(plant, { now: new Date() }), [plant]);

  // J4: content shown in a language other than the selected one is labelled
  // inline. Never a blank field, never machine translation — and never silent.
  const showingFallback = useMemo(
    () =>
      lang !== 'en' &&
      [
        result.season?.explanation,
        ...result.dimensions.map((d) => d.detail),
        ...result.dimensions.map((d) => d.explanation),
      ].some(isFallback),
    [lang, result, isFallback]
  );

  const name = primaryName(plant, lang);
  const alt = secondaryName(plant, lang);
  const monthName = t.monthNames[result.month - 1];

  return (
    <View style={{ flex: 1, backgroundColor: colour.bg }}>
      {/* Hero. The picture is the fastest way for a grower to confirm they are
          reading about the right plant — identification by Latin name alone is
          exactly what a beginner cannot do. */}
      <PlantStage plantId={plant.id} style={s.hero}>
        <Pressable
          onPress={onBack}
          accessibilityRole="button"
          // Icon-only control, so this label is the only thing a screen-reader
          // user gets. It must never be left in the wrong language.
          accessibilityLabel={t.back}
          hitSlop={10}
          style={s.back}
        >
          <Icon name="back" size={24} color={colour.text} />
        </Pressable>
        <View style={s.heroText}>
          <Text style={s.heroTitle}>{name}</Text>
          <Text style={s.heroSub} numberOfLines={2}>
            {[alt, plant.scientificName].filter(Boolean).join(' · ')}
          </Text>
          {/* The drawing is labelled. The app does not hold a photograph of this
              plant and must not let a stylised illustration imply it does. */}
          <Text style={s.heroCaption}>{t.illustration}</Text>
        </View>
      </PlantStage>

      <View style={s.segWrap}>
        <Segmented<Tab>
          items={[
            { key: 'now', label: t.tabNow },
            { key: 'season', label: t.tabSeason },
            { key: 'guide', label: t.tabGuide },
          ]}
          value={tab}
          onChange={(k) => {
            ease();
            setTab(k);
          }}
        />
      </View>

      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
        {/* The Guide tab labels its own: its pictures and its written guide are translated separately. */}
        {showingFallback && tab !== 'guide' && <Banner tone="fallback" title={t.fallbackNote} />}
        {/* Keyed, so each tab arrives rather than swapping in place. */}
        <Enter key={tab}>
          {tab === 'now' && <NowTab plant={plant} result={result} monthName={monthName} />}
          {tab === 'season' && <SeasonTab result={result} monthName={monthName} />}
          {tab === 'guide' && <GuideTab plant={plant} />}
        </Enter>
      </ScrollView>
    </View>
  );
}

/* ---------------------------------------------------------------- Now ---- */

function NowTab({
  plant,
  result,
  monthName,
}: {
  plant: Plant;
  result: ReturnType<typeof evaluate>;
  monthName: string;
}) {
  const { t, L, lang } = useLang();
  const scale = typeFor(lang);
  const s = useMemo(() => makeStyles(scale, lang), [scale, lang]);
  const { dimensionValue, dimensionSupport, dueTitle, dueNote, dueIcon } = useCareText();
  const nothing = result.dueNow === 'NOTHING_DUE';

  // Dimensions the record can answer, and the ones it cannot. Splitting them
  // matters: five equal rows where three say "Not recorded yet" makes the record
  // look empty, when in fact two are answered and three are honestly declared.
  const known = result.dimensions.filter((d) => d.value);
  const unknown = result.dimensions.filter((d) => !d.value);

  return (
    <View style={{ gap: space.xl }}>
      {/* An empty Now is a success state, not an empty state. It reads as
          reassurance and never invents a task to fill the space (FR-11). */}
      {nothing ? (
        <View style={s.dueQuiet}>
          <IconTile name="check" tone="calm" size={26} />
          <View style={{ flex: 1, gap: 1 }}>
            <Text style={s.dueQuietTitle}>{t.nothingDue}</Text>
            <Text style={s.dueQuietBody}>{t.nothingDueBody}</Text>
          </View>
        </View>
      ) : (
        <Group header={monthName}>
          {(result.dueNow as Exclude<typeof result.dueNow, 'NOTHING_DUE'>).map((d, i) => (
            <Row
              key={i}
              leading={
                dueIcon(d) === 'prune' ? (
                  <PruneArt operation={result.season?.pruning?.operation} size={46} />
                ) : dueIcon(d) === 'feed' ? (
                  <CareArt kind="feed" size={46} stop={d.kind === 'stopFeeding'} />
                ) : (
                  <IconTile name="garden" tone="calm" size={46} />
                )
              }
              title={dueTitle(d)}
              subtitle={dueNote(d)}
              strong
            />
          ))}
        </Group>
      )}

      <Group header={t.currently}>
        {known.map((d) => (
          <DimensionRow key={d.dimension} d={d} plant={plant} monthName={monthName} />
        ))}
      </Group>

      {!!unknown.length && (
        <View style={s.unknown}>
          <Text style={s.unknownTitle}>{t.notRecordedGroup}</Text>
          <View style={s.unknownPills}>
            {unknown.map((d) => (
              <View key={d.dimension} style={s.unknownPill}>
                <Icon name={DIMENSION_ICON[d.dimension]} size={13} color={colour.textFaint} />
                <Text style={s.unknownPillText}>{dimensionLabel(t, d.dimension)}</Text>
              </View>
            ))}
          </View>
          <Text style={s.unknownBody}>{t.notRecordedBody}</Text>
        </View>
      )}
    </View>
  );

  /**
   * One care dimension.
   *
   * Collapsed it is a single 44pt row: glyph, name, and the answer right-aligned
   * where the eye can run down it. Everything that used to fill a card — the
   * supporting sentence, the confidence meter, the reasoning — is one tap away
   * rather than permanently on screen.
   */
  function DimensionRow({
    d,
    plant,
    monthName,
  }: {
    d: DimensionResult;
    plant: Plant;
    monthName: string;
  }) {
    const [open, setOpen] = useState(false);
    const [whyOpen, setWhyOpen] = useState(false);
    const level = CONFIDENCE_LEVEL[d.confidence];
    const confLabel = { high: t.confHigh, medium: t.confMedium, low: t.confLow }[level];
    const support = dimensionSupport(d.value);
    const detail = L(d.detail);
    const why = L(d.explanation);
    const expandable = !!support || !!detail || !!why || !!d.indoorRuledOut;

    return (
      <View>
        <Pressable
          onPress={expandable ? () => { ease(); setOpen((o) => !o); } : undefined}
          accessibilityRole={expandable ? 'button' : undefined}
          accessibilityState={expandable ? { expanded: open } : undefined}
          style={({ pressed }) => [pressed && expandable && { backgroundColor: colour.surface2 }]}
        >
          <View style={s.dimRow}>
            <IconTile name={DIMENSION_ICON[d.dimension]} tone={toneFor(d)} size={28} />
            <Text style={s.dimName}>{dimensionLabel(t, d.dimension)}</Text>
            <Text style={s.dimValue} numberOfLines={2}>
              {dimensionValue(d.value)}
            </Text>
            {expandable && <TurningChevron open={open} size={12} />}
          </View>
        </Pressable>

        {open && expandable && (
          <View style={s.dimBody}>
            <CareArt kind={d.dimension} size={64} stop={isDoNot(d)} />
            <View style={{ flex: 1, gap: space.sm }}>
              {!!support && <Text style={s.dimSupport}>{support}</Text>}
              {!!d.indoorRuledOut && <Text style={s.dimSupport}>{t.indoorRuledOut}</Text>}
              {!!detail && <Text style={s.dimSupport}>{detail}</Text>}
              {/* Every dimension states how confident it is, not just the weak
                  ones — a meter that appears only on bad news teaches the user to
                  read its absence as certainty. */}
              <ConfidenceMeter level={level} label={confLabel} />
              {!!why && (
                <WhyBlock
                  text={why}
                  plant={plant}
                  monthName={monthName}
                  open={whyOpen}
                  onToggle={() => setWhyOpen((o) => !o)}
                />
              )}
            </View>
          </View>
        )}
      </View>
    );
  }
}

/** A "do not" is the one care value that should read as a caution rather than as
 *  routine. Everything else keeps its own colour — this app does not alarm people. */
function toneFor(d: DimensionResult): IconTone {
  return isDoNot(d) ? 'accent' : DIMENSION_TONE[d.dimension];
}

const isDoNot = (d: DimensionResult) => d.value?.kind === 'feedStop' || d.value?.kind === 'pruneBlocked';

function dimensionLabel(t: ReturnType<typeof useLang>['t'], d: DimensionResult['dimension']) {
  return { water: t.dimWater, light: t.dimLight, feed: t.dimFeed, prune: t.dimPrune, repot: t.dimRepot }[d];
}

/**
 * The factor list only ever names inputs the engine genuinely used. Climate zone
 * is deliberately absent: `Context.zone` exists but adjusts no number yet
 * (ADR-0005 is unresolved), and listing it would claim a personalisation that
 * has not happened. The source citation that used to sit at the foot of this
 * card was removed on 2026-08-18 with the rest of the provenance UI.
 */
function WhyBlock({
  text,
  plant,
  monthName,
  open,
  onToggle,
}: {
  text: string;
  plant: Plant;
  monthName?: string;
  open: boolean;
  onToggle: () => void;
}) {
  const { t, lang } = useLang();

  const factors = [
    monthName ? { label: t.tabSeason, value: monthName } : undefined,
    plant.minContainerLitres
      ? { label: t.litres, value: `${num(plant.minContainerLitres, lang)} L` }
      : undefined,
  ].filter(Boolean) as { label: string; value: string }[];

  return (
    <WhyCard why={text} factors={factors} open={open} onToggle={onToggle} expandLabel={t.why} />
  );
}

/* ------------------------------------------------------------- Season ---- */

function SeasonTab({ result, monthName }: { result: ReturnType<typeof evaluate>; monthName: string }) {
  const { t, L, lang, term } = useLang();
  const scale = typeFor(lang);
  const s = useMemo(() => makeStyles(scale, lang), [scale, lang]);
  const entry = result.season;

  if (!entry) {
    // Common and correct: authors record only what *differs* from baseline, so a
    // plant with no entry for this month genuinely has nothing seasonal to say.
    return (
      <Card>
        <Label>{monthName}</Label>
        <Body muted>{t.seasonNoEntry}</Body>
      </Card>
    );
  }

  return (
    <View style={{ gap: space.xl }}>
      <Card>
        <View style={s.rowWrap}>
          <Label>{monthName}</Label>
          {!!entry.phase && <Pill tone="primary">{t.phaseNames[entry.phase] ?? entry.phase}</Pill>}
        </View>
        {!!L(entry.explanation) && <Body>{L(entry.explanation)}</Body>}
      </Card>

      {(!!L(entry.feeding?.note) || !!L(entry.pruning?.note)) && (
        <Group header={t.thisSeason}>
          {!!L(entry.pruning?.note) && (
            <Row
              leading={<PruneArt operation={entry.pruning?.operation} size={40} />}
              title={t.dimPrune}
              stack
              value={L(entry.pruning?.note)}
              strong
            />
          )}
          {!!L(entry.feeding?.note) && (
            <Row
              leading={<CareArt kind="feed" size={40} stop={entry.feeding?.apply === false} />}
              title={t.dimFeed}
              stack
              value={L(entry.feeding?.note)}
              strong
            />
          )}
        </Group>
      )}

      {!!entry.tasks?.length && (
        <Card>
          <Label>{t.whatToDo}</Label>
          <Bullets items={entry.tasks.map((x) => L(x))} />
        </Card>
      )}

      {!!entry.watchFor?.length && (
        <View style={{ gap: space.sm }}>
          <Label accent>{t.watchFor}</Label>
          <View style={s.chipWrap}>
            {entry.watchFor.map((w, i) => (
              <Pill key={i} tone="accent">
                {term(String(w))}
              </Pill>
            ))}
          </View>
        </View>
      )}
    </View>
  );
}

/* -------------------------------------------------- Guide: primitives ---- */

/**
 * A high-consequence setup rule.
 *
 * These earn a treatment of their own because of what they have in common: the
 * failure they prevent is invisible until it is irreversible. A buried gerbera
 * crown and a buried rose graft union both look correct on the day and kill the
 * plant weeks later, so a bullet in a list is the wrong weight for them.
 */
function RuleCallout({
  title,
  body,
  severity,
}: {
  title?: string;
  body?: string;
  severity?: 'critical' | 'important';
}) {
  const { t, lang } = useLang();
  const scale = typeFor(lang);
  const s = useMemo(() => makeStyles(scale, lang), [scale, lang]);
  if (!title && !body) return null;
  const critical = severity === 'critical';
  return (
    <View style={[s.rule, critical ? s.ruleCritical : s.ruleImportant]}>
      {/* The severity is spelled out, not conveyed by the stripe colour —
          colour is never the only signal. */}
      <Text style={[s.ruleTag, { color: critical ? colour.accentDeep : colour.textFaint }]}>
        {critical ? t.sevCritical : t.sevImportant}
      </Text>
      {!!title && <Text style={s.ruleTitle}>{title}</Text>}
      {!!body && <Text style={s.ruleBody}>{body}</Text>}
    </View>
  );
}

/** An ordered list. Numbered, because these are steps and order is the content. */
function Steps({ items }: { items: (string | undefined)[] }) {
  const { lang } = useLang();
  const scale = typeFor(lang);
  const s = useMemo(() => makeStyles(scale, lang), [scale, lang]);
  const clean = items.filter(Boolean) as string[];
  if (!clean.length) return null;
  return (
    <View style={{ gap: space.md }}>
      {clean.map((it, i) => (
        <View key={i} style={s.stepRow}>
          <View style={s.stepNum}>
            <Text style={s.stepNumText}>{num(i + 1, lang)}</Text>
          </View>
          <Text style={s.stepText}>{it}</Text>
        </View>
      ))}
    </View>
  );
}

/** A labelled sub-block. Renders nothing when it has no content. */
function Block({ label, children }: { label: string; children?: React.ReactNode }) {
  if (!children) return null;
  return (
    <View style={{ gap: space.xs }}>
      <Label>{label}</Label>
      {children}
    </View>
  );
}

/** A caution. Tinted, tight, and used sparingly enough to still mean something. */
function Caution({ label, text }: { label?: string; text?: string }) {
  const { lang } = useLang();
  const scale = typeFor(lang);
  const s = useMemo(() => makeStyles(scale, lang), [scale, lang]);
  if (!text && !label) return null;
  return (
    <View style={s.caution}>
      {!!label && <Text style={s.cautionLabel}>{label}</Text>}
      {!!text && <Text style={s.cautionText}>{text}</Text>}
    </View>
  );
}

/* -------------------------------------------------------------- Guide ---- */

type SectionKey =
  | 'varieties' | 'mix' | 'setup' | 'light'
  | 'watering' | 'feeding' | 'routine'
  | 'pruning' | 'repotting' | 'flowering' | 'caudex'
  | 'pests' | 'diseases' | 'commonDiseases' | 'deficiency' | 'otherProblems'
  | 'propagation' | 'terms' | 'about';

/**
 * The guide follows the plant's life, not the shape of the content model.
 *
 * 2026-08-18, third pass. The previous order was the order the schema happened
 * to grow in, and it had one plainly unfollowable step: planting came before the
 * potting mix. Nobody can pot a plant into a mix they have not made yet, and a
 * beginner reading top to bottom would get halfway through step four before
 * discovering they needed to have started somewhere else. Bappaditya found it
 * immediately.
 *
 * Five stages, each a moment in time rather than a topic:
 *
 *   start    — the day the plant comes home. Mix, then pot, then placement.
 *   daily    — the handful of things repeated forever.
 *   grow     — pruning, repotting, flowering. Once it is settled.
 *   trouble  — the section people arrive at in a panic, so it opens with triage.
 *   more     — propagation and reference. Never urgent.
 *
 * Stages are not collapsible. They are signposts, and a signpost you have to
 * open is not a signpost. Only the sections inside them collapse.
 */
type Stage = 'start' | 'daily' | 'grow' | 'trouble' | 'more';

const STAGE_ORDER: Stage[] = ['start', 'daily', 'grow', 'trouble', 'more'];

function GuideTab({ plant }: { plant: Plant }) {
  const { t, L, lang, term, monthList, isFallback } = useLang();
  const scale = typeFor(lang);
  const s = useMemo(() => makeStyles(scale, lang), [scale, lang]);

  // One section open at a time. A guide with everything expanded is the scroll
  // this redesign exists to kill; an accordion turns it into a contents page.
  const [open, setOpen] = useState<SectionKey | null>(null);
  // The picture guide leads. The written one stays complete and one tap away,
  // and is open from the start only for a plant that has no pictures yet.
  const pictures = visualGuideFor(plant.id);
  const [showWritten, setShowWritten] = useState(!pictures);
  const toggle = (k: SectionKey) => {
    ease();
    setOpen((cur) => (cur === k ? null : k));
  };

  const cp = plant.careProfile;
  const { pests, diseases, other: otherProblems } = splitProblems(plant.commonProblems);
  const stages: Record<Stage, React.ReactNode[]> = {
    start: [], daily: [], grow: [], trouble: [], more: [],
  };

  const add = (
    stage: Stage,
    key: SectionKey,
    title: string,
    icon: IconName,
    count: string | undefined,
    body: React.ReactNode
  ) => {
    stages[stage].push(
      <Disclosure
        key={key}
        title={title}
        icon={icon}
        count={count}
        open={open === key}
        onToggle={() => toggle(key)}
      >
        {body}
      </Disclosure>
    );
  };

  const n = (v?: unknown[]) => (v?.length ? num(v.length, lang) : undefined);

  /* ---- Varieties: which plant is actually in front of you. First, because
         care advice for the wrong variety is worse than none. ---- */
  if (plant.varieties?.length) {
    add('start', 'varieties', t.guideVarieties, 'variety', n(plant.varieties),
      <>
        {plant.varieties.map((v, i) => (
          <View key={i} style={{ gap: space.xs }}>
            {i > 0 && <Divider />}
            <View style={s.rowWrap}>
              <Heading>{L(v.name) ?? ''}</Heading>
              {/* Whether it can actually be bought. A variety recommendation the
                  reader cannot act on is worse than no recommendation. */}
              {!!v.availabilityInIndia && <Pill tone="neutral">{term(v.availabilityInIndia)}</Pill>}
            </View>
            {!!L(v.note) && <Body>{L(v.note)}</Body>}
            <Fact label={t.whatToDo} value={L(v.bestFor)} />
          </View>
        ))}
      </>
    );
  }

  /* ---- Potting mix. Deliberately BEFORE planting, which is the whole point of
         the 2026-08-18 reorder: the mix has to exist before the plant comes out
         of its nursery bag, and the old order asked the reader to plant first
         and find out about the recipe afterwards.

         A recipe is useless without local substitutes, so every component
         carries what to use instead. ---- */
  const pm = plant.pottingMedia;
  if (pm) {
    add('start', 'mix', t.guideMix, 'mix', n(pm.components),
      <>
        <Fact label={t.drainage} value={term(pm.drainageRequirement)} />
        {!!pm.components?.length && (
          <Block label={t.theMix}>
            <View style={{ gap: space.sm }}>
              {pm.components.map((c, i) => (
                <View key={i} style={s.mixRow}>
                  <View style={s.mixParts}>
                    <Text style={s.mixPartsText}>{c.parts ? num(c.parts, lang) : '·'}</Text>
                  </View>
                  <View style={{ flex: 1, gap: 1 }}>
                    <Text style={s.mixName}>{term(c.material)}</Text>
                    {!!c.substitutes?.length && (
                      <Text style={s.mixSub}>
                        {t.substitutesLabel}: {c.substitutes.map((x) => term(x)).join(', ')}
                      </Text>
                    )}
                  </View>
                </View>
              ))}
            </View>
          </Block>
        )}
        {!!L(pm.mixNote) && <Body muted>{L(pm.mixNote)}</Body>}
        {!!pm.additives?.length && (
          <Block label={t.mixAdditives}>
            <View style={{ gap: space.md }}>
              {pm.additives.map((a, i) => (
                <View key={i} style={{ gap: 1 }}>
                  <Text style={s.subHeading}>{L(a.name)}</Text>
                  {!!L(a.purpose) && <Text style={s.subBody}>{L(a.purpose)}</Text>}
                </View>
              ))}
            </View>
          </Block>
        )}
        {!!L(pm.phNote) && <Block label={t.soilPh}><Body>{L(pm.phNote)}</Body></Block>}
        {!!L(pm.containerNote) && <Block label={t.containerChoice}><Body>{L(pm.containerNote)}</Body></Block>}
        <Fact label={t.refreshEvery} value={pm.refreshMonths ? t.repotEvery(pm.refreshMonths) : undefined} />
        {!!pm.avoid?.length && (
          <Block label={t.avoid}>
            <Bullets items={pm.avoid.map((a) => L(a))} />
          </Block>
        )}
      </>
    );
  }

  /* ---- Planting setup. Highest consequence in the guide, and invisible to a
         beginner when it goes wrong. Now second, with the mix already made. ---- */
  const ps = plant.plantingSetup;
  if (ps) {
    add('start', 'setup', t.guideSetup, 'setup', n(ps.steps),
      <>
        {!!L(ps.intro) && <Body>{L(ps.intro)}</Body>}
        {!!ps.rules?.length && (
          <Block label={t.beforeYouStart}>
            <View style={{ gap: space.md }}>
              {ps.rules.map((r, i) => (
                <RuleCallout key={i} title={L(r.title)} body={L(r.body)} severity={r.severity} />
              ))}
            </View>
          </Block>
        )}
        {!!ps.steps?.length && (
          <Block label={t.howToPlant}>
            <Steps items={ps.steps.map((x) => L(x))} />
          </Block>
        )}
        {!!L(ps.containerGuidance) && (
          <Block label={t.potSize}>
            <Body>{L(ps.containerGuidance)}</Body>
          </Block>
        )}
      </>
    );
  }

  /* ---- Watering. An observable trigger beats an interval, because an interval
         is wrong in two seasons out of four. ---- */
  const wg = plant.wateringGuide;
  if (wg) {
    add('daily', 'watering', t.guideWatering, 'water', undefined,
      <>
        {!!L(wg.trigger) && <Block label={t.whenToWater}><Body>{L(wg.trigger)}</Body></Block>}
        {!!L(wg.method) && <Block label={t.howToWater}><Body>{L(wg.method)}</Body></Block>}
        {!!L(wg.frequencyNote) && <Block label={t.howOften}><Body muted>{L(wg.frequencyNote)}</Body></Block>}
        {!!wg.signsOfTooMuch?.length && (
          <Block label={t.signsTooMuch}><Bullets items={wg.signsOfTooMuch.map((x) => L(x))} /></Block>
        )}
        {!!wg.signsOfTooLittle?.length && (
          <Block label={t.signsTooLittle}><Bullets items={wg.signsOfTooLittle.map((x) => L(x))} /></Block>
        )}
        {wg.cautions?.map((c, i) => <Caution key={i} label={t.beCareful} text={L(c)} />)}
      </>
    );
  }

  /* ---- Light and placement, including the protective structures that make a
         terrace survivable. No temperate source carries monsoon shelter. ---- */
  const lg = plant.lightGuide;
  if (lg) {
    add('start', 'light', t.guideLight, 'light', undefined,
      <>
        {!!L(lg.requirement) && <Body>{L(lg.requirement)}</Body>}
        {!!L(lg.placement) && <Block label={t.placement}><Body>{L(lg.placement)}</Body></Block>}
        {!!lg.seasonalProtection?.length && (
          <Block label={t.seasonalProtection}>
            <View style={{ gap: space.md }}>
              {lg.seasonalProtection.map((p, i) => (
                <View key={i} style={{ gap: 1 }}>
                  <Text style={s.subHeading}>{L(p.title)}</Text>
                  {!!L(p.body) && <Text style={s.subBody}>{L(p.body)}</Text>}
                </View>
              ))}
            </View>
          </Block>
        )}
      </>
    );
  }

  /* ---- Feeding. Doses are useless without a pot size and a method, and the
         negatives matter as much as the list — mustard cake feeds a rose and
         destroys a gerbera. ---- */
  const fs = plant.feedingSchedule;
  if (fs) {
    add('daily', 'feeding', t.guideFeeding, 'feed', n(fs.windows),
      <>
        {!!L(fs.principle) && <Body>{L(fs.principle)}</Body>}

        {fs.windows?.map((w, i) => (
          <View key={i} style={{ gap: space.sm }}>
            <Divider />
            <View style={s.rowWrap}>
              <Text style={s.subHeading}>{monthList(w.months) ?? t.guideFeeding}</Text>
              {!!w.purpose && <Pill tone="primary">{term(w.purpose)}</Pill>}
            </View>
            <Fact label={t.howOften} value={w.frequencyDays ? t.feedEvery(w.frequencyDays) : undefined} />
            <Fact label={t.method} value={term(w.npkBias)} />

            {[
              { list: w.organicOptions, label: t.organicFeeds },
              { list: w.chemicalOptions, label: t.chemicalFeeds },
            ].map(({ list, label }, k) =>
              list?.length ? (
                <Block key={k} label={label}>
                  <View style={{ gap: space.md }}>
                    {list.map((o, j) => (
                      <View key={j} style={{ gap: space.xs }}>
                        <Text style={s.subHeading}>{o.name}</Text>
                        <Fact label={t.applicationRate} value={o.applicationRate} />
                        <Fact label={t.applicationMethod} value={o.applicationMethod} />
                        {!!L(o.note) && <Text style={s.subBody}>{L(o.note)}</Text>}
                        {/* Safety text sits with the substance it belongs to,
                            never collected into a footnote nobody scrolls to. */}
                        <Caution label={L(o.safetyNotes) ? t.safetyLabel : undefined} text={L(o.safetyNotes)} />
                        <Fact label={t.availability} value={term(o.availabilityInIndia)} />
                      </View>
                    ))}
                  </View>
                </Block>
              ) : null
            )}

            {!!w.skipIf?.length && (
              <Fact label={t.skipFeedWhen} value={w.skipIf.map((x) => term(String(x))).join(' · ')} />
            )}
          </View>
        ))}

        {!!fs.doNotUse?.length && (
          <View style={{ gap: space.sm }}>
            <Divider />
            <Label accent>{t.doNotUse}</Label>
            {fs.doNotUse.map((d, i) => (
              <Caution key={i} label={L(d.name)} text={L(d.reason)} />
            ))}
          </View>
        )}

        {!!fs.overFeedingSigns?.length && (
          <Block label={t.overFeeding}>
            <Bullets items={fs.overFeedingSigns.map((x) => L(x))} />
          </Block>
        )}
      </>
    );
  }

  /* ---- Pruning. Technique, and the do-not-prune window, which prevents a
         failure the gardener cannot self-diagnose because cause and effect are
         months apart. ---- */
  if (plant.pruningOperations?.length) {
    add('grow', 'pruning', t.guidePruning, 'prune', n(plant.pruningOperations),
      <>
        {plant.pruningOperations.map((op, i) => (
          <View key={i} style={{ gap: space.sm }}>
            {i > 0 && <Divider />}
            <View style={s.rowWrap}>
              <Text style={s.subHeading}>{term(op.type) ?? t.guidePruning}</Text>
              {!!op.purpose && <Pill tone="primary">{term(op.purpose)}</Pill>}
            </View>
            <Fact label={t.bestMonths} value={monthList(op.timingMonths)} />
            <Fact label={t.howOften} value={term(op.frequency)} />
            {!!op.doNotPruneMonths?.length && (
              <Caution label={t.doNotPrune} text={monthList(op.doNotPruneMonths)} />
            )}
            {op.severityPercent?.min != null && (
              <Fact
                label={t.howMuchToCut}
                value={t.cutPercent(op.severityPercent.min, op.severityPercent.max ?? op.severityPercent.min)}
              />
            )}
            {!!L(op.cutLocation) && <Block label={t.technique}><Body>{L(op.cutLocation)}</Body></Block>}
            {!!listify(op.technique).length && (
              <Block label={t.steps}><Bullets items={listify(op.technique).map((x) => L(x))} /></Block>
            )}
            {!!L(op.toolsAndHygiene) && (
              <Block label={t.toolsAndHygiene}><Body>{L(op.toolsAndHygiene)}</Body></Block>
            )}
            {!!L(op.aftercare) && <Block label={t.aftercare}><Body muted>{L(op.aftercare)}</Body></Block>}
          </View>
        ))}
      </>
    );
  }

  /* ---- Repotting. New on 2026-08-18, and the largest hole the guide had: a
         catalogue of container plants whose only word on repotting was a single
         "refresh the mix every N months" line inside the potting-mix section.

         The method is shared across every plant (see data/seed/shared/) because
         the technique genuinely does not vary by species. What varies — the
         month, the interval, the signs — comes from this plant's own record and
         is shown FIRST, so a reader does not mistake the general procedure for a
         specific instruction. ---- */
  const rp = shared.repottingMethod;
  const cpr = cp?.repotting;
  if (rp || cpr) {
    // A rule that is critical when planting is equally critical when repotting —
    // a buried gerbera crown does not care which occasion buried it. Reusing the
    // plant's own critical rules here costs no new content and closes the one
    // real gap in sharing a single method across four species.
    const criticalRules = (ps?.rules ?? []).filter((r) => r.severity === 'critical');

    add('grow', 'repotting', t.guideRepotting, 'repotting', n(rp?.steps),
      <>
        {!!L(rp?.intro) && <Body>{L(rp?.intro)}</Body>}
        {!!L(rp?.whyItMatters) && <Body>{L(rp?.whyItMatters)}</Body>}

        {(!!cpr || !!pm?.refreshMonths) && (
          <Block label={t.repotThisPlant}>
            <View style={{ gap: space.xs }}>
              <Fact
                label={t.repotHowOften}
                value={
                  cpr?.frequencyMonths
                    ? t.repotEveryMonths(cpr.frequencyMonths)
                    : pm?.refreshMonths
                      ? t.repotEveryMonths(pm.refreshMonths)
                      : undefined
                }
              />
              <Fact label={t.repotBestMonths} value={monthList(cpr?.bestWindowMonths)} />
              {!!L(cpr?.signsItIsNeeded) && (
                <Block label={t.repotSigns}><Body>{L(cpr?.signsItIsNeeded)}</Body></Block>
              )}
            </View>
          </Block>
        )}

        {!!criticalRules.length && (
          <Block label={t.beforeYouStart}>
            <View style={{ gap: space.md }}>
              {criticalRules.map((r, i) => (
                <RuleCallout key={i} title={L(r.title)} body={L(r.body)} severity={r.severity} />
              ))}
            </View>
          </Block>
        )}

        {!!L(rp?.whenPrinciple) && (
          <Block label={t.repotWhenGeneral}><Body>{L(rp?.whenPrinciple)}</Body></Block>
        )}
        <Caution label={L(rp?.monsoonNote) ? t.beCareful : undefined} text={L(rp?.monsoonNote)} />

        {!!L(rp?.potSizing) && (
          <Block label={t.repotPotSize}><Body>{L(rp?.potSizing)}</Body></Block>
        )}

        {!!rp?.steps?.length && (
          <Block label={t.repotSteps}>
            <View style={{ gap: space.md }}>
              {/* Said plainly, once. Everything above this line is about the
                  reader's plant; everything below it is about any plant. */}
              <Body muted>{t.repotMethodNote}</Body>
              <Steps items={rp.steps.map((x) => L(x))} />
            </View>
          </Block>
        )}

        {!!rp?.afterCare?.length && (
          <Block label={t.repotAfter}>
            <Bullets items={rp.afterCare.map((x) => L(x))} />
          </Block>
        )}

        {!!rp?.mistakes?.length && (
          <Block label={t.repotMistakes}>
            <View style={{ gap: space.md }}>
              {rp.mistakes.map((m, i) => (
                <View key={i} style={{ gap: 1 }}>
                  <Text style={s.subHeading}>{L(m.title)}</Text>
                  {!!L(m.body) && <Text style={s.subBody}>{L(m.body)}</Text>}
                </View>
              ))}
            </View>
          </Block>
        )}

        {!!L(rp?.sameSizeOption?.body) && (
          <>
            <Divider />
            <Block label={L(rp?.sameSizeOption?.title) ?? t.potSize}>
              <Body>{L(rp?.sameSizeOption?.body)}</Body>
            </Block>
          </>
        )}
      </>
    );
  }

  /* ---- Flowering. Levers carry magnitude and risk, because bloom-induction
         advice is where folklore is thickest and "stress it to flower" without
         bounds kills plants. ---- */
  const bp = plant.bloomProfile;
  if (bp) {
    add('grow', 'flowering', t.guideFlowering, 'flowering', n(bp.inductionLevers),
      <>
        <Fact label={t.bloomsOn} value={term(bp.bloomsOn)} />
        <Fact label={t.bloomSeason} value={monthList(bp.naturalSeasonMonths)} />
        <Fact
          label={t.firstBloom}
          value={
            bp.monthsToFirstBloom?.min
              ? t.monthsRange(bp.monthsToFirstBloom.min, bp.monthsToFirstBloom.max ?? bp.monthsToFirstBloom.min)
              : undefined
          }
        />

        {bp.inductionLevers?.map((lv, i) => (
          <View key={i} style={{ gap: space.sm }}>
            <Divider />
            <View style={s.rowWrap}>
              <Text style={s.subHeading}>{term(lv.lever) ?? ''}</Text>
              {!!lv.evidenceStrength && <Pill tone="neutral">{term(lv.evidenceStrength)}</Pill>}
            </View>
            {!!L(lv.description) && <Body>{L(lv.description)}</Body>}
            {!!L(lv.magnitude) && <Block label={t.howHard}><Body>{L(lv.magnitude)}</Body></Block>}
            <Caution label={L(lv.risk) ? t.theRisk : undefined} text={L(lv.risk)} />
          </View>
        ))}

        {!!L(bp.postBloomCare) && (
          <View style={{ gap: space.xs }}>
            <Divider />
            <Label>{t.afterFlowering}</Label>
            <Body>{L(bp.postBloomCare)}</Body>
          </View>
        )}

        {/* Blockers are a diagnosis list, not a lookup table: several causes
            produce the same picture and the most likely one is usually the
            opposite of the owner's instinct. */}
        {!!bp.commonBlockers?.length && (
          <View style={{ gap: space.sm }}>
            <Divider />
            <Label>{t.whyNotFlowering}</Label>
            {bp.commonBlockers.map((b, i) => (
              <View key={i} style={{ gap: 1, paddingVertical: space.xs }}>
                <Text style={s.subHeading}>{term(b.cause)}</Text>
                <Fact label={t.youWillSee} value={L(b.indicator)} />
                <Fact label={t.whatToDo} value={L(b.remedy)} />
              </View>
            ))}
          </View>
        )}
      </>
    );
  }

  /* ---- The caudex.
         Only drawn for plants whose record carries the block — one plant today.
         It sits after flowering rather than next to repotting because it is the
         *reason* someone grows an adenium, and burying the answer to "how do I
         get that fat trunk" inside a repotting procedure would be a guide that
         technically covers it and answers nobody.

         Every technique states its own risk, because all of them involve cutting
         into a living water store and the failure mode is a dead plant rather
         than a poor result. ---- */
  const cc = plant.caudexCare;
  if (cc) {
    add('grow', 'caudex', t.guideCaudex, 'caudex', n(cc.techniques),
      <>
        {!!L(cc.intro) && <Body>{L(cc.intro)}</Body>}
        {/* Which propagation route produces a caudex at all. This decides what
            the reader should buy, so it goes near the top, not in propagation. */}
        {!!L(cc.whatMakesIt) && (
          <Block label={t.caudexWhatMakesIt}><Body>{L(cc.whatMakesIt)}</Body></Block>
        )}

        {cc.techniques?.map((tech, i) => (
          <View key={i} style={{ gap: space.sm }}>
            <Divider />
            <View style={s.rowWrap}>
              <Text style={s.subHeading}>{L(tech.name) ?? ''}</Text>
              {!!tech.difficulty && <Pill tone="neutral">{term(tech.difficulty)}</Pill>}
              {!!tech.evidenceStrength && <Pill tone="neutral">{term(tech.evidenceStrength)}</Pill>}
            </View>
            <Fact label={t.caudexWhen} value={L(tech.timing) ?? monthList(tech.timingMonths)} />
            {!!L(tech.body) && <Body>{L(tech.body)}</Body>}
            {!!tech.steps?.length && (
              <Block label={t.steps}><Steps items={tech.steps.map((x) => L(x))} /></Block>
            )}
            <Caution label={L(tech.risk) ? t.theRisk : undefined} text={L(tech.risk)} />
          </View>
        ))}

        {!!cc.mistakes?.length && (
          <View style={{ gap: space.sm }}>
            <Divider />
            <Label>{t.caudexMistakes}</Label>
            {cc.mistakes.map((m, i) => (
              <View key={i} style={{ gap: 1, paddingVertical: space.xs }}>
                <Text style={s.subHeading}>{L(m.title)}</Text>
                {!!L(m.body) && <Body muted>{L(m.body)}</Body>}
              </View>
            ))}
          </View>
        )}
      </>
    );
  }

  /* ---- Problems, split three ways.
         Insects, disease and everything else were one list ordered by whoever
         authored the record. That is fine as storage and wrong as a reading
         experience: "there are aphids on it" and "the leaves have spots" lead to
         completely different treatments, and one long list made the reader do
         the sorting at exactly the moment they are least able to.

         Within each problem, treatments stay least-aggressive first — cultural,
         then organic, then chemical. That order is content, not styling. ---- */
  const APPROACH_LABEL: Record<string, string> = {
    cultural: t.treatCultural,
    organic: t.treatOrganic,
    chemical: t.treatChemical,
  };
  const TREATMENT_ORDER = ['cultural', 'organic', 'chemical'];

  const problemList = (list: typeof pests) => (
    <>
      {list.map((p, i) => (
        <View key={i} style={{ gap: space.sm }}>
          {i > 0 && <Divider />}
          <View style={s.rowWrap}>
            <Text style={s.subHeading}>{L(p.name) ?? term(p.problemType) ?? ''}</Text>
            {!!p.problemType && <Pill tone="neutral">{term(p.problemType)}</Pill>}
          </View>
          {!!p.symptoms?.length && <Block label={t.symptoms}><Bullets items={p.symptoms} /></Block>}
          {!!L(p.conditions) && <Block label={t.whenItStrikes}><Body muted>{L(p.conditions)}</Body></Block>}
          <Fact label={t.worstMonths} value={monthList(p.peakMonths)} />
          <Fact label={t.causes} value={p.causes?.join(', ')} />
          {!!L(p.prevention) && <Block label={t.prevention}><Body>{L(p.prevention)}</Body></Block>}
          {!!p.treatments?.length && (
            <View style={{ gap: space.md }}>
              {[...p.treatments]
                .sort(
                  (a, b) =>
                    TREATMENT_ORDER.indexOf(a.approach ?? 'cultural') -
                    TREATMENT_ORDER.indexOf(b.approach ?? 'cultural')
                )
                .map((tr, j) => (
                  <View key={j} style={{ gap: space.xs }}>
                    <Label>{APPROACH_LABEL[tr.approach ?? 'cultural'] ?? t.treatment}</Label>
                    {!!L(tr.description) && <Body>{L(tr.description)}</Body>}
                    <Caution label={L(tr.safetyNotes) ? t.safetyLabel : undefined} text={L(tr.safetyNotes)} />
                  </View>
                ))}
            </View>
          )}
        </View>
      ))}
    </>
  );

  if (pests.length) {
    add('trouble', 'pests', t.guidePests, 'pest', n(pests), problemList(pests));
  }
  if (diseases.length) {
    add('trouble', 'diseases', t.guideDiseases, 'disease', n(diseases), problemList(diseases));
  }

  /* ---- Diseases common to any pot. Shared across the catalogue, and carried by
         every plant's guide, because the six things that actually kill plants on
         a terrace are the same six whatever is in the pot — and somebody whose
         plant is dying does not yet know which section to open. ---- */
  const cd = shared.commonDiseases;
  if (cd?.diseases?.length) {
    add('trouble', 'commonDiseases', t.guideCommonDiseases, 'disease', n(cd.diseases),
      <>
        <Body muted>{t.diseaseSharedNote}</Body>
        {!!L(cd.intro) && <Body>{L(cd.intro)}</Body>}

        {!!L(cd.approachLadder) && (
          <Block label={t.diseaseLadder}><Body>{L(cd.approachLadder)}</Body></Block>
        )}
        {/* Safety sits above the treatments, not in a footnote below them. */}
        <Caution label={L(cd.spraySafety) ? t.spraySafetyTitle : undefined} text={L(cd.spraySafety)} />

        {cd.diseases.map((d, i) => (
          <View key={i} style={{ gap: space.sm }}>
            <Divider />
            <Text style={s.subHeading}>{L(d.name) ?? ''}</Text>
            {!!L(d.oneLine) && <Body>{L(d.oneLine)}</Body>}
            {!!d.whatYouSee?.length && (
              <Block label={t.diseaseWhatYouSee}><Bullets items={d.whatYouSee.map((x) => L(x))} /></Block>
            )}
            {!!L(d.whyItHappens) && <Block label={t.diseaseWhy}><Body muted>{L(d.whyItHappens)}</Body></Block>}
            <Fact label={t.diseaseWorstWhen} value={L(d.worstWhen)} />
            {!!d.whatToDo?.length && (
              <Block label={t.whatToDo}><Bullets items={d.whatToDo.map((x) => L(x))} /></Block>
            )}
            {!!d.prevention?.length && (
              <Block label={t.diseasePrevent}><Bullets items={d.prevention.map((x) => L(x))} /></Block>
            )}
          </View>
        ))}
      </>
    );
  }

  /* ---- Deficiencies. Every sign lists several causes on purpose: one symptom
         to one cause is how you produce a confident wrong diagnosis. ---- */
  if (plant.deficiencySigns?.length) {
    add('trouble', 'deficiency', t.guideDeficiency, 'leaf', n(plant.deficiencySigns),
      <>
        {plant.deficiencySigns.map((d, i) => (
          <View key={i} style={{ gap: space.xs }}>
            {i > 0 && <Divider />}
            <Text style={s.subHeading}>{L(d.sign) ?? ''}</Text>
            {!!d.likelyCauses?.length && (
              <Block label={t.likelyCauses}><Bullets items={d.likelyCauses.map((c) => L(c))} /></Block>
            )}
            {!!L(d.whatToDo) && <Block label={t.whatToDo}><Body>{L(d.whatToDo)}</Body></Block>}
          </View>
        ))}
      </>
    );
  }

  /* ---- Everything else in commonProblems: growing-condition disorders, and
         any problemType a future record introduces. Last in the stage because
         it is the least specific, and present rather than dropped because
         content must never vanish because of an unrecognised enum. ---- */
  if (otherProblems.length) {
    add('trouble', 'otherProblems', t.guideOtherProblems, 'problems', n(otherProblems),
      problemList(otherProblems));
  }

  /* ---- Propagation ---- */
  if (plant.propagationMethods?.length) {
    add('more', 'propagation', t.guidePropagation, 'propagate', n(plant.propagationMethods),
      <>
        {plant.propagationMethods.map((m, i) => (
          <View key={i} style={{ gap: space.sm }}>
            {i > 0 && <Divider />}
            <View style={s.rowWrap}>
              <Text style={s.subHeading}>{term(m.method) ?? t.method}</Text>
              {!!m.difficulty && <Pill tone="neutral">{term(m.difficulty)}</Pill>}
            </View>
            <Fact label={t.bestMonths} value={monthList(m.bestMonths)} />
            {!!L(m.materialSpec) && <Block label={t.whatToTake}><Body>{L(m.materialSpec)}</Body></Block>}
            {!!listify(m.steps).length && (
              <Block label={t.steps}><Steps items={listify(m.steps).map((x) => L(x))} /></Block>
            )}
            <Fact label={t.rootingMedium} value={m.rootingMedium?.map((x) => term(x)).join(' + ')} />
            <Fact
              label={t.daysToRoot}
              value={
                m.expectedDaysToRoot?.min
                  ? t.daysRange(m.expectedDaysToRoot.min, m.expectedDaysToRoot.max ?? m.expectedDaysToRoot.min)
                  : undefined
              }
            />
            {/* Honest expectations stop a beginner concluding they failed. */}
            {!!L(m.successRateNote) && <Body muted>{L(m.successRateNote)}</Body>}
            {!!m.commonFailures?.length && (
              <Block label={t.whatGoesWrong}><Bullets items={m.commonFailures} /></Block>
            )}
            {!!L(m.note) && <Block label={t.worthKnowing}><Body muted>{L(m.note)}</Body></Block>}
          </View>
        ))}
      </>
    );
  }

  /* ---- Routine care. The small repeated things that decide whether any of the
         above ever gets a chance to matter. ---- */
  if (plant.routineCare?.length) {
    add('daily', 'routine', t.guideRoutine, 'routine', n(plant.routineCare),
      <>
        {plant.routineCare.map((r, i) => (
          <View key={i} style={{ gap: space.xs }}>
            {i > 0 && <Divider />}
            <View style={s.rowWrap}>
              <Text style={s.subHeading}>{L(r.task)}</Text>
              {!!L(r.frequency) && <Pill tone="calm">{L(r.frequency)}</Pill>}
            </View>
            {!!L(r.how) && <Body muted>{L(r.how)}</Body>}
          </View>
        ))}
      </>
    );
  }

  /* ---- Local terms. The words users actually search and hear at the nursery,
         and not translations of the English ones. ---- */
  if (plant.localTerms?.length) {
    add('more', 'terms', t.guideTerms, 'terms', n(plant.localTerms),
      <>
        {plant.localTerms.map((lt, i) => (
          <View key={i} style={{ gap: 1 }}>
            {i > 0 && <Divider />}
            <View style={s.rowWrap}>
              <Text style={s.subHeading}>{lt.term}</Text>
              {!!lt.script && <Text style={s.termScript}>{lt.script}</Text>}
            </View>
            {!!L(lt.meaning) && <Body muted>{L(lt.meaning)}</Body>}
          </View>
        ))}
      </>
    );
  }

  /* ---- About ---- */
  add('more', 'about', t.guideAbout, 'about', undefined,
    <>
      <Fact label={t.family} value={plant.family} />
      <Fact label={t.growthHabit} value={term(plant.growthHabit)} />
      <Fact label={t.native} value={plant.nativeRange} />
      <Fact
        label={t.matureSize}
        value={
          plant.matureSizeCm?.height
            ? `${num(plant.matureSizeCm.height, lang)} × ${num(plant.matureSizeCm.width ?? plant.matureSizeCm.height, lang)} cm`
            : undefined
        }
      />
      <Fact
        label={t.lifespan}
        value={
          plant.lifespanYears?.min
            ? `${num(plant.lifespanYears.min, lang)}–${num(plant.lifespanYears.max ?? '?', lang)} ${t.years}`
            : undefined
        }
      />
      {!!L(plant.toxicity?.notes) && (
        <Block label={t.toxicityLabel}><Body muted>{L(plant.toxicity?.notes)}</Body></Block>
      )}
    </>
  );

  const STAGE_TITLE: Record<Stage, string> = {
    start: t.stageStart,
    daily: t.stageDaily,
    grow: t.stageGrow,
    trouble: t.stageTrouble,
    more: t.stageMore,
  };
  const STAGE_INTRO: Record<Stage, string | undefined> = {
    start: t.stageStartIntro,
    daily: t.stageDailyIntro,
    grow: t.stageGrowIntro,
    trouble: t.stageTroubleIntro,
    more: t.stageMoreIntro,
  };

  const shown = STAGE_ORDER.filter((k) => stages[k].length);
  const total = shown.reduce((sum, k) => sum + stages[k].length, 0);
  // Numbered by what the reader can see. A plant whose record has no varieties
  // and no propagation must not present stages 2, 3 and 5 — a gap in a numbered
  // list reads as content that failed to load.
  const visibleIndex = (k: Stage) => shown.indexOf(k) + 1;

  return (
    <View style={{ gap: space.xl }}>
      {isFallback(pictures?.lessons[0].title) && <Banner tone="fallback" title={t.fallbackNote} />}
      {!!pictures && <PictureGuide guide={pictures} plant={plant} />}

      {/* At a glance — the five things someone checks before reading anything.
          A grouped list, so it is five rows rather than five cards. */}
      <Group header={t.atAGlance}>
        <Row
          leading={<IconTile name="light" tone="marigold" size={28} />}
          title={t.dimLight}
          value={
            cp?.light?.requirement
              ? cp.light.minHoursDirect
                ? `${term(cp.light.requirement)} · ${t.sunHours(cp.light.minHoursDirect)}`
                : term(cp.light.requirement)
              : undefined
          }
        />
        <Row
          leading={<IconTile name="water" tone="water" size={28} />}
          title={t.dimWater}
          value={term(cp?.water?.soilMoisturePreference)}
        />
        <Row
          leading={<IconTile name="repot" tone="soil" size={28} />}
          title={t.potSize}
          value={plant.minContainerLitres ? `${num(plant.minContainerLitres, lang)} ${t.litres}` : undefined}
        />
        <Row
          leading={<IconTile name="season" tone="primary" size={26} />}
          title={t.bloomSeason}
          value={monthList(plant.bloomProfile?.naturalSeasonMonths)}
        />
        <Row
          leading={<IconTile name="garden" tone="primary" size={26} />}
          title={t.difficulty}
          value={term(plant.difficulty)}
        />
      </Group>

      {!!pictures && (
        <Group>
          <Row
            leading={<IconTile name="about" tone="primary" size={26} />}
            title={showWritten ? t.picFullGuideHide : t.picFullGuide}
            subtitle={t.stageSections(total)}
            strong
            onPress={() => {
              ease();
              setShowWritten((v) => !v);
            }}
          />
        </Group>
      )}

      {showWritten && (
      <>
      {isFallback(plant.wateringGuide?.trigger) && <Banner tone="fallback" title={t.fallbackNote} />}
      <View style={s.contentsHead}>
        <Text style={s.contentsLabel}>{t.guideContents}</Text>
        <Text style={s.contentsCount}>{t.stageSections(total)}</Text>
      </View>

      {STAGE_ORDER.map((key) =>
        stages[key].length ? (
          <View key={key} style={{ gap: space.sm }}>
            <StageHead
              index={visibleIndex(key)}
              title={STAGE_TITLE[key]}
              intro={STAGE_INTRO[key]}
              count={t.stageSections(stages[key].length)}
            />
            {/* Triage belongs above the troubleshooting sections, not inside one
                of them. Somebody who has already decided it is a disease has
                skipped the question this answers. */}
            {key === 'trouble' && <Triage />}
            {stages[key]}
          </View>
        ) : null
      )}
      </>
      )}
    </View>
  );
}

/**
 * A stage marker.
 *
 * Not a Disclosure. These are signposts and a signpost you have to open is not a
 * signpost — the whole reason the guide was hard to navigate is that fourteen
 * equal-weight rows gave the eye nothing to anchor on. A numbered marker, a
 * title and one sentence of who-should-read-this is enough to let somebody skip
 * three stages without reading a word of them.
 */
function StageHead({
  index,
  title,
  intro,
  count,
}: {
  index: number;
  title: string;
  intro?: string;
  count: string;
}) {
  const { lang } = useLang();
  const scale = typeFor(lang);
  const s = useMemo(() => makeStyles(scale, lang), [scale, lang]);
  return (
    <View style={s.stageHead}>
      <View style={s.stageNum}>
        <Text style={s.stageNumText}>{num(index, lang)}</Text>
      </View>
      <View style={{ flex: 1, gap: 1 }}>
        <View style={s.rowWrap}>
          <Text style={s.stageTitle}>{title}</Text>
          <Text style={s.stageCount}>{count}</Text>
        </View>
        {!!intro && <Text style={s.stageIntro}>{intro}</Text>}
      </View>
    </View>
  );
}

/**
 * Insect, disease, feeding, or roots.
 *
 * Four lines, and the highest-value block in the troubleshooting stage. Getting
 * this wrong is how somebody sprays a fungicide at an overwatering problem for
 * three weeks while the roots finish rotting — and every one of the four leads
 * somewhere different, so the guide cannot just present them as one list of
 * symptoms and hope.
 *
 * The content is shared (`data/seed/shared/common-diseases.yaml`), not per
 * plant: the question is the same whatever is in the pot.
 */
function Triage() {
  const { t, L, lang } = useLang();
  const scale = typeFor(lang);
  const s = useMemo(() => makeStyles(scale, lang), [scale, lang]);
  const lines = shared.commonDiseases?.triage ?? [];
  if (!lines.length) return null;
  return (
    <View style={s.triage}>
      <Text style={s.triageTitle}>{t.diseaseTriage}</Text>
      {lines.map((line, i) => (
        <View key={i} style={s.triageLine}>
          <Text style={s.triageSee}>{L(line.ifYouSee)}</Text>
          {/* Two stacked lines, never one concatenated sentence — "if X then Y"
              does not survive being glued together in Bengali or Hindi. */}
          <Text style={s.triageIs}>{L(line.itIs)}</Text>
        </View>
      ))}
    </View>
  );
}

/**
 * Styles are built per-language, not at module scope: Devanagari and Bengali
 * need more leading, zero tracking, and no uppercasing — neither script has
 * letter case, so `textTransform: 'uppercase'` must never be hardcoded here.
 */
const makeStyles = (scale: ReturnType<typeof typeFor>, lang: Lang) =>
  StyleSheet.create({
    back: {
      marginLeft: space.padScreen - space.md,
      width: space.touchMin,
      height: space.touchMin,
      justifyContent: 'center',
      paddingLeft: space.sm,
    },
    hero: { marginBottom: space.lg },
    // Kept clear of the plant standing on the right.
    heroText: { gap: 1, paddingLeft: space.padScreen, paddingRight: 150, paddingBottom: space.xl },
    heroTitle: { ...scale.title, color: colour.text },
    heroSub: { ...scale.small, color: colour.text2 },
    heroCaption: { ...scale.caption, color: colour.textMuted },

    segWrap: { paddingHorizontal: space.padScreen, paddingBottom: space.md },

    scroll: {
      paddingHorizontal: space.padScreen,
      paddingBottom: space.huge,
      gap: space.xl,
    },

    /* ---- Now ---- */
    dueQuiet: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: space.md,
      backgroundColor: colour.calmSoft,
      borderRadius: radius.card,
      paddingHorizontal: space.lg,
      paddingVertical: space.md,
    },
    dueQuietTitle: { ...scale.bodyStrong, color: colour.calm },
    dueQuietBody: { ...scale.small, color: colour.textMuted },

    dimRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: space.md,
      minHeight: space.touchMin,
      paddingHorizontal: space.lg,
      paddingVertical: space.md,
    },
    dimName: { ...scale.body, color: colour.text, flexShrink: 0 },
    dimValue: { ...scale.bodyStrong, color: colour.text2, flex: 1, textAlign: 'right' },
    dimBody: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      paddingHorizontal: space.lg,
      paddingBottom: space.lg,
      gap: space.lg,
    },
    dimSupport: { ...scale.small, color: colour.textMuted },

    unknown: {
      gap: space.sm,
      backgroundColor: colour.surface2,
      borderRadius: radius.card,
      paddingHorizontal: space.lg,
      paddingVertical: space.md,
    },
    unknownTitle: { ...scale.label, color: colour.textMuted },
    unknownPills: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
    unknownPill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: space.xs,
      paddingHorizontal: space.md,
      paddingVertical: 3,
      borderRadius: radius.pill,
      backgroundColor: colour.surface,
    },
    unknownPillText: { ...scale.caption, color: colour.textMuted },
    unknownBody: { ...scale.caption, color: colour.textFaint },

    /* ---- Shared ---- */
    rowWrap: { flexDirection: 'row', gap: space.sm, alignItems: 'center', flexWrap: 'wrap' },
    chipWrap: { flexDirection: 'row', gap: space.sm, flexWrap: 'wrap' },
    subHeading: { ...scale.bodyStrong, color: colour.text },
    subBody: { ...scale.small, color: colour.textMuted },
    termScript: { ...scale.small, color: colour.textFaint },

    contentsHead: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: space.xs,
    },
    contentsLabel: { ...scale.overline, color: colour.textFaint, flex: 1, textTransform: labelCase(lang) },
    contentsCount: { ...scale.caption, color: colour.textFaint },

    /* ---- Guide stages ---- */
    // No card, no border, no fill. A stage marker competing visually with the
    // sections under it would defeat the point — it has to read as a level above
    // them, and quieter is how you say "above" without adding weight.
    stageHead: {
      flexDirection: 'row',
      gap: space.md,
      alignItems: 'flex-start',
      paddingHorizontal: space.xs,
      paddingTop: space.sm,
    },
    stageNum: {
      width: 21,
      height: 21,
      borderRadius: 10.5,
      backgroundColor: colour.primary,
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
      marginTop: 1,
    },
    stageNumText: { ...scale.caption, color: colour.surface, fontWeight: '700' },
    stageTitle: { ...scale.bodyStrong, color: colour.text, flex: 1 },
    stageCount: { ...scale.caption, color: colour.textFaint },
    stageIntro: { ...scale.small, color: colour.textMuted },

    /* ---- Triage ---- */
    triage: {
      backgroundColor: colour.surface2,
      borderRadius: radius.card,
      paddingHorizontal: space.lg,
      paddingVertical: space.md,
      gap: space.md,
    },
    triageTitle: { ...scale.label, color: colour.textMuted },
    // A left stripe ties the two halves of each line together without drawing a
    // box round every one of them.
    triageLine: { borderLeftWidth: 2, borderLeftColor: colour.border, paddingLeft: space.md, gap: 1 },
    triageSee: { ...scale.small, color: colour.text },
    triageIs: { ...scale.small, color: colour.primaryDark, fontWeight: '600' },

    /* ---- Guide primitives ---- */
    // A left stripe rather than a filled panel: a page of filled warning boxes
    // stops reading as a warning at all.
    rule: { borderLeftWidth: 2, paddingLeft: space.md, gap: 1 },
    ruleCritical: { borderLeftColor: colour.accent },
    ruleImportant: { borderLeftColor: colour.border },
    ruleTag: {
      ...scale.caption,
      fontWeight: '600',
      textTransform: labelCase(lang),
      letterSpacing: lang === 'en' ? 0.4 : 0,
    },
    ruleTitle: { ...scale.bodyStrong, color: colour.text },
    ruleBody: { ...scale.small, color: colour.text2 },

    stepRow: { flexDirection: 'row', gap: space.md, alignItems: 'flex-start' },
    stepNum: {
      width: 19,
      height: 19,
      borderRadius: 9.5,
      backgroundColor: colour.primarySoft,
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
      marginTop: 1,
    },
    stepNumText: { ...scale.caption, color: colour.primaryDark, fontWeight: '600' },
    stepText: { ...scale.read, color: colour.text2, flex: 1 },

    caution: {
      backgroundColor: colour.accentSoft,
      borderRadius: radius.row,
      paddingHorizontal: space.md,
      paddingVertical: space.sm,
      gap: 1,
    },
    cautionLabel: { ...scale.caption, color: colour.accentDeep, fontWeight: '600' },
    cautionText: { ...scale.small, color: colour.text },

    mixRow: { flexDirection: 'row', gap: space.md, alignItems: 'flex-start' },
    mixParts: {
      minWidth: 22,
      height: 22,
      borderRadius: radius.xs,
      backgroundColor: colour.surface2,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: space.xs,
      flexShrink: 0,
    },
    mixPartsText: { ...scale.label, color: colour.text2 },
    mixName: { ...scale.body, color: colour.text },
    mixSub: { ...scale.caption, color: colour.textFaint },
  });
