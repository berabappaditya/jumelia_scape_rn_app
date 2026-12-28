import React from 'react';
import { POT_FOR, SHORT, type PlantKind, type Stage } from './plants';
import { sway, type Piece, type SceneLayer, type Track } from './motion';
import type { SpriteName } from './sprites';

/** What scenes are set with: a backdrop, a pot on the floor, a plant that moves in the wind. */

export const p = (sprite: SpriteName, x: number, y: number, s = 1, more: Partial<Piece> = {}): Piece => ({ sprite, x, y, s, ...more });
export const bg = (name: 'day' | 'warm' | 'morning' | 'rain' | 'heat' | 'night' | 'close' | 'pale' | 'split'): SceneLayer => ({ pieces: [p(`bg-${name}`, 0, 0)] });
export const still = (...pieces: Piece[]): SceneLayer => ({ pieces });
export const draw = (node: React.ReactNode, track?: Track): SceneLayer => ({ ink: node, track });
export const move = (track: Track, ...pieces: Piece[]): SceneLayer => ({ pieces, track });

/** Where pots stand. */
export const FLOOR = 201;

export const figure = (plant: PlantKind, stage: Stage, x: number, y: number, s = 1, more: Partial<Piece> = {}): Piece[] => [
  p(`${SHORT[plant]}-${stage}-back`, x, y, s, more),
  p(`${SHORT[plant]}-${stage}-front`, x, y, s, more),
];
/** The plant with its near and far branches leaning at different moments. */
export const breeze = (plant: PlantKind, stage: Stage, x: number, y: number, s = 1, deg = 1.1): SceneLayer[] => {
  // A caudex does not lean. Its branches are the back layer.
  const front = plant === 'adenium-obesum' ? 0 : deg;
  const [far, near] = figure(plant, stage, x, y, s);
  return [move(sway([x, y - (front ? 0 : 34 * s)], deg, 0.2), far), front ? move(sway([x, y], front * 0.7), near) : still(near)];
};
export const potAt = (plant: PlantKind, x: number, s: number, floor = FLOOR): { y: number; piece: Piece } => {
  const { sprite, base } = POT_FOR[plant];
  const y = floor - base * s;
  return { y, piece: p(sprite, x, y, s) };
};
export const potted = (plant: PlantKind, stage: Stage, x: number, s: number, { floor = FLOOR, deg = 1.1 } = {}): SceneLayer[] => {
  const pot = potAt(plant, x, s, floor);
  return [still(pot.piece), ...breeze(plant, stage, x, pot.y, s, deg)];
};
