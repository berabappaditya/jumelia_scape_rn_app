import React from 'react';
import { Image, type ImageSourcePropType } from 'react-native';
import type { ItemName } from '../../content/compost';

/**
 * The things that go into a compost, painted by `tools/art/larder.mjs`.
 *
 * Used in two places on purpose: large in the "what you need" grid and small as
 * they fall into the pot. Meeting the same picture twice is what lets a reader
 * follow the steps without reading ingredient names.
 */
const ART: Record<ItemName, ImageSourcePropType> = {
  dryLeaf: require('../../../assets/compost/item-dryLeaf.webp'),
  greenLeaf: require('../../../assets/compost/item-greenLeaf.webp'),
  peel: require('../../../assets/compost/item-peel.webp'),
  eggshell: require('../../../assets/compost/item-eggshell.webp'),
  paper: require('../../../assets/compost/item-paper.webp'),
  cocopeat: require('../../../assets/compost/item-cocopeat.webp'),
  soil: require('../../../assets/compost/item-soil.webp'),
  compost: require('../../../assets/compost/item-compost.webp'),
  dung: require('../../../assets/compost/item-dung.webp'),
  urine: require('../../../assets/compost/item-urine.webp'),
  ghee: require('../../../assets/compost/item-ghee.webp'),
  milk: require('../../../assets/compost/item-milk.webp'),
  curd: require('../../../assets/compost/item-curd.webp'),
  coconut: require('../../../assets/compost/item-coconut.webp'),
  jaggery: require('../../../assets/compost/item-jaggery.webp'),
  banana: require('../../../assets/compost/item-banana.webp'),
  besan: require('../../../assets/compost/item-besan.webp'),
  khali: require('../../../assets/compost/item-khali.webp'),
  water: require('../../../assets/compost/item-water.webp'),
  worm: require('../../../assets/compost/item-worm.webp'),
  meat: require('../../../assets/compost/item-meat.webp'),
  oil: require('../../../assets/compost/item-oil.webp'),
  citrus: require('../../../assets/compost/item-citrus.webp'),
  plastic: require('../../../assets/compost/item-plastic.webp'),
  sickLeaf: require('../../../assets/compost/item-sickLeaf.webp'),
  feed: require('../../../assets/compost/item-feed.webp'),
};

export const ItemArt = ({ name, size = 48 }: { name: ItemName; size?: number }) => (
  <Image source={ART[name]} style={{ width: size, height: size }} fadeDuration={0} />
);
