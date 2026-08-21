import React from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable } from 'react-native';
import { colour, space, radius, typeFor } from '../theme';
import { useLang } from '../i18n';
import { evaluate } from '../care/engine';
import { primaryName, type Plant } from '../content';
import { Card, Body, Label, Pill, AppHeader, EmptyState, Button, Banner } from '../components/ui';
import { RituBanner, PlantImage } from '../components/garden';
import { WeatherCard } from '../components/weather';
import { rituForMonth, rituMonthRange } from '../care/ritu';
import { Icon } from '../components/icon';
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
      <AppHeader title={t.navSeason} subtitle={monthName} />

      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
        <RituBanner
          ritu={ritu}
          name={t.rituNames[ritu] ?? ritu}
          months={rituMonthRange(ritu, t.monthNames)}
        />

        {/* Weather sits under the ritu, not above it. The ritu is the model this
            app plans against; the weather is what today happens to be doing. It
            is also the one block on this screen that can fail, so it goes where
            its absence leaves no hole. */}
        <WeatherCard weather={weather} location={location} onRequest={onRequestLocation} />

        {!garden.length && (
          <EmptyState
            icon="season"
            title={t.gardenEmpty}
            body={t.gardenEmptyBody}
            action={<Button label={t.addPlant} onPress={onDiscover} icon="plus" />}
          />
        )}

        {showingFallback && <Banner tone="fallback" title={t.fallbackNote} />}

        {!!active.length && (
          <View style={{ gap: space.sm }}>
            <Label>{t.thisSeason}</Label>
            <View style={{ gap: space.gapCard }}>
              {active.map(({ plant, result }) => {
                const entry = result.season!;
                return (
                  <Pressable key={plant.id} onPress={() => onOpen(plant)} accessibilityRole="button">
                    <Card style={{ gap: space.sm }}>
                      <View style={s.row}>
                        <PlantImage plantId={plant.id} size={34} />
                        <Text style={[scale.bodyStrong, { color: colour.text, flex: 1 }]}>
                          {primaryName(plant, lang)}
                        </Text>
                        {!!entry.phase && (
                          <Pill tone="primary">{t.phaseNames[entry.phase] ?? entry.phase}</Pill>
                        )}
                      </View>

                      {!!L(entry.explanation) && <Body>{L(entry.explanation)}</Body>}

                      {!!L(entry.pruning?.note) && (
                        <View style={s.note}>
                          <Icon name="prune" size={14} color={colour.textFaint} />
                          <Text style={[scale.small, { color: colour.textMuted, flex: 1 }]}>
                            {L(entry.pruning?.note)}
                          </Text>
                        </View>
                      )}
                      {!!L(entry.feeding?.note) && (
                        <View style={s.note}>
                          <Icon name="feed" size={14} color={colour.textFaint} />
                          <Text style={[scale.small, { color: colour.textMuted, flex: 1 }]}>
                            {L(entry.feeding?.note)}
                          </Text>
                        </View>
                      )}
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
                  </Pressable>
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
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colour.bg },
  scroll: { paddingHorizontal: space.padScreen, paddingBottom: space.xxl, gap: space.lg },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md, flexWrap: 'wrap' },
  note: { flexDirection: 'row', alignItems: 'flex-start', gap: space.sm },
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
