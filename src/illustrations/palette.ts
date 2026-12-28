import { colour } from '../theme';

/**
 * Illustration colours.
 *
 * `theme.ts` limits the interface to eight colours. A drawing of a magenta
 * bougainvillea, blue water or wet soil cannot live inside that, so illustration
 * has its own set, the same documented exception `tools/gen-plants.py` makes.
 * Nothing here is exported to the UI layer.
 */
export const ink = {
  outline: colour.forest,
  leaf: colour.sage,
  leafDeep: colour.sageDeep,
  leafLight: colour.sageLight,
  leafYellow: '#E0C060',
  leafBrown: '#A8794A',
  stem: '#54784A',
  wood: '#8A6B4C',
  woodDark: '#6E5238',

  pot: '#CC6D4C',
  potLight: '#DE8A6A',
  potDeep: '#A9502F',
  soil: '#6B4F38',
  soilWet: '#4B3626',
  soilDry: '#A58662',
  root: '#EAD9BD',

  sky: '#E3EFF0',
  skyWarm: '#FBEBD6',
  skyRain: '#D3DFE4',
  skyMorning: '#FCE9DC',
  mint: '#E6F0E3',
  floor: '#E4D9CA',
  floorDeep: '#D3C5B2',

  sun: '#F2B441',
  sunLight: '#F9D98C',
  water: '#4E9DB8',
  waterLight: '#A9D4E0',
  can: '#5B8E99',
  canDeep: '#437079',
  steel: '#B9C2C4',
  steelDeep: '#7F8B8E',
  skin: '#BC8058',
  skinDeep: '#9C6442',
  sleeve: '#E7B04C',
  brick: '#B8654A',
  paper: '#FFFDF8',
  good: colour.sageDeep,
  bad: colour.terracotta,

  bone: '#F1E9D8',
  cake: '#C99A3E',

  rose: '#DB6470',
  roseDeep: '#AF3F4E',
  roseLight: '#F0A0A5',
  bract: '#C2497B',
  bractDeep: '#96305B',
  bractLight: '#DE7FA5',
  gerbera: '#E56B3F',
  gerberaDeep: '#B94A26',
  gerberaDisc: '#4A3524',
  jasmine: '#FFFFFF',
  jasmineShade: '#E3E4D3',
  adenium: '#DD5F86',
  adeniumDeep: '#B03A62',
  adeniumThroat: '#FBE6CF',
  caudex: '#C2AB8B',
  caudexShade: '#9A8363',
} as const;

/** What each potting ingredient looks like in the bucket. */
export const MATERIAL: Record<string, { fill: string; speck: string }> = {
  compost: { fill: '#54402E', speck: '#7B6147' },
  vermicompost: { fill: '#54402E', speck: '#7B6147' },
  'garden-soil': { fill: '#8F6843', speck: '#A98058' },
  'river-sand': { fill: '#DBC08C', speck: '#BFA06A' },
  cocopeat: { fill: '#B5763F', speck: '#D39A62' },
  cinder: { fill: '#8C8A86', speck: '#5F5D5A' },
  'bone-meal': { fill: '#EFE6D2', speck: '#CDBF9F' },
};
