import React from 'react';
import { Circle, G, Path } from 'react-native-svg';
import { ink } from './palette';
import { fall, nudge, pulse, sway, type Piece, type SceneLayer } from './motion';
import { SHORT, type PlantKind } from './plants';
import { breeze, move, p, potAt, potted, still } from './stage';
import { SPRITES, type SpriteName } from './sprites';

/**
 * Close-ups of what is wrong.
 *
 * Someone with a sick plant does not know the word "chlorosis" and cannot find it
 * in a list. They can match a picture. Each of these exaggerates the one feature
 * that separates it from its look-alikes, and what crawls, crawls.
 */
export type SymptomPic =
  | 'lowerYellow' | 'veins' | 'oldVeins' | 'spots' | 'mildew' | 'crispEdge' | 'webbing' | 'aphids' | 'mealybug' | 'whitefly'
  | 'chewed' | 'blackTip' | 'thrips' | 'budBorer' | 'softBase' | 'crownRot' | 'leafDrop' | 'bractDrop' | 'noFlowers' | 'wrinkled'
  | 'sucker' | 'waterShoot' | 'stretched';

const pale = still(p('bg-pale', 0, 0));
const garden = still(p('bg-warm', 0, 0));

type LeafState = 'healthy' | 'new' | 'old' | 'edge' | 'spots' | 'mildew' | 'stipple' | 'chewed';
/** The plant's own leaf where one is painted, else the closest thing to a plain leaf. */
const leafSprite = (plant: PlantKind, state: LeafState): SpriteName => {
  const own = `leaf-${SHORT[plant]}-${state}`;
  if (own in SPRITES) return own as SpriteName;
  const any = `leaf-bougainvillea-${state}`;
  return any in SPRITES ? (any as SpriteName) : 'leaf-bougainvillea-healthy';
};
const bigLeaf = (plant: PlantKind, state: LeafState): SceneLayer => move(sway([112, 200], 1.3), p(leafSprite(plant, state), 112, 194, 1.08, { r: 32 }));

const shoot = (plant: PlantKind): Piece[] => {
  const kind = SHORT[plant];
  const sprite = `shoot-${kind}`;
  const top = kind === 'gerbera' ? p('flower-gerbera', 158, 44, 0.9) : p(`bud-${kind === 'jasmine' ? 'jasmine' : kind}` as SpriteName, 162, 60, 1.35);
  return [p(sprite in SPRITES ? (sprite as SpriteName) : 'shoot-rose', 160, 134, 1.02), top];
};

