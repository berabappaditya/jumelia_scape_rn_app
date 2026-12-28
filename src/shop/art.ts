import type { ImageSourcePropType } from 'react-native';
import { artFor } from '../art';
import type { Product } from './catalogue';

/**
 * Shop pictures. Tools are drawn in `tools/gen-shop.py`; plants reuse the
 * illustration of the plant record they belong to. Real product photographs
 * replace the map below and nothing else changes.
 */
const toolArt: Record<string, ImageSourcePropType> = {
  secateurs: require('../../assets/shop/secateurs.png'),
  trowel: require('../../assets/shop/trowel.png'),
  'hand-fork': require('../../assets/shop/hand-fork.png'),
  'watering-can': require('../../assets/shop/watering-can.png'),
  sprayer: require('../../assets/shop/sprayer.png'),
  gloves: require('../../assets/shop/gloves.png'),
};

export const productArt = (p: Product): ImageSourcePropType =>
  toolArt[p.id] ?? artFor(p.plantId ?? 'generic');
