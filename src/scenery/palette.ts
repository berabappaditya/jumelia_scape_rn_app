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
 * The top of each ritu's sky, matching the paintings in `tools/art/city.mjs`. It
 * fills whatever a tall scene leaves above them.
 *
 * Every sky is light enough for dark text, including the monsoon, so the title
 * drawn over a scene keeps one ink colour and always clears 4.5:1.
 */
export const SKY: Record<Ritu, string> = {
  vasant: '#8fd0ea',
  grishma: '#ffc766',
  varsha: '#a4bcc8',
  sharad: '#5fb9ea',
  hemant: '#f7b98c',
  shishir: '#a9cdea',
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