export function symptomLayers(pic: SymptomPic, plant: PlantKind): SceneLayer[] {
  const kind = SHORT[plant];
  const base = potAt(plant, 160, 1.14, 206);
  switch (pic) {
    case 'lowerYellow': {
      const own = `${kind}-yellowing`;
      return own in SPRITES
        ? [garden, still(base.piece), move(sway([160, base.y], 1), p(own as SpriteName, 160, base.y, 1.2))]
        : [garden, ...potted(plant, 'droop', 160, 1.14)];
    }
    case 'veins':
      return [pale, bigLeaf(plant, 'new')];
    case 'oldVeins':
      return [pale, bigLeaf(plant, 'old')];
    case 'spots':
      return [pale, bigLeaf(plant, 'spots')];
    case 'mildew':
      return [pale, bigLeaf(plant, 'mildew')];
    case 'crispEdge':
      return [pale, bigLeaf(plant, 'edge')];
    case 'webbing':
      return [
        still(p('bg-close', 0, 0)),
        bigLeaf(plant, 'stipple'),
        still(p('web', 168, 128, 1.1)),
        ...[[158, 120], [186, 92], [150, 152], [204, 128], [226, 78]].map(([x, y], i) => move(nudge(i % 2 ? 9 : -7, i % 3 ? -8 : 6, 1), p('mite', x, y, 0.92, { r: i * 40 }))),
      ];
    case 'aphids':
      return [
        still(p('bg-close', 0, 0)),
        still(...shoot(plant)),
        ...[[156, 74], [165, 82], [154, 90], [167, 97], [157, 105], [165, 114], [154, 121], [166, 130], [172, 72], [150, 81]].map(([x, y], i) => move(nudge(i % 2 ? 1.6 : -1.4, i % 3 ? 1.6 : -1.4, 1 + (i % 3)), p('aphid', x, y, 0.95, { r: -90 + (i % 5) * 28 }))),
      ];
    case 'mealybug':
      return [
        still(p('bg-close', 0, 0)),
        still(...shoot(plant), p('cotton', 152, 158, 1.1), p('cotton', 170, 116, 0.95), p('cotton', 166, 78, 0.8)),
        ...[[150, 152], [162, 162], [172, 118], [160, 110], [170, 80], [156, 86], [148, 170]].map(([x, y], i) => move(nudge(i % 2 ? 1.4 : -1.4, 1, 1), p('mealybug', x, y, 0.95, { r: i * 34 }))),
      ];
    case 'whitefly':
      return [
        still(p('bg-close', 0, 0)),
        bigLeaf(plant, 'healthy'),
        ...[[214, 54], [246, 84], [226, 116], [272, 56], [264, 124], [196, 34], [172, 96], [142, 122], [186, 74]].map(([x, y], i) => move(i > 5 ? nudge(1, 1, 1) : nudge((i % 2 ? 1 : -1) * (12 + i * 2), -12 + i * 3, 2 + (i % 2)), p('whitefly', x, y, 1.05, { r: i * 40 }))),
      ];
    case 'chewed':
      return [still(p('bg-close', 0, 0)), bigLeaf(plant, 'chewed'), move(nudge(12, -8, 1), p('caterpillar', 160, 128, 0.92, { r: -48 }))];
    case 'blackTip':
      return [still(p('bg-close', 0, 0), p('trouble-black-tip', 0, 0))];
    case 'thrips':
      return [
        still(p('bg-close', 0, 0), p('trouble-thrips', 0, 0)),
        ...[[126, 74], [192, 116], [150, 142], [184, 56], [118, 112]].map(([x, y], i) => move(nudge(i % 2 ? 9 : -9, i % 3 ? 5 : -5, 1), p('thrip', x, y, 1.05, { r: i * 50 }))),
      ];
    case 'budBorer':
      return [still(p('bg-close', 0, 0), p('trouble-bud-borer', 0, 0)), move(nudge(8, 1, 2), p('caterpillar', 210, 94, 0.66, { r: -6 }))];
    case 'softBase':
      return [pale, still(p(plant === 'adenium-obesum' ? 'trouble-soft-caudex' : 'trouble-soft-stem', 0, 0))];
    case 'crownRot':
      return [pale, still(p('trouble-crown', 0, 0))];
    case 'wrinkled':
      return [pale, still(p('trouble-wrinkled', 0, 0))];
    case 'leafDrop':
      return [
        garden,
        ...potted(plant, 'bare', 160, 1.14),
        still(...[[62, 206, 80], [92, 212, -70], [232, 210, 76], [256, 204, -80], [284, 212, 60]].map(([x, y, r], i) => p(i % 2 ? 'leaf-fallen' : 'leaf-green', x, y, 1.05, { r }))),
        ...[112, 150, 192, 218].map((x, i) => move(fall(120, { from: i * 0.06, to: 0.8 + i * 0.06, n: 2, dx: i % 2 ? 18 : -18 }), p(i % 2 ? 'leaf-fallen' : 'leaf-green', x, 70 + (i % 2) * 14, 0.95, { r: i * 80 }))),
      ];
    case 'bractDrop':
      return [
        garden,
        ...potted(plant, 'bud', 160, 1.14),
        still(...[[58, 206, 80], [84, 213, -70], [112, 209, 30], [214, 212, 76], [238, 206, -80], [264, 212, 60], [290, 205, 20]].map(([x, y, r]) => p('bract', x, y, 1.1, { r }))),
        ...[100, 142, 186, 222].map((x, i) => move(fall(124, { from: i * 0.06, to: 0.8 + i * 0.06, n: 2, dx: i % 2 ? 22 : -22 }), p('bract', x, 66 + (i % 2) * 16, 1.05, { r: i * 80 }))),
      ];
    case 'noFlowers':
      return [
        garden,
        ...potted(plant, 'leafy', 144, 1.14),
        still(p(`flower-${kind}` as SpriteName, 262, 58, 0.72)),
        { ink: <G><Circle cx={262} cy={58} r={36} fill="none" stroke="#fff" strokeWidth={10} opacity={0.7} /><Circle cx={262} cy={58} r={36} fill="none" stroke={ink.bad} strokeWidth={5.5} /><Path d="M237 33 L287 83" stroke={ink.bad} strokeWidth={5.5} strokeLinecap="round" /></G>, track: pulse([262, 58], 0.04) },
      ];
    case 'stretched':
      return [garden, still(base.piece), move(sway([160, base.y], 2.2), p('stretched', 160, base.y, 1.16))];
    case 'sucker':
    case 'waterShoot': {
      const caudex = plant === 'adenium-obesum';
      const riser: SpriteName = caudex ? 'riser-adenium' : plant === 'rosa' ? 'riser-rose' : 'riser-bougainvillea';
      return [
        garden,
        still(base.piece),
        move(sway([172, base.y], 2.2, 0.3), p(riser, caudex ? 178 : 170, base.y - (caudex ? 12 : 0), 1.02, { r: 10 })),
        ...breeze(plant, pic === 'sucker' ? 'bloom' : 'leafy', 150, base.y, 1),
      ];
    }
  }
}
