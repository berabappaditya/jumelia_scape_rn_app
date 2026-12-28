import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { colour, space, radius, typeFor } from '../theme';
import { useLang } from '../i18n';
import { evaluate } from '../care/engine';
import { useCareText } from '../care/present';
import { primaryName, secondaryName, type Plant } from '../content';
import { Button, Pill, EmptyState, Label } from '../components/ui';
import { PlantCard } from '../components/garden';
import { IconTile } from '../components/icon';
import { rituForMonth, rituMonthRange } from '../care/ritu';
import { Enter, PressScale } from '../motion';
import { Cat } from '../scenery/Cat';
import { PottedPlant } from '../scenery/plants';
import { LEDGE, TerraceScene } from '../scenery/TerraceScene';

/**
 * My Garden — the default landing screen (D13). The user's own plants are what
 * they came for; a dashboard is a menu, not an answer.
 *
 * So the screen opens on the garden itself: their plants, standing on their
 * terrace wall, under the sky of the current ritu. Tapping one opens it.
 */

/** More than this and the pots get too small to recognise. The list has them all. */
const ON_THE_WALL = 5;
/** Room kept for the cat, who gives it up once the wall is full. */
const CAT_WIDTH = 70;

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
  const now = new Date();
  const ritu = rituForMonth(now.getMonth() + 1);
  const [width, setWidth] = useState(390);

  const rows = garden.map((p) => ({ plant: p, result: evaluate(p, { now }) }));
  const anythingDue = rows.some((r) => r.result.dueNow !== 'NOTHING_DUE');

  const onWall = garden.slice(0, ON_THE_WALL);
  const catFits = onWall.length <= 3;
  const wall = width - space.md * 2 - (catFits ? CAT_WIDTH + space.lg : 0);
  const potWidth = Math.min(112, wall / Math.max(onWall.length, 1));

  return (
    <View style={s.screen}>
      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
        {/* ⚠️ The month → ritu mapping is not sourced (src/care/ritu.ts), so the
            scene may name and draw the season but must never imply a care action
            timed to it. */}
        <TerraceScene ritu={ritu} height={232}>
          <View style={s.sceneText} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
            <Text style={{ ...scale.title, color: colour.text }} accessibilityRole="header">
              {t.navGarden}
            </Text>
            <Text style={{ ...scale.label, color: colour.text2 }}>
              {t.rituNames[ritu] ?? ritu}
            </Text>
            <Text style={{ ...scale.caption, color: colour.text2 }}>
              {rituMonthRange(ritu, t.monthNames)}
            </Text>
          </View>

          <View style={s.wall}>
            {onWall.map((p, i) => (
              <PressScale
                key={p.id}
                onPress={() => onOpen(p)}
                accessibilityRole="button"
                accessibilityLabel={primaryName(p, lang)}
                scaleTo={0.92}
              >
                <PottedPlant plantId={p.id} width={potWidth} phase={i} />
              </PressScale>
            ))}
            {catFits && <Cat width={CAT_WIDTH} />}
          </View>
        </TerraceScene>

        <View style={s.content}>
          {!garden.length && (
            <EmptyState
              icon="garden"
              illustration={<PottedPlant plantId="generic" width={92} />}
              title={t.gardenEmpty}
              body={t.gardenEmptyBody}
              action={<Button label={t.addPlant} onPress={onDiscover} icon="plus" />}
            />
          )}

          {/* An all-quiet garden is a result, not an absence. One slim line — a
              centred hero saying "nothing to do" would push the plants off the
              fold to announce that there is nothing to announce. */}
          {!!garden.length && !anythingDue && (
            <View style={s.quiet}>
              <IconTile name="check" tone="calm" size={24} />
              <Text style={[scale.small, { color: colour.calm, flex: 1 }]}>
                {t.nothingDueGardenBody(garden.length)}
              </Text>
            </View>
          )}

          {!!garden.length && (
            <>
              <View style={{ gap: space.sm }}>
                <View style={s.listHead}>
                  <Label>{t.inYourGarden}</Label>
                  <Text style={{ ...scale.caption, color: colour.textFaint }}>
                    {t.plantCount(garden.length)}
                  </Text>
                </View>
                <View style={{ gap: space.gapCard }}>
                  {rows.map(({ plant: p, result: r }, i) => {
                    const due = r.dueNow === 'NOTHING_DUE' ? undefined : r.dueNow;
                    const first = due?.[0];

                    return (
                      <Enter key={p.id} index={i}>
                        <PlantCard
                          plantId={p.id}
                          // CR-2 wants both names on screen. The reader's own language
                          // leads; the other is the secondary line. `PlantCard` drops the
                          // second when it would just repeat the first.
                          name={primaryName(p, lang)}
                          vernacular={secondaryName(p, lang)}
                          botanical={p.scientificName}
                          // The card states the plant's status, not an obligation. Most
                          // days for most plants the honest answer is "nothing", so
                          // quiet plants show no chip at all: a row of "Nothing needed"
                          // badges is noise, and absence says it.
                          status={first ? <Pill tone="accent">{dueTitle(first)}</Pill> : undefined}
                          // No `state` / `stateLabel`: nothing in this build records
                          // plant health, and defaulting a badge to "healthy" would be a
                          // claim we have not earned.
                          onOpen={() => onOpen(p)}
                        />
                      </Enter>
                    );
                  })}
                </View>
              </View>

              <Button label={t.addPlant} onPress={onDiscover} icon="plus" />
            </>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colour.bg },
  scroll: { paddingBottom: space.xxl },
  content: { padding: space.padScreen, gap: space.lg },
  // Reserves the plants' height under the title, so large text pushes the wall
  // down instead of running behind the pots.
  sceneText: { paddingHorizontal: space.padScreen, paddingTop: space.md, paddingBottom: 150 },
  wall: {
    position: 'absolute',
    left: 0,
    right: 0,
    // Standing on the lip, not floating at its top edge.
    bottom: LEDGE - 6,
    paddingHorizontal: space.md,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-evenly',
  },
  listHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.md },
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
