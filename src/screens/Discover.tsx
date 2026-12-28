import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { colour, radius, space, typeFor } from '../theme';
import { useLang } from '../i18n';
import { plants, primaryName, secondaryName, type Plant } from '../content';
import { Pill, Button, AppHeader } from '../components/ui';
import { Enter, PressScale } from '../motion';
import { PottedPlant } from '../scenery/plants';
import { tintFor } from '../scenery/palette';
import { CompostEntry } from '../components/compost/CompostEntry';

/**
 * Discover — the catalogue.
 *
 * Ordered by how much of the record is actually authored, not alphabetically.
 * Alphabetical would put our thinnest record first, which misrepresents the
 * catalogue to someone forming a first impression.
 *
 * Two to a row, like pots on a nursery bench: people choose a plant by how it
 * looks, so the plant is the biggest thing on its card.
 */

export default function Discover({
  garden,
  onAdd,
  onOpen,
  onOpenCompost,
}: {
  garden: Plant[];
  onAdd: (p: Plant) => void;
  onOpen: (p: Plant) => void;
  onOpenCompost: () => void;
}) {
  const { t, lang, term } = useLang();
  const scale = typeFor(lang);
  const inGarden = new Set(garden.map((g) => g.id));

  return (
    <View style={s.screen}>
      <AppHeader title={t.catalogue} subtitle={t.catalogueBody} />

      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
        <View style={s.fullRow}>
          <CompostEntry onPress={onOpenCompost} />
        </View>
        {plants.map((p, i) => {
          const added = inGarden.has(p.id);
          const name = primaryName(p, lang);
          const alt = secondaryName(p, lang);
          // `categories` and `growthHabit` are separate fields that sometimes
          // resolve to the same word — bougainvillea is category `climber` and
          // habit `vine`, and both read "Climber". Two identical chips side by
          // side looks like a bug, so the tags are deduplicated on the rendered
          // string rather than on the slug.
          const tags = Array.from(
            new Map(
              [...(p.categories ?? []), p.growthHabit]
                .filter(Boolean)
                .map((slug) => [term(slug as string), slug as string])
            )
          );
          return (
            <Enter key={p.id} index={i} style={s.cell}>
              <View style={s.card}>
                <PressScale onPress={() => onOpen(p)} accessibilityRole="button">
                  <View style={[s.bench, { backgroundColor: tintFor(p.id) }]}>
                    <PottedPlant plantId={p.id} width={92} phase={i} />
                  </View>
                  <View style={s.names}>
                    <Text style={{ ...scale.heading, color: colour.text }}>{name}</Text>
                    {!!alt && alt !== name && (
                      <Text style={{ ...scale.small, color: colour.text2 }}>{alt}</Text>
                    )}
                    <Text style={{ ...scale.caption, color: colour.textFaint, fontStyle: 'italic' }}>
                      {p.scientificName}
                    </Text>
                  </View>
                </PressScale>

                <View style={s.pills}>
                  {tags.map(([label, slug]) => (
                    <Pill key={slug} tone={slug === p.growthHabit ? 'neutral' : 'marigold'}>
                      {label}
                    </Pill>
                  ))}
                </View>

                {/* The label names the plant. A generic "Add a plant" on every
                    card is a run of indistinguishable controls to a screen
                    reader moving button to button. */}
                <View style={s.action}>
                  <Button
                    small
                    label={added ? t.alreadyAdded : t.addNamed(name)}
                    onPress={() => onAdd(p)}
                    variant={added ? 'quiet' : 'primary'}
                    disabled={added}
                    icon={added ? 'check' : 'plus'}
                  />
                </View>
              </View>
            </Enter>
          );
        })}
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colour.bg },
  scroll: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: space.gapCard,
    paddingHorizontal: space.padScreen,
    paddingBottom: space.xxl,
  },
  fullRow: { width: '100%' },
  // Two columns. The cap keeps an odd card out at the end from filling the row.
  cell: { flexGrow: 1, flexBasis: '45%', maxWidth: '48.6%' },
  card: {
    flex: 1,
    backgroundColor: colour.surface,
    borderRadius: radius.card,
    overflow: 'hidden',
    gap: space.sm,
    paddingBottom: space.md,
  },
  bench: { alignItems: 'center', paddingTop: space.md },
  names: { paddingHorizontal: space.md, paddingTop: space.sm },
  pills: { flexDirection: 'row', gap: space.xs, flexWrap: 'wrap', paddingHorizontal: space.md },
  // Pushed to the foot, so buttons line up across a row whatever the names do.
  action: { marginTop: 'auto', paddingHorizontal: space.md, paddingTop: space.xs },
});
