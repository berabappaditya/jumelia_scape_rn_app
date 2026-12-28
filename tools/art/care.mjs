/**
 * Writes the care tiles and the weather to `assets/care/`. Tiles are drawn on a
 * 64 × 64 grid, in the layers that move against each other.
 */
import { across, at, contact, grain, leaf, linear, lit, n, radial, render, rng, shade, stem, times } from './kit.mjs';
import { cloud } from './garden.mjs';
import { gerbera } from './blooms.mjs';
import { secateurHalves, trowel, wateringCan } from './tools.mjs';

const TILE = [0, 0, 64, 64];
const out = (name, body, box = TILE, width = 200) => render(`care/${name}.webp`, body, box, width);

const crumbly = (seed, count, place, c = '#5a3c26') => {
  const q = rng(seed);
  return times(count, () => {
    const [x, y] = place(q);
    return `<circle cx="${n(x)}" cy="${n(y)}" r="${n(q(0.4, 1.3))}" fill="${q() > 0.5 ? lit(c, q(0, 0.35)) : shade(c, q(0, 0.4))}"/>`;
  });
};
const sprout = (y) =>
  stem([0, y], [-1, y - 10], [0, y - 19], 2.4, 1.6, '#6aa84f') +
  at(0, y - 7, leaf({ l: 13, w: 8, c: '#3f8748', curl: -0.1, veins: 4 }), { a: -66 }) + at(0, y - 9, leaf({ l: 14, w: 8.5, c: '#5fa54c', curl: 0.1, veins: 4 }), { a: 60 }) +
  at(0, y - 18, leaf({ l: 13, w: 8, c: '#4f9a48', veins: 4 }), { a: -26 }) + at(0, y - 18, leaf({ l: 12, w: 7.5, c: '#86bf5a', veins: 4 }), { a: 34 });

await out('sprout',
  contact(21, 60, 20, 2.6, 0.35) +
  `<path d="M2 60Q6 50 21 50Q37 50 40 60Z" fill="${radial([[0, '#80583a'], [1, '#3e2818']], [0.36, 0.2, 0.9])}"/>` +
  crumbly(3, 150, (q) => { const x = q(-1, 1); return [21 + x * 18, 60 - q() * 9.5 * (1 - x * x)]; }) + at(21, 0, sprout(52)));
await out('can', wateringCan({ shadow: false }), [-108, -80, 196, 150], 160);
await out('scoop', at(0, 0, trowel(), { a: -148 }), [-116, -116, 232, 232], 200);
await out('granules', (() => {
  const q = rng(8);
  return times(13, (i) => `<circle cx="${n(12 + (i % 4) * 5.2 + q(-1.6, 1.6))}" cy="${n(18 + Math.floor(i / 4) * 5 + q(-1.6, 1.6))}" r="${n(q(1.1, 1.8))}" fill="${radial([[0, '#ffe39a'], [0.6, '#d99a2c'], [1, '#8f5b14']], [0.35, 0.3, 0.8])}"/>`);
})());
await out('drops', times(8, (i) => at([12, 18, 24, 15, 21, 27, 11, 24][i], [20, 17, 21, 27, 25, 29, 33, 35][i], `<path d="M0 -3.4C1.4 -1 1.9 0 1.9 1.100A1.9 1.9 0 0 1 -1.9 1.100C-1.9 0 -1.4 -1 0 -3.400Z" fill="${radial([[0, '#fff'], [0.4, '#9ad6ea'], [1, '#3a90ba']], [0.35, 0.4, 0.7])}"/>`)));

const BLADES = [-56, -110, 112, 224];
await out('blade-behind', (() => { const { behind, spring } = secateurHalves(); return behind + spring; })(), BLADES, 130);
await out('blade-front', secateurHalves().front, BLADES, 130);
await out('cutting',
  stem([-2, 26], [16, 22], [40, 8], 4.2, 2.6, '#7a9a4a') + [[8, 24, -170, 15], [16, 21, -50, 16], [26, 16, 150, 14]].map(([x, y, a, l]) => at(x, y, leaf({ l, w: l * 0.6, c: l > 15 ? '#5fa54c' : '#3f8748', veins: 5, teeth: 6 }), { a })).join('') +
  at(42, 8, gerbera(7.5, 3, '#c9a24a')));

const clay = '#cf7048';
await out('pot',
  contact(32, 61, 20, 2.6, 0.4) +
  `<path d="M14 40H50L46 58Q45.6 61 43 61H21Q18.4 61 18 58Z" fill="${across([[0, shade(clay, 0.06)], [0.22, lit(clay, 0.45)], [0.55, clay], [1, shade(clay, 0.4)]], [14, 0, 50, 0])}"/>` + grain('M14 40H50L46 58Q45.6 61 43 61H21Q18.4 61 18 58Z', { opacity: 0.2 }) +
  '<path d="M17 52l3.7 -3.600l3.7 3.600l3.7 -3.600l3.7 3.600l3.7 -3.600l3.7 3.600l3.7 -3.600l3.7 3.6" stroke="#fff3df" stroke-width="1.3" fill="none" stroke-linejoin="round" stroke-linecap="round"/><path d="M18 55.500H46" stroke="#fff3df" stroke-width="0.9" stroke-dasharray="0.1 2.4" stroke-linecap="round"/>' +
  `<rect x="11.5" y="36" width="41" height="7" rx="1.8" fill="${across([[0, shade(clay, 0.04)], [0.2, lit(clay, 0.55)], [0.55, lit(clay, 0.08)], [1, shade(clay, 0.34)]], [11, 0, 53, 0])}"/><path d="M13.5 43H50.500V45H13.500Z" fill="#3b1410" opacity="0.28"/>`);
const ball = 'M19 30Q32 26.5 45 30Q45 45 32 47Q19 45 19 30Z';
await out('rootball',
  `<path d="${ball}" fill="${radial([[0, '#80583a'], [1, '#3a2416']], [0.34, 0.2, 0.9])}"/>` +
  crumbly(6, 130, (q) => { const x = q(-1, 1); return [32 + x * 12.5, 29 + q() * 16.5 * (1 - x * x * 0.6)]; }) +
  (() => { const q = rng(9); return times(15, () => `<path d="M${n(q(21, 43))} ${n(q(31, 38))}q${n(q(-5, 5))} ${n(q(2, 5))} ${n(q(-4, 4))} ${n(q(6, 10))}" stroke="#eedcb8" stroke-width="${n(q(0.5, 0.9))}" fill="none" stroke-linecap="round" opacity="0.9"/>`); })() +
  at(32, 0, sprout(30), { s: 1 }));

// Weather. Clouds are 200 × 90 and sit on the same 64 grid as the tiles.
await out('cloud', cloud(3), [4, 10, 192, 78], 230);
await out('cloud-rain', cloud(3, { top: '#c3d0d8', under: '#6f8796' }), [4, 10, 192, 78], 230);
await out('bolt', `<path d="M14 0L2 18H10L6 34L22 12H13L18 0Z" fill="${linear([[0, '#fff3b0'], [0.5, '#ffc93c'], [1, '#ee8f1c']])}"/>`, [0, 0, 24, 36], 72);
