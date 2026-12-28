/** Each plant at each stage, in two depths, so its branches can move apart in the wind. */
import { PLANTS, plant } from '../plants.mjs';
import { sprite } from './sprite.mjs';

export const STAGES = ['bloom', 'bud', 'leafy', 'bare', 'shoots', 'droop'];
export const SHORT = {
  rosa: 'rose',
  'jasminum-sambac': 'jasmine',
  'bougainvillea-glabra': 'bougainvillea',
  'gerbera-jamesonii': 'gerbera',
  'adenium-obesum': 'adenium',
};

for (const id of PLANTS) {
  for (const stage of STAGES) {
    const parts = () => plant(id, { stage });
    sprite(`${SHORT[id]}-${stage}-back`, [-90, -125, 180, 150], 2.6, () => parts().back + parts().mid, { quality: 74 });
    sprite(`${SHORT[id]}-${stage}-front`, [-90, -125, 180, 150], 2.6, () => parts().front, { quality: 76 });
  }
}
