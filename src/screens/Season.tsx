import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable } from 'react-native';
import { colour, space, radius, typeFor } from '../theme';
import { useLang } from '../i18n';
import { evaluate } from '../care/engine';
import { primaryName, type Plant } from '../content';
import { Card, Label, TurningChevron, Pill, EmptyState, Button, Banner } from '../components/ui';
import { PlantImage, type Ritu } from '../components/garden';
import { WeatherCard } from '../components/weather';
import { RITU_MONTHS, rituForMonth, rituMonthRange } from '../care/ritu';
import { Icon } from '../components/icon';
import { Enter, PressScale } from '../motion';
import { CareArt, PruneArt } from '../scenery/care';
import { Cat } from '../scenery/Cat';
import { SCENE } from '../scenery/palette';
import { PottedPlant } from '../scenery/plants';
import { LEDGE, TerraceScene } from '../scenery/TerraceScene';
import { useWeather, type WeatherState } from '../weather';
import type { LocationState } from '../weather/location';

/**
 * Season — what changes now, across the whole garden.
 *
 * This replaced Calendar as a bottom-nav destination (D26). A calendar is empty
 * or near-empty most days for a realistic hobbyist, and a destination that is
 * usually empty teaches the user to stop opening it. There is always a current
 * season and always something true to say about it.
 */

