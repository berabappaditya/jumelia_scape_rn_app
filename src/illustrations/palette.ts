import { colour } from '../theme';

/**
 * Colours for labels, ticks and cut lines.
 *
 * Only for the line work laid over a picture. The paint itself gets its colours
 * where it is drawn, in `tools/art/lessons/`.
 */
export const ink = {
  outline: colour.forest,
  sun: '#F2B441',
  paper: '#FFFDF8',
  good: colour.sageDeep,
  bad: colour.terracotta,
} as const;
