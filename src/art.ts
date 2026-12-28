import type { ImageSourcePropType } from 'react-native';

/**
 * Raster art — the brand mark and the plant illustrations.
 *
 * UI iconography no longer lives here. It moved to `src/icons.ts` and
 * `@expo/vector-icons` on 2026-08-18, which means `assets/icons/*.png` and
 * `tools/gen-icons.py` are unreferenced and can be deleted.
 *
 * ## On the plant pictures
 *
 * The repo has no photography and no licence to any, so plants get generated
 * vector illustrations rather than empty grey slots. Plant Detail labels the
 * drawing "Illustration" so nothing implies a photograph of the user's own
 * plant.
 *
 * **This file is the single swap point.** Real licensed photographs replace the
 * map below and nothing else in the app changes.
 *
 * The illustrations themselves are authored in `tools/gen-plants.py` — Python
 * that writes SVG and rasterises it with cairosvg. Edit the Python and re-run
 * `npm run art`; never touch a PNG directly, because the next person to run the
 * generator will silently overwrite it.
 */

export const plantArt: Record<string, ImageSourcePropType> = {
  rosa: require('../assets/plants/rosa.webp'),
  'jasminum-sambac': require('../assets/plants/jasminum-sambac.webp'),
  'bougainvillea-glabra': require('../assets/plants/bougainvillea-glabra.webp'),
  'gerbera-jamesonii': require('../assets/plants/gerbera-jamesonii.webp'),
  'adenium-obesum': require('../assets/plants/adenium-obesum.webp'),
};

const generic = require('../assets/plants/generic.webp') as ImageSourcePropType;

/** A plant's illustration, falling back to the generic one for any new record. */
export const artFor = (plantId: string): ImageSourcePropType => plantArt[plantId] ?? generic;

export const appMark = require('../assets/icon.png') as ImageSourcePropType;
