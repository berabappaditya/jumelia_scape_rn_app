import type { ImageSourcePropType } from 'react-native';
import { artFor } from '../art';
import type { Product } from './catalogue';

/**
 * Shop pictures. Tools are drawn in `tools/art/tools.mjs`; plants reuse the
 * illustration of the plant record they belong to. Real product photographs
 * replace the map below and nothing else changes.
 */
const toolArt: Record<string, ImageSourcePropType> = {
  secateurs: require('../../assets/shop/secateurs.webp'),
  trowel: require('../../assets/shop/trowel.webp'),
  'hand-fork': require('../../assets/shop/hand-fork.webp'),
  'watering-can': require('../../assets/shop/watering-can.webp'),
  sprayer: require('../../assets/shop/sprayer.webp'),
  gloves: require('../../assets/shop/gloves.webp'),
};

export const productArt = (p: Product): ImageSourcePropType =>
  toolArt[p.id] ?? artFor(p.plantId ?? 'generic');
