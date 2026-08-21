import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { colour, space, radius, typeFor } from '../theme';
import { useLang } from '../i18n';
import { evaluate } from '../care/engine';
import { useCareText } from '../care/present';
import { primaryName, secondaryName, type Plant } from '../content';
import { Button, Pill, AppHeader, EmptyState, Label } from '../components/ui';
import { PlantCard, RituBanner } from '../components/garden';
import { IconTile } from '../components/icon';
import { rituForMonth, rituMonthRange } from '../care/ritu';

/**
 * My Garden — the default landing screen (D13). The user's own plants are what
 * they came for; a dashboard is a menu, not an answer.
 */

export default function Garden({
  garden,
  onOpen,
  onDiscover,
}: {
  garden: Plant[];
  onOpen: (p: Plant) => void;
  onDiscover: () => void;
}) {
  const { t, lang } = useLang();
  const scale = typeFor(lang);
  const { dueTitle } = useCareText();
  const ritu = rituForMonth(new Date().getMonth() + 1);
  const now = new Date();

  if (!garden.length) {
    return (
      <View style={s.screen}>
        <AppHeader title={t.navGarden} />
        <ScrollView contentContainerStyle={s.scroll}>
          <EmptyState
            icon="garden"
            title={t.gardenEmpty}
            body={t.gardenEmptyBody}
            action={<Button label={t.addPlant} onPress={onDiscover} icon="plus" />}
          />
        </ScrollView>
      </View>
    );
  }

  const rows = garden.map((p) => ({ plant: p, result: evaluate(p, { now }) }));
  const anythingDue = rows.some((r) => r.result.dueNow !== 'NOTHING_DUE');

  return (
    <View style={s.screen}>
      <AppHeader title={t.navGarden} subtitle={t.plantCount(garden.length)} />

      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
        {/* The one saturated block on the screen. Name and month range only: ⚠️
            the month → ritu mapping is not sourced (src/care/ritu.ts), so this
            may label the season but must never imply a care action timed to it. */}
        <RituBanner
          ritu={ritu}
          name={t.rituNames[ritu] ?? ritu}
          months={rituMonthRange(ritu, t.monthNames)}
        />

        {/* An all-quiet garden is a result, not an absence. One slim line — a
            centred hero saying "nothing to do" would push the plants off the
            fold to announce that there is nothing to announce. */}
        {!anythingDue && (
          <View style={s.quiet}>
            <IconTile name="check" tone="calm" size={24} />
            <Text style={[scale.small, { color: colour.calm, flex: 1 }]}>
              {t.nothingDueGardenBody(garden.length)}
            </Text>
          </View>
        )}

        <View style={{ gap: space.sm }}>
          <Label>{t.inYourGarden}</Label>
          <View style={{ gap: space.gapCard }}>
            {rows.map(({ plant: p, result: r }) => {
              const due = r.dueNow === 'NOTHING_DUE' ? undefined : r.dueNow;
              const first = due?.[0];

              return (
                <PlantCard
                  key={p.id}
                  plantId={p.id}
                  // CR-2 wants both names on screen. The reader's own language
                  // leads; the other is the secondary line. `PlantCard` drops the
                  // second when it would just repeat the first.
                  name={primaryName(p, lang)}
                  vernacular={secondaryName(p, lang)}
                  botanical={p.scientificName}
                  // The card states the plant's status, not an obligation. Most
                  // days for most plants the honest answer is "nothing" — and
                  // that reads as reassurance, so it is calm sage, never a
                  // warning colour. Quiet plants show no chip at all now: a row
                  // of "Nothing needed" badges is noise, and absence says it.
                  status={first ? <Pill tone="accent">{dueTitle(first)}</Pill> : undefined}
                  // No `state` / `stateLabel`: nothing in this build records
                  // plant health, and defaulting a badge to "healthy" would be a
                  // claim we have not earned.
                  onOpen={() => onOpen(p)}
                />
              );
            })}
          </View>
        </View>

        <Button label={t.addPlant} onPress={onDiscover} variant="quiet" icon="plus" />
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colour.bg },
  scroll: {
    paddingHorizontal: space.padScreen,
    paddingBottom: space.xxl,
    gap: space.lg,
  },
  quiet: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    backgroundColor: colour.calmSoft,
    borderRadius: radius.card,
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
  },
});
