/** The tools a grower holds, and what is measured with them. */
import { across, at, clip, contact, dropShadow, grain, leaf, linear, lit, n, radial, rng, stem, times } from '../kit.mjs';
import { sprite } from './sprite.mjs';

const TEAL = [[0, '#8fd3d6'], [0.25, '#4fa9b2'], [0.65, '#2f8390'], [1, '#1c5a68']];
const STEEL = [[0, '#f7fbfb'], [0.4, '#c3cfd2'], [1, '#76868c']];
const WOOD = [[0, '#dba56b'], [0.5, '#b27642'], [1, '#7a4a25']];

/** Upright, spout to the left. The origin is the rose, where the water leaves. */
sprite('can', [-20, -50, 160, 112], 2.6, () => {
  const body = 'M56 -6H112L108 48Q84 54 60 48Z';
  return dropShadow(
    `<path d="M108 4C140 -4 142 40 106 38" stroke="${linear(TEAL, [0, 0, 0.6, 1])}" stroke-width="7" fill="none" stroke-linecap="round"/>` +
    `<path d="M62 -8C64 -40 104 -40 106 -8" stroke="${linear(TEAL, [0, 0, 1, 0.6])}" stroke-width="6.5" fill="none" stroke-linecap="round"/>` +
    `<path d="M4 -3L62 26L62 42L-1 6Z" fill="${across(TEAL, [30, 6, 22, 28])}"/>` +
    `<path d="M-9 7L6 -11L9 -8L-5 11Z" fill="${linear([[0, '#ffdf8a'], [1, '#b97c1b']])}"/><path d="M-10 8Q-12 5 -8 1L4 -11Q8 -13 9 -9Z" fill="#8f5d12"/>` +
    times(5, (i) => `<circle cx="${n(-6.4 + i * 3)}" cy="${n(3.4 - i * 3.4)}" r="0.9" fill="#ffe9b0"/>`) +
    `<path d="${body}" fill="${across(TEAL, [56, 0, 112, 10])}"/>` + grain(body, { scale: 0.09, opacity: 0.14, colour: '#0c3b46', seed: 3 }) +
    `<ellipse cx="84" cy="-6" rx="28" ry="6.4" fill="${linear([[0, '#1f606d'], [1, '#5fb4bc']])}"/><path d="M58 -5A26 5 0 0 0 110 -5L108 -2A25 5 0 0 1 60 -2Z" fill="#7fd0dc" opacity="0.8"/>` +
    `<path d="M57 8Q84 16 111 8M59 40Q84 47 109 40" stroke="#ffd77a" stroke-width="2.4" fill="none"/>` +
    // A painted marigold on the side.
    at(84, 25, times(10, (i) => at(0, 0, `<ellipse cy="-6.4" rx="2.6" ry="4.4" fill="${i % 2 ? '#ffb52e' : '#ffcf5c'}"/>`, { a: i * 36 })) + `<circle r="3.6" fill="#e0791a"/>`) +
    leafPair(84, 25) +
    `<path d="M64 4L65 42" stroke="#fff" stroke-width="4" opacity="0.35" stroke-linecap="round"/>`, { dy: 2, amount: 2, opacity: 0.3 });
}, { quality: 78 });
function leafPair(x, y) {
  return at(x - 9, y + 3, leaf({ l: 10, w: 5.5, c: '#8fd08a', gloss: 0 }), { a: -110 }) + at(x + 9, y + 3, leaf({ l: 10, w: 5.5, c: '#8fd08a', gloss: 0 }), { a: 110 });
}

/*
 * Secateurs in two halves that turn about the pivot, which is the origin. Blades
 * point left. At rest they are closed.
 */
const handle = (d, c) =>
  `<path d="${d}" stroke="${c[2]}" stroke-width="10.5" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${c[1]}" stroke-width="8.6" fill="none" stroke-linecap="round" transform="translate(-0.5 -0.7)"/><path d="${d}" stroke="${c[0]}" stroke-width="2.4" fill="none" stroke-linecap="round" transform="translate(-0.8 -2.4)" opacity="0.8"/>`;
const RED = ['#ffb39a', '#e2502f', '#992a16'];
sprite('secateurs-blade', [-50, -30, 140, 76], 2.8, () =>
  dropShadow(`<path d="M6 3C-10 -14 -28 -16 -42 -9C-32 -5 -22 4 -8 8L8 7Z" fill="${linear(STEEL, [0.2, 0, 0.6, 1])}"/><path d="M-42 -9C-32 -5 -22 4 -8 8" stroke="#fff" stroke-width="1.5" fill="none"/>` +
    handle('M8 4C26 12 44 16 74 30', RED), { dy: 1.4, amount: 1.3 }));
