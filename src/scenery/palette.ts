import type { Ritu } from '../components/garden';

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
