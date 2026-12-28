/** Each plant at each stage, in two depths, so its branches can move apart in the wind. */
import { jasmineBud } from '../blooms.mjs';
import { at, dropShadow } from '../kit.mjs';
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

/** The kit's jasmine buds are true to size, which is too small to see here, so they get bigger sprays. */
const spray = (tips) => dropShadow(tips.map(([x, y]) => [-34, 2, 36].map((a) => at(x, y + 2, jasmineBud(6.4), { a })).join('')).join(''), { dy: 1, amount: 0.8 });
const BUDS = { back: [[-48, -34], [50, -36], [-24, -78], [26, -76], [-36, -54]], front: [[-1, -88], [32, -44], [-22, -22], [10, -42]] };

for (const id of PLANTS) {
  for (const stage of STAGES) {
    const parts = () => {
      const { back, mid, front } = plant(id, { stage });
      const buds = id === 'jasminum-sambac' && stage === 'bud';
      return { back: back + mid + (buds ? spray(BUDS.back) : ''), front: front + (buds ? spray(BUDS.front) : '') };
    };
    sprite(`${SHORT[id]}-${stage}-back`, [-90, -125, 180, 150], 2.6, () => parts().back, { quality: 74 });
    sprite(`${SHORT[id]}-${stage}-front`, [-90, -125, 180, 150], 2.6, () => parts().front, { quality: 76 });
  }
}
