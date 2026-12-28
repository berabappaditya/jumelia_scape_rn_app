import React, { useMemo, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { colour, radius, space, typeFor } from '../theme';
import { useLang } from '../i18n';
import type { Variety } from '../content/visual';
import { SPRITES } from '../illustrations/sprites';
import { Head, makeStyles as shared } from './pictureLook';

type Filter = 'all' | Variety['tags'][number];

/** Named varieties, each drawn in its own colours, narrowed by what the reader wants. */
export function VarietyPicker({ varieties }: { varieties: Variety[] }) {
  const { t, L, lang } = useLang();
  const scale = typeFor(lang);
  const c = useMemo(() => shared(scale), [scale]);
  const s = useMemo(() => makeStyles(scale), [scale]);
  const [filter, setFilter] = useState<Filter>('all');
  const shown = varieties.filter((v) => filter === 'all' || v.tags.includes(filter));

  return (
    <View style={{ gap: space.md }}>
      <Head title={t.picVarTitle} intro={t.picVarIntro} />
      <View style={s.filters} accessibilityRole="radiogroup">
        {(['all', 'pot', 'two', 'leaf'] as const).map((f) => (
          <Pressable
            key={f}
            onPress={() => setFilter(f)}
            accessibilityRole="radio"
            accessibilityState={{ checked: filter === f }}
            style={[s.filter, filter === f && { backgroundColor: colour.primary }]}
          >
            <Text style={[s.filterText, filter === f && { color: colour.primaryFg }]}>{f === 'all' ? t.picVarAll : t.picVarTag[f]}</Text>
          </Pressable>
        ))}
      </View>
      <View style={c.grid}>
        {shown.map((v) => {
          const { src, box } = SPRITES[v.art];
          return (
            <View key={v.name} style={[c.tile, c.half]}>
              <View style={s.art}>
                <Image source={src} resizeMode="contain" fadeDuration={0} accessible={false} style={{ height: 118, aspectRatio: box[2] / box[3] }} />
              </View>
              <View style={c.tileText}>
                <Text style={c.tileTitle}>{v.name}</Text>
                <Text style={c.steps}>{L(v.note)}</Text>
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const makeStyles = (scale: ReturnType<typeof typeFor>) =>
  StyleSheet.create({
    filters: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
    filter: { minHeight: space.touchMin, justifyContent: 'center', paddingHorizontal: space.lg, borderRadius: radius.card, backgroundColor: colour.surface },
    filterText: { ...scale.bodyStrong, color: colour.text },
    art: { alignItems: 'center', justifyContent: 'center', paddingVertical: space.md, backgroundColor: '#EAF1DA' },
  });
