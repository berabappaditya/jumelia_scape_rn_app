import type { Ritu } from '../components/garden';

/**
 * Colours for the drawn scenes: skies, foliage, pots and flowers.
 *
 * The interface palette in `theme.ts` stays small on purpose. A drawing cannot:
 * a bougainvillea is magenta and a monsoon sky is grey. These are for
 * illustration only and are never used for text, buttons or states.
 */
export const ink = {
  leafDeep: '#2F6B3F',
  leaf: '#4C9A57',
  leafLight: '#8CC27A',
  stem: '#3C7A46',
  forest: '#17402A',

  terracotta: '#CF6A45',
  terracottaDeep: '#A94C2C',
  terracottaLight: '#E68F68',
  soil: '#5B4030',
  chalk: '#FFF6E6',

  marigold: '#F6A821',
  marigoldDeep: '#DB7C12',
  sun: '#FFC845',

  rose: '#E2647A',
  roseDeep: '#B53A55',
  magenta: '#CF3F82',
  magentaDeep: '#9C2461',
  coral: '#EC6F45',
  coralDeep: '#C04A24',
  disc: '#4A3524',
  adenium: '#EC6A94',
  adeniumDeep: '#C43D6D',
  caudex: '#C9AE8B',
  caudexShade: '#9D8460',

  glaze: '#2F7F96',
  glazeDeep: '#1F5F73',
  cement: '#C9C3B6',
  cementDeep: '#A39C8D',

  water: '#4BA3C7',
  waterLight: '#A9DAEA',
  white: '#FFFFFF',
} as const;

/**
 * The look of each ritu.
 *
 * Every sky is light enough for dark text, including the monsoon, so the title
 * drawn over a scene keeps one ink colour and always clears 4.5:1.
 */
export type SceneTone = {
  skyTop: string;
  skyBottom: string;
  sun: string;
  /** Far roofline, then the nearer one. */
  far: string;
  near: string;
  cloud: string;
  cloudOpacity: number;
};

export const SCENE: Record<Ritu, SceneTone> = {
  vasant: {
    skyTop: '#CDEBF0', skyBottom: '#FFF0D2', sun: '#FFD35C',
    far: '#C8DDBB', near: '#93BF8B', cloud: '#FFFFFF', cloudOpacity: 0.85,
  },
  grishma: {
    skyTop: '#FFDD91', skyBottom: '#FFF1CC', sun: '#FF9F2E',
    far: '#F1C58A', near: '#DDA061', cloud: '#FFF9EA', cloudOpacity: 0.6,
  },
  varsha: {
    skyTop: '#B3C9D2', skyBottom: '#DCE8E3', sun: '#EFF3E4',
    far: '#9FB9B8', near: '#6C9A85', cloud: '#8FA9B5', cloudOpacity: 0.9,
  },
  sharad: {
    skyTop: '#A9DCF2', skyBottom: '#E9F6EC', sun: '#FFD35C',
    far: '#B9D9C4', near: '#7FB58C', cloud: '#FFFFFF', cloudOpacity: 1,
  },
  hemant: {
    skyTop: '#FAD6B4', skyBottom: '#FFF0D8', sun: '#FFB547',
    far: '#E3C6A6', near: '#A9B98A', cloud: '#FFFAF1', cloudOpacity: 0.8,
  },
  shishir: {
    skyTop: '#C5DDF0', skyBottom: '#F7ECEA', sun: '#FFDD8A',
    far: '#C3CFDB', near: '#92AFA5', cloud: '#FFFFFF', cloudOpacity: 0.8,
  },
};

/** The soft colour behind each plant, picked to set off its flowers. */
const PLANT_TINT: Record<string, string> = {
  rosa: '#FCE3E4',
  'jasminum-sambac': '#D5EBD3',
  'bougainvillea-glabra': '#FBDDEA',
  'gerbera-jamesonii': '#FFE6BF',
  'adenium-obesum': '#D3EBF0',
};

export const tintFor = (plantId: string) => PLANT_TINT[plantId] ?? '#E2EFD6';
