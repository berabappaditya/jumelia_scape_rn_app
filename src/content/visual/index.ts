import type { VisualGuide } from './types';
import rosa from './rosa';
import bougainvillea from './bougainvillea';
import gerbera from './gerbera';
import jasmine from './jasmine';
import adenium from './adenium';

export type { BloomCheck, Lesson, LessonKey, Month, Step, Symptom, Variety, VisualGuide } from './types';

const GUIDES: VisualGuide[] = [rosa, bougainvillea, gerbera, jasmine, adenium];

/** Undefined for a plant with no picture guide yet; the written guide still shows. */
export const visualGuideFor = (plantId: string): VisualGuide | undefined => GUIDES.find((g) => g.plant === plantId);
