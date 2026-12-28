import React from 'react';
import { Image, StyleSheet, View, type ImageSourcePropType } from 'react-native';
import { Breeze } from '../motion';

/**
 * Potted plants, painted by `tools/art/scenery.mjs` in three layers of foliage
 * over a pot. Each layer catches the wind a moment after the one in front of it.
 *
 * To add a plant, draw it in `tools/art/plants.mjs`, run `npm run art:scenery`
 * and list its layers here. Until then it stands as a leafy, flowerless pot,
 * which claims nothing about the plant.
 */
type Layers = { pot: ImageSourcePropType; back: ImageSourcePropType; mid: ImageSourcePropType; front: ImageSourcePropType };

const PLANT_LAYERS: Record<string, Layers> = {
  rosa: {
    pot: require('../../assets/scenery/plants/rosa-pot.webp'),
    back: require('../../assets/scenery/plants/rosa-back.webp'),
    mid: require('../../assets/scenery/plants/rosa-mid.webp'),
    front: require('../../assets/scenery/plants/rosa-front.webp'),
  },
  'jasminum-sambac': {
    pot: require('../../assets/scenery/plants/jasminum-sambac-pot.webp'),
    back: require('../../assets/scenery/plants/jasminum-sambac-back.webp'),
    mid: require('../../assets/scenery/plants/jasminum-sambac-mid.webp'),
    front: require('../../assets/scenery/plants/jasminum-sambac-front.webp'),
  },
  'bougainvillea-glabra': {
    pot: require('../../assets/scenery/plants/bougainvillea-glabra-pot.webp'),
    back: require('../../assets/scenery/plants/bougainvillea-glabra-back.webp'),
    mid: require('../../assets/scenery/plants/bougainvillea-glabra-mid.webp'),
    front: require('../../assets/scenery/plants/bougainvillea-glabra-front.webp'),
  },
  'gerbera-jamesonii': {
    pot: require('../../assets/scenery/plants/gerbera-jamesonii-pot.webp'),
    back: require('../../assets/scenery/plants/gerbera-jamesonii-back.webp'),
    mid: require('../../assets/scenery/plants/gerbera-jamesonii-mid.webp'),
    front: require('../../assets/scenery/plants/gerbera-jamesonii-front.webp'),
  },
  'adenium-obesum': {
    pot: require('../../assets/scenery/plants/adenium-obesum-pot.webp'),
    back: require('../../assets/scenery/plants/adenium-obesum-back.webp'),
    mid: require('../../assets/scenery/plants/adenium-obesum-mid.webp'),
    front: require('../../assets/scenery/plants/adenium-obesum-front.webp'),
  },
};

const LEAFY: Layers = {
  pot: require('../../assets/scenery/plants/generic-pot.webp'),
  back: require('../../assets/scenery/plants/generic-back.webp'),
  mid: require('../../assets/scenery/plants/generic-mid.webp'),
  front: require('../../assets/scenery/plants/generic-front.webp'),
};

/** The paintings are 144 × 180, with the stem meeting the soil at (72, 122). */
const RATIO = 180 / 144;
const PIVOT = '50% 67.8%';

/** A plant's height at a given width. */
export const plantHeight = (width: number) => width * RATIO;

const Layer = ({ source }: { source: ImageSourcePropType }) => (
  <Image source={source} style={s.layer} resizeMode="contain" fadeDuration={0} />
);

/**
 * One potted plant. Decorative: whatever it stands for is always named in text
 * next to it, or in the label of the button that wraps it.
 */
export const PottedPlant = ({
  plantId,
  width = 90,
  phase = 0,
}: {
  plantId: string;
  width?: number;
  /** Place in a row. Each plant bends a little after the one before it. */
  phase?: number;
}) => {
  const { pot, back, mid, front } = PLANT_LAYERS[plantId] ?? LEAFY;
  const at = 1 - ((phase * 0.09) % 1);
  return (
    <View
      style={{ width, height: plantHeight(width) }}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Layer source={pot} />
      <Breeze style={StyleSheet.absoluteFill} origin={PIVOT} degrees={2.6} phase={at - 0.07}><Layer source={back} /></Breeze>
      <Breeze style={StyleSheet.absoluteFill} origin={PIVOT} degrees={1.9} phase={at - 0.035}><Layer source={mid} /></Breeze>
      <Breeze style={StyleSheet.absoluteFill} origin={PIVOT} degrees={2.9} phase={at}><Layer source={front} /></Breeze>
    </View>
  );
};

const s = StyleSheet.create({
  layer: { position: 'absolute', width: '100%', height: '100%' },
});