export default function Season({
  garden,
  onOpen,
  onDiscover,
  location,
  onRequestLocation,
}: {
  garden: Plant[];
  onOpen: (p: Plant) => void;
  onDiscover: () => void;
  location: LocationState;
  onRequestLocation: () => void;
}) {
  const { t, lang, L, term, isFallback } = useLang();
  const scale = typeFor(lang);
  const now = new Date();
  const monthName = t.monthNames[now.getMonth()];
  const ritu = rituForMonth(now.getMonth() + 1);
  // Looking ahead changes the picture only. Everything below it stays about now.
  const [shownRitu, setShownRitu] = useState<Ritu>(ritu);

  // Weather is ambient context and nothing on this screen waits for it. The hook
  // returns `idle` until coordinates exist, so the screen renders identically
  // before the user has granted location and after they have declined it.
  const weather: WeatherState = useWeather(
    location.status === 'granted' ? location.coords : undefined
  );

  const rows = garden.map((p) => ({ plant: p, result: evaluate(p, { now }) }));
  const active = rows.filter((r) => r.result.season);
  const quiet = rows.filter((r) => !r.result.season);

  // J4 again. Seasonal prose is the least translated content in the bundle, so
  // this is the screen where labelling an English fallback matters most.
  const showingFallback =
    lang !== 'en' &&
    active.some(
      ({ result }) =>
        isFallback(result.season?.explanation) ||
        isFallback(result.season?.feeding?.note) ||
        isFallback(result.season?.pruning?.note)
    );

  return (
    <View style={s.screen}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <TerraceScene ritu={shownRitu} height={208}>
          <View style={s.sceneText}>
            <Text style={{ ...scale.title, color: colour.text }} accessibilityRole="header">
              {t.rituNames[shownRitu] ?? shownRitu}
            </Text>
            <Text style={{ ...scale.label, color: colour.text2 }}>
              {rituMonthRange(shownRitu, t.monthNames)}
            </Text>
          </View>
          <View style={s.cat}><Cat /></View>
        </TerraceScene>

        {/* The year as six skies. Tapping one shows what that season looks like. */}
        <View style={s.year} accessibilityRole="tablist">
          {(Object.keys(RITU_MONTHS) as Ritu[]).map((r) => {
            const active = r === shownRitu;
            return (
              <View key={r} style={{ flex: 1 }}>
                <PressScale
                  onPress={() => setShownRitu(r)}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: active }}
                  style={s.yearItem}
                >
                  <View style={[s.sky, { backgroundColor: SCENE[r].skyTop }, active && s.skyActive]}>
                    <View style={[s.skySun, { backgroundColor: SCENE[r].sun }]} />
                    <View style={[s.skyGround, { backgroundColor: SCENE[r].near }]} />
                  </View>
                  <Text
                    style={{
                      ...scale.caption,
                      color: active ? colour.primaryDark : colour.textFaint,
                      fontWeight: active ? '700' : '500',
                      textAlign: 'center',
                    }}
                  >
                    {t.rituNames[r] ?? r}
                  </Text>
                </PressScale>
              </View>
            );
          })}
        </View>

        <View style={s.content}>
          {/* Weather sits under the ritu, not above it. The ritu is the model this
              app plans against; the weather is what today happens to be doing. It
              is also the one block on this screen that can fail, so it goes where
              its absence leaves no hole. */}
          <WeatherCard weather={weather} location={location} onRequest={onRequestLocation} />

          {!garden.length && (
            <EmptyState
              icon="season"
              illustration={<PottedPlant plantId="generic" width={72} />}
              title={t.gardenEmpty}
              body={t.gardenEmptyBody}
              action={<Button label={t.addPlant} onPress={onDiscover} icon="plus" />}
            />
          )}

          {showingFallback && <Banner tone="fallback" title={t.fallbackNote} />}

          {!!active.length && (
            <View style={{ gap: space.sm }}>
              <Label>{`${t.thisSeason} · ${monthName}`}</Label>
              <View style={{ gap: space.gapCard }}>
                {active.map(({ plant, result }, i) => {
                  const entry = result.season!;
                  return (
                    <Enter key={plant.id} index={i}>
                      <PressScale onPress={() => onOpen(plant)} accessibilityRole="button">
                        <Card style={{ gap: space.sm }}>
                          <View style={s.row}>
                            <PlantImage plantId={plant.id} size={44} />
                            <Text style={[scale.heading, { color: colour.text, flex: 1 }]}>
                              {primaryName(plant, lang)}
                            </Text>
                            {!!entry.phase && (
                              <Pill tone="primary">{t.phaseNames[entry.phase] ?? entry.phase}</Pill>
                            )}
                          </View>

                          {!!L(entry.pruning?.note) && (
                            <View style={s.note}>
                              <PruneArt operation={entry.pruning?.operation} size={36} />
                              <Text style={[scale.small, { color: colour.textMuted, flex: 1 }]}>
                                {L(entry.pruning?.note)}
                              </Text>
                            </View>
                          )}
                          {!!L(entry.feeding?.note) && (
                            <View style={s.note}>
                              <CareArt kind="feed" size={36} stop={entry.feeding?.apply === false} />
                              <Text style={[scale.small, { color: colour.textMuted, flex: 1 }]}>
                                {L(entry.feeding?.note)}
                              </Text>
                            </View>
                          )}
                          {!!L(entry.explanation) && <Explanation text={L(entry.explanation)!} />}
                          {!!entry.watchFor?.length && (
                            <View style={s.chips}>
                              {/* Pest names go through the vocabulary, not through a
                                  hyphen-strip. "red spider mite" is not Bengali. */}
                              {entry.watchFor.map((w, i) => (
                                <Pill key={i} tone="accent">
                                  {term(String(w))}
                                </Pill>
                              ))}
                            </View>
                          )}
                        </Card>
                      </PressScale>
                    </Enter>
                  );
                })}
              </View>
            </View>
          )}

          {/* Plants with nothing seasonal are listed, not hidden. Authors record
              only what differs from baseline, so "nothing changes" is a real
              answer and hiding the plant would look like a missing record. */}
          {!!quiet.length && (
            <View style={s.quiet}>
              <Icon name="check" size={15} color={colour.calm} />
              <View style={{ flex: 1, gap: 1 }}>
                <Text style={[scale.small, { color: colour.text }]}>{t.seasonNoEntry}</Text>
                <Text style={[scale.caption, { color: colour.textFaint }]}>
                  {quiet.map(({ plant }) => primaryName(plant, lang)).join(' · ')}
                </Text>
              </View>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

/**
 * The season's prose, opening at three lines. Written in full it filled the
 * screen for each plant and buried the two things to do, which now come first.
 * The ellipsis and chevron say there is more, and tapping shows all of it here.
 */
function Explanation({ text }: { text: string }) {
  const { lang } = useLang();
  const scale = typeFor(lang);
  const [open, setOpen] = useState(false);
  return (
    <Pressable
      onPress={() => setOpen((o) => !o)}
      accessibilityRole="button"
      accessibilityState={{ expanded: open }}
      style={s.explanation}
    >
      <Text style={{ ...scale.read, color: colour.text, flex: 1 }} numberOfLines={open ? undefined : 3}>
        {text}
      </Text>
      <TurningChevron open={open} />
    </Pressable>
  );
}

const s = StyleSheet.create({
  explanation: { flexDirection: 'row', alignItems: 'center', gap: space.sm, minHeight: space.touchMin },
  screen: { flex: 1, backgroundColor: colour.bg },
  content: { paddingHorizontal: space.padScreen, paddingBottom: space.xxl, gap: space.lg },
  sceneText: { paddingHorizontal: space.padScreen, paddingTop: space.md, paddingBottom: 110 },
  cat: { position: 'absolute', right: 28, bottom: LEDGE - 5, pointerEvents: 'none' },
  year: { flexDirection: 'row', paddingHorizontal: space.md, paddingTop: space.md, paddingBottom: space.lg },
  yearItem: { alignItems: 'center', gap: 3, minHeight: space.touchMin, paddingHorizontal: 1 },
  sky: { width: 38, height: 38, borderRadius: 19, overflow: 'hidden', borderWidth: 2, borderColor: colour.surface },
  skyActive: { borderColor: colour.primary },
  skySun: { position: 'absolute', width: 12, height: 12, borderRadius: 6, top: 6, right: 7 },
  skyGround: { position: 'absolute', left: -4, right: -4, height: 24, borderRadius: 20, top: 23 },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md, flexWrap: 'wrap' },
  note: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  chips: { flexDirection: 'row', gap: space.sm, flexWrap: 'wrap' },
  quiet: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    backgroundColor: colour.surface2,
    borderRadius: radius.card,
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
  },
});
