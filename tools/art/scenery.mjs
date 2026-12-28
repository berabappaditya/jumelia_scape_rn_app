/** Writes the terrace, its seasons and the potted plants to `assets/scenery/`. */
import { at, render } from './kit.mjs';
import { city, LIGHT, palmCrown, sky, VIEW } from './city.mjs';
import * as G from './garden.mjs';
import { plant, PLANTS } from './plants.mjs';
import { POT } from './pots.mjs';

const DIR = 'scenery';
const jobs = [];
const draw = (name, body, box, width, options) => jobs.push(() => render(`${DIR}/${name}.webp`, body(), box, width, options));

for (const ritu of Object.keys(LIGHT)) {
  draw(`sky-${ritu}`, () => sky(ritu), VIEW, 480, { quality: 88 });
  draw(`city-${ritu}`, () => city(ritu), VIEW, 1200, { quality: 74 });
}
draw('palm', () => at(0, 0, palmCrown('#4d9a4c')), [-64, -54, 128, 108], 384, { quality: 78 });

draw('wall', G.wall, [0, 0, 480, 34], 1440, { quality: 76 });
draw('halo', () => G.halo('#ffc04a'), [-60, -60, 120, 120], 360);
draw('sun', () => G.disc('#ffc23d'), [-22, -22, 44, 44], 180);
draw('cloud-a', () => G.cloud(3), [0, 0, 200, 90], 420);
draw('cloud-b', () => G.cloud(7), [0, 0, 200, 90], 420);
draw('monsoon', G.monsoon, [0, 0, 520, 110], 900, { quality: 70 });
draw('rain-near', () => G.rain(1, 60, 20, 38), [0, 0, 480, 240], 960, { quality: 60 });
draw('rain-far', () => G.rain(2, 110, 9, 18), [0, 0, 480, 240], 960, { quality: 50 });
draw('splash', G.splash, [0, 0, 24, 14], 96);
draw('mist', G.mist, [0, 0, 520, 60], 520, { quality: 60 });

draw('cat', G.cat, [0, 10, 112, 56], 320);
draw('cat-tail', G.catTail, [0, 10, 112, 56], 320);
draw('sparrow', G.sparrow, [0, 0, 50, 44], 150);
draw('bird', G.farBird, [0, 0, 30, 14], 90);
draw('butterfly-body', G.butterflyBody, [-22, -20, 44, 40], 110);
draw('wing-amber', () => G.wing('#f79a22', '#5a2412'), [-22, -20, 44, 40], 132);
draw('wing-blue', () => G.wing('#4aa7dd', '#1c2f63'), [-22, -20, 44, 40], 132);
draw('kite-a', () => G.kite('#d92f6d', '#f7b52c', '#2c8fb0'), [0, 0, 60, 66], 180);
draw('kite-b', () => G.kite('#2f9a6a', '#f06a35', '#ffe08a'), [0, 0, 60, 66], 180);
draw('kite-tail', () => G.kiteTail('#d92f6d', '#f7b52c'), [0, 0, 24, 72], 72);

draw('kash-a', () => G.kash(0), [-65, -195, 130, 195], 390, { quality: 76 });
draw('kash-b', () => G.kash(1), [-65, -195, 130, 195], 390, { quality: 76 });
draw('branch-palash', () => G.branch('palash'), [-16, -24, 226, 146], 660, { quality: 78 });
draw('branch-mango', () => G.branch('mango'), [-16, -24, 226, 146], 660, { quality: 78 });
for (const [name, body] of Object.entries(G.FALLERS)) draw(`fall-${name}`, body, [-13, -13, 26, 26], 72);

// A round picture for each ritu: its own sky, and the one thing that names it.
const falls = (names) => names.map((k, i) => at([54, 24, 66, 40][i], [30, 44, 58, 66][i], G.FALLERS[k](), { a: i * 50, s: [0.8, 0.65, 0.7, 0.55][i] })).join('');
const EMBLEM = {
  vasant: () => at(-46, 2, G.branch('palash'), { s: 0.62 }) + falls(['palash', 'pink', 'palash']),
  grishma: () => at(-34, 0, G.branch('mango'), { s: 0.74 }),
  varsha: () => at(-60, -14, G.monsoon(), { s: 0.4 }) + at(0, 0, G.rain(6, 34, 26, 44), { a: 9, s: 0.5 }) + at(0, 0, G.rain(4, 30, 26, 44), { a: 9, s: 0.4 }),
  sharad: () => at(30, 104, G.kash(1), { s: 0.56 }) + at(66, 106, G.kash(0), { s: 0.5 }),
  hemant: () => falls(['amber', 'rust', 'olive', 'amber']).replace(/scale\(([\d.]+) ([\d.]+)\)/g, (_, a, b) => `scale(${a * 1.5} ${b * 1.5})`),
  shishir: () => at(38, 14, G.kite('#d92f6d', '#f7b52c', '#2c8fb0'), { a: 14, s: 0.78 }) + at(30, 60, G.kiteTail('#d92f6d', '#f7b52c'), { a: 26, s: 0.55 }),
};
for (const ritu of Object.keys(LIGHT))
  draw(`ritu-${ritu}`, () => at(-60, -34, sky(ritu) + city(ritu), { s: 0.52 }) + EMBLEM[ritu](), [-70, -50, 280, 170], 144, { quality: 82, crop: [0, 0, 90, 90] });

// Potted plants: the box is 144 × 180 with the soil at (0, 0).
export const PLANT_BOX = [-72, -122, 144, 180];
for (const id of [...PLANTS, 'generic']) {
  for (const layer of ['back', 'mid', 'front'])
    draw(`plants/${id}-${layer}`, () => plant(id)[layer], PLANT_BOX, 432, { quality: 78 });
  draw(`plants/${id}-pot`, () => POT[id](), PLANT_BOX, 432, { quality: 76 });
}

// One at a time: gradients are collected while a picture is being drawn.
for (const job of jobs) await job();
