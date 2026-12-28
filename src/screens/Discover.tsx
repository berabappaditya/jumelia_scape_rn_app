import React from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { colour, space } from '../theme';
import { useLang } from '../i18n';
import { plants, primaryName, secondaryName, type Plant } from '../content';
import { Pill, Button, AppHeader } from '../components/ui';
import { PlantCard } from '../components/garden';
import { CompostEntry } from '../components/compost/CompostEntry';

/**
 * Discover — the catalogue.
 *
 * Ordered by how much of the record is actually authored, not alphabetically.
 * Alphabetical would put our thinnest record first, which misrepresents the
 * catalogue to someone forming a first impression.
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
  const inGarden = new Set(garden.map((g) => g.id));

  return (
    <View style={s.screen}>
      <AppHeader title={t.catalogue} subtitle={t.catalogueBody} />

      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
        <CompostEntry onPress={onOpenCompost} />
        {plants.map((p) => {
          const added = inGarden.has(p.id);
          const name = primaryName(p, lang);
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
            <PlantCard
              key={p.id}
              plantId={p.id}
              name={name}
              vernacular={secondaryName(p, lang)}
              botanical={p.scientificName}
              onOpen={() => onOpen(p)}
              footer={
                <View style={s.footer}>
                  <View style={s.pills}>
                    {tags.map(([label, slug]) => (
                      <Pill key={slug} tone={slug === p.growthHabit ? 'neutral' : 'primary'}>
                        {label}
                      </Pill>
                    ))}
                  </View>

                  {/* The label names the plant.

                      It used to read "Add a plant" on every card — the generic
                      screen-level string reused as a per-item action. On a list
                      of four cards that is four identical buttons, and to a
                      screen reader moving button to button it is four
                      indistinguishable controls. */}
                  <Button
                    label={added ? t.alreadyAdded : t.addNamed(name)}
                    onPress={() => onAdd(p)}
                    variant={added ? 'quiet' : 'primary'}
                    disabled={added}
                    icon={added ? 'check' : 'plus'}
                  />
                </View>
              }
            />
          );
        })}
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colour.bg },
  scroll: { paddingHorizontal: space.padScreen, paddingBottom: space.xxl, gap: space.gapCard },
  footer: { gap: space.md },
  pills: { flexDirection: 'row', gap: space.sm, flexWrap: 'wrap' },
});
