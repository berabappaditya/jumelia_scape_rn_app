import type { SpriteName } from './sprites';

export type PlantKind = 'rosa' | 'bougainvillea-glabra' | 'gerbera-jamesonii' | 'jasminum-sambac' | 'adenium-obesum';

export type Stage =
  | 'bloom'
  | 'bud'
  | 'leafy'
  /** After the prune: bare framework only. */
  | 'bare'
  /** After the prune, new shoots breaking. */
  | 'shoots'
  | 'droop';

type Short = 'rose' | 'bougainvillea' | 'gerbera' | 'jasmine' | 'adenium';

/** The plant's name in the sprite list. */
export const SHORT: Record<PlantKind, Short> = {
  rosa: 'rose',
  'bougainvillea-glabra': 'bougainvillea',
  'gerbera-jamesonii': 'gerbera',
  'jasminum-sambac': 'jasmine',
  'adenium-obesum': 'adenium',
};

export const POT_FOR: Record<PlantKind, { sprite: SpriteName; base: number }> = {
  rosa: { sprite: 'pot-terracotta', base: 56 },
  'gerbera-jamesonii': { sprite: 'pot-terracotta', base: 56 },
  'jasminum-sambac': { sprite: 'pot-glazed', base: 57 },
  'bougainvillea-glabra': { sprite: 'pot-bowl', base: 49 },
  'adenium-obesum': { sprite: 'pot-bowl', base: 49 },
};