sprite('secateurs-hook', [-50, -40, 140, 76], 2.8, () =>
  dropShadow(handle('M8 -4C28 -12 48 -12 78 -6', RED) + `<path d="M8 -5C-6 2 -18 7 -34 3C-37 2 -38 -1 -35 -2C-34 7 -18 15 -2 9L10 4Z" fill="${linear([[0, '#b3c0c4'], [1, '#5f7077']])}"/>` +
    `<circle r="6.4" fill="${radial([[0, '#f4f8f8'], [0.6, '#aab7bb'], [1, '#63747a']], [0.4, 0.35, 0.6])}"/><path d="M-3 -1.6L3 1.6" stroke="#4c5c62" stroke-width="1.4" stroke-linecap="round"/>`, { dy: 1.4, amount: 1.3 }));

/** A spoon of plant food, bowl to the left; the origin is its lip. */
sprite('spoon', [-14, -26, 140, 50], 2.6, () => {
  const q = rng(5);
  return dropShadow(`<path d="M34 -3Q70 -8 112 -5Q117 -2 112 1Q70 1 34 5Z" fill="${across(STEEL, [0, -6, 0, 5])}"/><path d="M-4 -2C2 -9 32 -9 38 0C34 14 4 14 -4 -2Z" fill="${linear(STEEL, [0.2, 0, 0.7, 1])}"/>`, { dy: 1.8, amount: 1.6 }) +
    `<path d="M0 -3C6 -15 28 -15 34 -1C24 4 8 4 0 -3Z" fill="#d9a43c"/>` +
    times(46, () => { const x = q(1, 33); return `<circle cx="${n(x)}" cy="${n(-2 - q(-0.2, 1) * 9 * Math.sin((x / 34) * Math.PI))}" r="${n(q(1, 1.9))}" fill="${['#f5d489', '#c98c2c', '#fff0c4', '#a86e1f'][Math.floor(q(0, 4))]}"/>`; });
}, { quality: 78 });
/** Compost on a trowel, blade to the left. */
sprite('trowel', [-14, -34, 150, 60], 2.6, () => {
  const q = rng(7);
  return dropShadow(`<path d="M52 -4L78 -5L78 3L52 5Z" fill="${across(STEEL, [0, -5, 0, 5])}"/><path d="M76 -7C96 -10 122 -8 127 -1C122 7 96 8 76 5Z" fill="${across(WOOD, [0, -8, 0, 7])}"/><path d="M-6 0C6 -15 38 -14 56 -6L56 7C38 15 8 14 -6 0Z" fill="${linear(STEEL, [0.2, 0, 0.6, 1])}"/>`, { dy: 1.8, amount: 1.6 }) +
    `<path d="M2 0C10 -26 44 -24 52 0C38 8 14 8 2 0Z" fill="${linear([[0, '#6d4d36'], [1, '#38241a']], [0, 0, 0, 1])}"/>` +
    times(80, () => { const x = q(4, 50); return `<ellipse cx="${n(x)}" cy="${n(3 - q(0, 1) * 22 * Math.sin(((x - 2) / 50) * Math.PI))}" rx="${n(q(0.8, 2.2))}" ry="${n(q(0.6, 1.5))}" fill="${['#7e5b43', '#2f1d14', '#a17a58', '#4f3626'][Math.floor(q(0, 4))]}"/>`; });
}, { quality: 78 });
sprite('grains', [-10, -8, 20, 16], 4, () => [[-5, -2, 2], [1, -4, 1.7], [5, 1, 2.1], [-1, 3, 1.6]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${radial([[0, '#fff0c4'], [1, '#c98c2c']], [0.35, 0.35, 0.7])}"/>`).join(''));
sprite('crumbs', [-10, -8, 20, 16], 4, () => [[-5, -2, 2.4], [1, -4, 1.9], [5, 1, 2.6], [-1, 3, 2]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.8}" fill="${linear([[0, '#8a6244'], [1, '#38241a']])}"/>`).join(''));

/** A bag of plant food. */
sprite('sack', [-40, -52, 80, 112], 2.6, () => {
  const d = 'M-26 -30Q-34 8 -30 50Q0 58 30 50Q34 8 26 -30Z';
  return contact(3, 52, 36, 6, 0.45) + `<path d="${d}" fill="${linear([[0, '#fff3d2'], [0.5, '#ecc983'], [1, '#b98a3f']], [0, 0, 1, 0.7])}"/>` + grain(d, { scale: 0.6, opacity: 0.22, colour: '#8a5d1c', seed: 4 }) +
    `<path d="M-26 -30L-20 -46Q0 -40 20 -46L26 -30Q0 -22 -26 -30Z" fill="${linear([[0, '#fff8e4'], [1, '#cf9f52']])}"/><path d="M-26 -30Q0 -22 26 -30" stroke="#a8462b" stroke-width="2.6" fill="none" stroke-dasharray="4 2.6"/>` +
    `<circle cy="12" r="19" fill="#fffaf0"/><circle cy="12" r="19" fill="none" stroke="#4c9a57" stroke-width="2.4"/>` + at(-1, 24, leaf({ l: 23, w: 13, c: '#3f9a4f' }), { a: -24 }) + at(1, 24, leaf({ l: 23, w: 13, c: '#6cb85c' }), { a: 28 }) +
    `<path d="M-24 -20Q-29 12 -25 44" stroke="#fff" stroke-width="4" opacity="0.4" fill="none" stroke-linecap="round"/>`;
});

/** The hand lens; the origin is the middle of the glass, which is left clear. */
sprite('lens', [-50, -46, 100, 130], 2.6, () =>
  dropShadow(`<path d="M-20 34L-40 72" stroke="${across(WOOD, [-36, 50, -22, 58])}" stroke-width="12" stroke-linecap="round"/><path d="M-16 28L-22 40" stroke="#c9a14b" stroke-width="8"/>` +
    `<circle r="35" fill="none" stroke="${linear([[0, '#ffe7a6'], [0.5, '#d3a13c'], [1, '#7f5714']])}" stroke-width="6.5"/>`, { dy: 2, amount: 2 }) +
  `<circle r="32" fill="#eaf7ff" opacity="0.16"/><path d="M-22 -14Q-14 -25 -2 -26" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.8"/>`);

sprite('basket', [-50, -40, 100, 70], 2.6, () => {
  const d = 'M-38 -2L-30 24Q0 30 30 24L38 -2Z';
  return contact(2, 25, 38, 5, 0.45) + `<path d="${d}" fill="${linear([[0, '#e2b56e'], [1, '#9b6427']], [0, 0, 1, 1])}"/><g clip-path="${clip(d)}">` +
    times(5, (r) => times(14, (c) => `<path d="M${-42 + c * 6.4 + (r % 2) * 3.2} ${r * 5.6}h5" stroke="${r % 2 ? '#f6d493' : '#87531c'}" stroke-width="2.6" stroke-linecap="round" opacity="0.65"/>`)) + '</g>' +
    `<ellipse cy="-2" rx="38" ry="8" fill="#6c4017"/><path d="M-38 -2A38 8 0 0 0 38 -2" stroke="${across([[0, '#f6d493'], [1, '#a86f2d']], [-38, 0, 38, 0])}" stroke-width="4.4" fill="none"/>`;
});
sprite('basket-rim', [-50, -20, 100, 40], 2.6, () => `<path d="M-38 -2A38 8 0 0 0 38 -2" stroke="${across([[0, '#f6d493'], [1, '#a86f2d']], [-38, 0, 38, 0])}" stroke-width="4.4" fill="none"/>`);

/** A tub of water for the thirty-minute soak: back, then the front over the pot. */
sprite('tub-back', [-110, -40, 220, 60], 2.2, () => `<ellipse rx="96" ry="18" fill="${linear([[0, '#3d6f86'], [1, '#6fb2c9']], [0, 0, 0, 1])}"/><path d="M-96 0A96 18 0 0 1 96 0" stroke="#9fb8c0" stroke-width="7" fill="none"/>`);
sprite('tub-front', [-110, -30, 220, 100], 2.2, () => {
  const d = 'M-98 -2A98 19 0 0 0 98 -2L84 48Q0 62 -84 48Z';
  return contact(4, 52, 96, 8, 0.5) + `<path d="M-93 2A93 17 0 0 0 93 2L90 14Q0 34 -90 14Z" fill="#bfe6f2" opacity="0.5"/>` +
    `<path d="${d}" fill="${across([[0, '#7d97a1'], [0.2, '#dbe6e9'], [0.5, '#9fb3bb'], [1, '#546b76']], [-98, 0, 98, 0])}"/>` + grain(d, { scale: 0.3, opacity: 0.12, colour: '#28404b', seed: 8 }) +
    `<path d="M-95 14Q0 36 95 14M-88 36Q0 52 88 36" stroke="#4d646f" stroke-width="1.8" fill="none" opacity="0.6"/><path d="M-98 -2A98 19 0 0 0 98 -2" stroke="${across([[0, '#c7d5da'], [0.3, '#ffffff'], [1, '#7f969f']], [-98, 0, 98, 0])}" stroke-width="5.4" fill="none"/>`;
});

/** Bamboo trellis, about 130 square; the origin is the middle of its foot. */
sprite('trellis', [-80, -140, 160, 146], 2.2, () => {
  const cane = (x0, y0, x1, y1) => dropShadow(stem([x0, y0], [(x0 + x1) / 2, (y0 + y1) / 2], [x1, y1], 5, 4.6, '#c99a4e') +
    times(4, (i) => { const t = (i + 0.7) / 4.4; return `<circle cx="${n(x0 + (x1 - x0) * t)}" cy="${n(y0 + (y1 - y0) * t)}" r="2.8" fill="#a87a35"/>`; }), { dy: 1, amount: 1 });
  return [-50, 0, 50].map((x) => cane(x, 0, x, -132)).join('') + [-40, -76, -112].map((y) => cane(-66, y, 66, y)).join('');
});
/** Woven shade net on a frame, seen at an angle. */
sprite('net', [0, 0, 220, 40], 2.4, () => {
  const d = 'M8 14L206 4L214 20L4 30Z';
  return `<path d="${d}" fill="${linear([[0, '#4f9a55'], [1, '#1f5a37']], [0, 0, 0, 1])}"/><g clip-path="${clip(d)}">${times(44, (i) => `<path d="M${i * 5} 34l12 -34M${i * 5 + 12} 34l-12 -34" stroke="#b9dc9a" stroke-width="0.7" opacity="0.6"/>`)}</g>`;
});
sprite('sheet', [0, 0, 230, 40], 2.4, () => `<path d="M6 4L220 22L224 33L2 15Z" fill="${linear([[0, '#ffffff', 0.85], [0.5, '#d3ecf3', 0.55], [1, '#ffffff', 0.8]])}"/><path d="M6 4L220 22" stroke="#fff" stroke-width="2"/><path d="M40 10l24 2M100 16l40 3M170 21l20 2" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity="0.9"/>`);
sprite('brickwall', [0, 0, 96, 184], 2.2, () => {
  const q = rng(3);
  return `<path d="M0 0h96v184h-96Z" fill="#c79a80"/>` + times(16, (r) => times(4, (c) => `<rect x="${n(-14 + c * 30 + (r % 2) * 15)}" y="${n(r * 11.6 + 1)}" width="28" height="9.8" rx="1.4" fill="${linear([[0, ['#d9805a', '#cc6d48', '#e08c66'][Math.floor(q(0, 3))]], [1, ['#a94c30', '#9a4229', '#b5573a'][Math.floor(q(0, 3))]]])}"/>`)) +
    `<path d="M0 0h14v184h-14Z" fill="${across([[0, '#fff0c8', 0.5], [1, '#fff0c8', 0]], [0, 0, 14, 0])}"/>`;
}, { quality: 66 });
sprite('pin', [-10, -14, 20, 40], 4, () => `<path d="M-6 18V-4A6 6 0 0 1 6 -4V18" stroke="#5f7077" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M-6 16V-4A6 6 0 0 1 3 -8.4" stroke="#dfe8ea" stroke-width="1" fill="none" stroke-linecap="round"/>`);
sprite('bag', [-60, -120, 120, 140], 2.4, () => `<path d="M-44 8C-52 -40 -50 -92 -26 -104Q0 -114 26 -104C50 -92 52 -40 44 8Q0 18 -44 8Z" fill="${linear([[0, '#ffffff', 0.62], [0.4, '#dff1f6', 0.22], [1, '#ffffff', 0.4]])}"/><path d="M-36 -8C-42 -44 -40 -80 -24 -92" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.85"/><path d="M-44 8Q0 18 44 8" stroke="#fff" stroke-width="2.4" fill="none" opacity="0.9"/>${times(9, (i) => `<circle cx="${[-28, 22, 30, -10, 12, -32, 34, 4, -18][i]}" cy="${[-70, -88, -50, -98, -30, -34, -20, -64, -12][i]}" r="1.8" fill="#bfe3ef"/>`)}`);
sprite('clock', [-28, -34, 56, 64], 2.8, () => `<rect x="-4" y="-31" width="8" height="7" rx="2" fill="#a86f1c"/><circle r="24" fill="${linear([[0, '#ffe39c'], [0.5, '#dba53c'], [1, '#8d5d14']])}"/><circle r="19.4" fill="${radial([[0, '#ffffff'], [1, '#f1e4c8']])}"/>${times(12, (i) => at(0, 0, `<path d="M0 -16.6V${i % 3 ? -14.6 : -12.8}" stroke="#4a3524" stroke-width="${i % 3 ? 1 : 2}" stroke-linecap="round"/>`, { a: i * 30 }))}<circle r="2" fill="#4a3524"/>`);
sprite('heatwave', [-20, -30, 40, 60], 3, () => [-9, 3].map((x) => `<path d="M${x} -24q9 8 0 16t0 16t0 16" stroke="${across([[0, '#ff9f4a', 0.2], [0.5, '#ff8a3a'], [1, '#ff9f4a', 0.2]], [0, -24, 0, 24])}" stroke-width="4" fill="none" stroke-linecap="round"/>`).join(''));
