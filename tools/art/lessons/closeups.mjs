/** Close work: shoots, flowers and buds at arm's length, and the pests found on them. */
import { adenium, bracts, gerbera, jasmine, jasmineBud, rose, roseBud, COLOUR } from '../blooms.mjs';
import { across, at, blur, clip, contact, dropShadow, grain, leaf, linear, lit, mix, n, radial, rng, shade, stem, times } from '../kit.mjs';
import { caudex, plant } from '../plants.mjs';
import { soil } from '../pots.mjs';
import { SHORT } from './plants.mjs';
import { sprite } from './sprite.mjs';

/* --------------------------------------------------------------- flowers --- */

const R = 40;
const FLOWER = {
  rose: (c) => rose(R, 5, c),
  gerbera: (c) => gerbera(R, 5, c),
  jasmine: () => jasmine(R, 5),
  adenium: (c) => adenium(R, 5, c),
  bougainvillea: (c) => bracts(R, 5, c),
};
const FADED = { rose: '#b9705f', gerbera: '#b87a4e', adenium: '#b9707a', bougainvillea: '#c29a8f' };
for (const [kind, draw] of Object.entries(FLOWER)) sprite(`flower-${kind}`, [-52, -52, 104, 104], 2.6, () => draw(), { quality: 78 });
for (const [kind, c] of Object.entries(FADED)) sprite(`spent-${kind}`, [-52, -52, 104, 104], 2.2, () => FLOWER[kind](c), { quality: 70 });

/** Buds stand on the origin and point up. */
const BUD = {
  rose: (s) => roseBud(12 * s),
  jasmine: (s) => jasmineBud(11 * s),
  adenium: (s) => [-16, 4, 22].map((a) => at(0, 0, `<path d="M0 0Q${-8 * s} ${-14 * s} 0 ${-32 * s}Q${8 * s} ${-14 * s} 0 0Z" fill="${linear([[0, '#ff9dbd'], [0.6, '#e8487f'], [1, '#8d1c4b']])}"/>`, { a })).join(''),
  bougainvillea: (s) => at(0, -8 * s, bracts(13 * s, 8, mix(COLOUR.magenta, '#c7dd8a', 0.25))) + stem([0, 0], [0, -4 * s], [0, -8 * s], 2.4 * s, 1.8 * s, '#7a9a4a'),
};
for (const [kind, draw] of Object.entries(BUD)) sprite(`bud-${kind}`, [-30, -46, 60, 56], 3, () => draw(1.15), { quality: 76 });

/* ---------------------------------------------------------------- shoots --- */

/** A living shoot, 200 tall. The origin is a node with a bud, at the reader's cutting height; the tip is at -76. */
const WOOD = { rose: '#5f8f45', bougainvillea: '#8f7048', adenium: '#b59a78', gerbera: '#7fa650', jasmine: '#6d9444' };
export const LEAF = {
  rose: (l, a, c, q) => at(0, 0, [[-7, -58, 0.62], [-7, 58, 0.62], [-22, -46, 0.76], [-22, 46, 0.76]].map(([y, b, s]) => at(0, (y * l) / 44, leaf({ l: l * s, w: l * s * 0.62, c, teeth: 11, veins: 6 }), { a: b })).join('') + stem([0, 0], [0, -l * 0.3], [0, -l * 0.62], 2.4, 1.8, c) + at(0, -l * 0.6, leaf({ l: l * 0.92, w: l * 0.58, c, teeth: 12, veins: 6 })), { a, s: 0.82 }),
  bougainvillea: (l, a, c, q) => at(0, 0, leaf({ l, w: l * 0.7, c, shape: 'heart', veins: 6, curl: q(-0.12, 0.12) }), { a }),
  jasmine: (l, a, c, q) => at(0, 0, leaf({ l, w: l * 0.72, c, veins: 7, gloss: 0.5, curl: q(-0.12, 0.12) }), { a }),
  adenium: (l, a, c, q) => at(0, 0, leaf({ l: l * 1.1, w: l * 0.5, c, shape: 'spoon', veins: 6, gloss: 0.5, curl: q(-0.1, 0.1) }), { a }),
  gerbera: (l, a, c, q) => at(0, 0, leaf({ l: l * 0.6, w: l * 0.3, c, veins: 4 }), { a }),
};
export const TONE = { rose: '#2f8a48', bougainvillea: '#46944a', jasmine: '#2a934e', adenium: '#33894b', gerbera: '#5f9a48' };
const thick = { adenium: [22, 15], gerbera: [11, 9], rose: [9, 6.4], bougainvillea: [9.5, 6], jasmine: [8, 5.4] };

const shoot = (kind, { from = 124, to = -76, leaves = [[92, -66], [74, 62], [44, -58], [6, -60], [-22, 56], [-44, -52]], node = true } = {}) => {
  const q = rng(9);
  const [w0, w1] = thick[kind];
  const x = (y) => 5 * Math.sin((y + 76) / 64);
  const put = leaves.map(([y, a], i) => at(x(y), y, LEAF[kind](i > 3 ? 44 : 58, a, mix(TONE[kind], lit(TONE[kind], 0.3), q()), q)));
  const thorn = (y, s) => `<path d="M${n(x(y) + s * w0 * 0.3)} ${y - 5}Q${n(x(y) + s * (w0 * 0.5 + 9))} ${y - 3} ${n(x(y) + s * (w0 * 0.5 + 11))} ${y + 4}Q${n(x(y) + s * w0 * 0.5)} ${y + 3} ${n(x(y) + s * w0 * 0.3)} ${y + 5}Z" fill="${kind === 'rose' ? '#a8574a' : '#6e5238'}"/>`;
  return (
    dropShadow(put.filter((_, i) => i % 2).join(''), { dy: 1.6, amount: 1.6 }) +
    stem([x(from), from], [x(from) * 0.4 + 4, (from + to) / 2], [x(to), to], w0, w1, WOOD[kind]) +
    (kind === 'rose' || kind === 'bougainvillea' ? thorn(58, 1) + thorn(26, -1) + thorn(-34, 1) : '') +
    (node && kind !== 'gerbera'
      ? at(w0 * 0.42, 0, `<path d="M-2 6C6 4 11 -4 9 -15C1 -13 -4 -5 -4 4Z" fill="${linear([[0, '#cfe79a'], [1, '#6a9c43']])}"/><path d="M0 2Q5 -4 7 -12" stroke="#f2ffd0" stroke-width="1.2" fill="none"/>`)
      : '') +
    dropShadow(put.filter((_, i) => i % 2 === 0).join(''), { dy: 1.6, amount: 1.6 })
  );
};
for (const kind of ['rose', 'bougainvillea', 'adenium', 'gerbera'])
  sprite(`shoot-${kind}`, [-90, -90, 180, 216], 2.3, () => shoot(kind, kind === 'gerbera' ? { leaves: [[70, -50]] } : {}), { quality: 74 });
/** The soft growing tip, and the pair of shoots that follow once it is nipped out. */
sprite('tip-bougainvillea', [-40, -60, 80, 70], 3, () => { const q = rng(4); return stem([0, 6], [1, -10], [0, -28], 5.6, 3.4, '#a5784e') + [[-6, -58, 24], [-12, 56, 24], [-20, -38, 20], [-24, 36, 19], [-28, 0, 20]].map(([y, a, l]) => at(0, y, leaf({ l, w: l * 0.62, c: mix('#9ccc5a', '#c9794a', q(0, 0.4)), shape: 'heart', veins: 4 }), { a })).join(''); });

/* --------------------------------------------------------------- the cut --- */

/** A branch cut at a slope just above an outward bud, and the piece that comes away. */
const branchCut = (kind, piece) => {
  const w = { rose: 17, bougainvillea: 20, adenium: 34 }[kind];
  const c = WOOD[kind];
  const skin = across([[0, lit(c, 0.42)], [0.35, c], [1, shade(c, 0.36)]], [-w, 0, w, 0]);
  const d = piece
    ? `M${-w} ${-w}L${w} ${w}V-120H${-w}Z`
    : `M${-w} ${-w}L${w} ${w}V150H${-w}Z`;
  const bark = kind === 'rose' ? '' : `<path d="${times(9, (i) => `M${n(-w + 4 + (i % 4) * w * 0.5)} ${piece ? -112 + i * 11 : 34 + i * 12}v${10 + (i % 3) * 5}`)}" stroke="${shade(c, 0.4)}" stroke-width="1.4" opacity="0.4" stroke-linecap="round"/>`;
  return dropShadow(`<path d="${d}" fill="${skin}"/>` + (kind === 'adenium' ? '' : grain(d, { scale: 0.1, stretch: 0.3, opacity: 0.16, colour: '#3c2614', seed: 2 })) + `<g clip-path="${clip(d)}">${bark}</g>`, { dy: 2, amount: 2 }) +
    (piece ? '' :
      // The face of the cut: green under the bark, pale at the heart.
      `<path d="M${-w} ${-w}L${w} ${w}L${n(w * 0.7)} ${n(w * 0.98)}Q${n(-w * 0.15)} ${n(w * 0.28)} ${-w} ${n(-w * 0.62)}Z" fill="${linear([[0, '#fdf2cf'], [1, '#d9c088']])}"/><path d="M${-w} ${-w}L${w} ${w}" stroke="#b9d68a" stroke-width="3" stroke-linecap="round"/>`);
};
for (const kind of ['rose', 'bougainvillea', 'adenium']) {
  sprite(`branch-cut-${kind}`, [-110, -60, 220, 200], 2.2, () => {
    const q = rng(6);
    const w = { rose: 17, bougainvillea: 20, adenium: 34 }[kind];
    return at(w * 0.7, 96, LEAF[kind](70, 66, TONE[kind], q)) + branchCut(kind, false) + at(-w * 0.8, 112, LEAF[kind](66, -64, lit(TONE[kind], 0.1), q)) +
      // The outward bud, just under the high side of the cut.
      at(-w, 6, `<path d="M4 12C-10 10 -20 -2 -20 -22C-6 -20 4 -8 7 4Z" fill="${linear([[0, '#dcf0a6'], [1, '#5f9440']])}"/><path d="M0 8Q-9 0 -14 -14" stroke="#f6ffda" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M4 12C-2 12 -8 9 -12 4L-2 2Z" fill="#a8574a" opacity="0.8"/>`);
  }, { quality: 74 });
  sprite(`branch-off-${kind}`, [-60, -110, 120, 160], 2.2, () => { const q = rng(2); const w = { rose: 17, bougainvillea: 20, adenium: 34 }[kind]; return branchCut(kind, true) + at(w * 0.7, -50, LEAF[kind](44, 70, TONE[kind], q)) + at(-w * 0.7, -66, LEAF[kind](44, -70, TONE[kind], q)); }, { quality: 74 });
}

/* ------------------------------------------------------------ yellowing --- */

/** The leafy plant with its lowest leaves gone yellow: the same drawing twice, blended up its height. */
for (const [id, kind] of Object.entries(SHORT)) {
  if (!['rose', 'gerbera', 'jasmine'].includes(kind)) continue;
  const spec = kind === 'gerbera' ? [-34, 6] : [-52, -14];
  sprite(`${kind}-yellowing`, [-90, -125, 180, 150], 2.6, () => {
    const all = (c) => { const p = plant(id, { stage: 'leafy', ...(c && { leafColour: c }) }); return p.back + p.mid + p.front; };
    return all() + `<defs><mask id="low" maskUnits="userSpaceOnUse" x="-90" y="-125" width="180" height="150"><rect x="-90" y="-125" width="180" height="150" fill="${across([[0, '#000000'], [1, '#ffffff']], [0, spec[0], 0, spec[1]])}"/></mask></defs><g mask="url(#low)">${all('#ecc53a')}</g>`;
  }, { quality: 76 });
}

/* ----------------------------------------------------------------- pests --- */

sprite('aphid', [-8, -7, 18, 14], 5, () => `<path d="M-3 3l-2 3M1 3.4l0 3M4 3l2 2.6" stroke="#38502a" stroke-width="0.9"/><ellipse rx="6" ry="4.4" fill="${radial([[0, '#cfe886'], [0.6, '#7fae3e'], [1, '#48702a']], [0.35, 0.3, 0.7])}"/><circle cx="6" cy="-0.6" r="2.4" fill="#5d8a34"/><path d="M7 -2l3 -3M8 -1l3 -1" stroke="#38502a" stroke-width="0.6"/><circle cx="6.8" cy="-1.2" r="0.6" fill="#16200f"/>`);
sprite('mealybug', [-13, -10, 26, 20], 4, () => times(16, (i) => { const a = (i / 16) * 6.283; return `<path d="M${n(Math.cos(a) * 7)} ${n(Math.sin(a) * 4.6)}L${n(Math.cos(a) * 11.4)} ${n(Math.sin(a) * 8)}" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/>`; }) +
  `<ellipse rx="8.8" ry="6" fill="${radial([[0, '#ffffff'], [0.65, '#f1ece2'], [1, '#bdb3a6']], [0.38, 0.3, 0.7])}"/><path d="M-5.6 -3.6q-1.4 3.6 0 7.2M-2 -5q-1.4 5 0 10M2 -5q-1.4 5 0 10M5.6 -3.8q-1.4 3.8 0 7.4" stroke="#b3a797" stroke-width="0.8" fill="none"/>`);
sprite('cotton', [-22, -14, 44, 28], 3, () => { const q = rng(8); return blur(times(22, () => `<circle cx="${n(q(-14, 14))}" cy="${n(q(-6, 6))}" r="${n(q(2, 5.4))}" fill="#fff" opacity="0.85"/>`), 1.1); });
sprite('whitefly', [-11, -9, 22, 18], 5, () => [-26, 26].map((a) => at(a < 0 ? -1.6 : 1.6, 0, `<path d="M0 -4C6 -5 9 0 7 5C2 7 -2 3 0 -4Z" transform="scale(${a < 0 ? -1 : 1} 1)" fill="${linear([[0, '#ffffff'], [1, '#d5dadb']])}" stroke="#b8c0c2" stroke-width="0.3"/>`)).join('') + `<ellipse rx="1.5" ry="4.4" fill="#e6cc62"/><circle cy="-4.6" r="1.5" fill="#caa93e"/>`);
sprite('mite', [-8, -7, 16, 14], 5, () => `<path d="M-3 -2l-4 -3M-4 0l-4 0M-3 2l-4 3M3 -2l4 -3M4 0l4 0M3 2l4 3" stroke="#6b1c10" stroke-width="0.7"/><ellipse rx="4.4" ry="3.6" fill="${radial([[0, '#ff9b74'], [0.6, '#d6452a'], [1, '#8b1f12']], [0.38, 0.3, 0.7])}"/><circle cx="-1.4" cy="-0.4" r="0.9" fill="#6b1c10"/><circle cx="1.6" cy="0.2" r="0.9" fill="#6b1c10"/>`);
sprite('caterpillar', [-52, -28, 104, 44], 3, () => {
  const seg = Array.from({ length: 9 }, (_, i) => [-40 + i * 9.6, -Math.sin((i / 8) * Math.PI) * 13 + 4]);
  return dropShadow(seg.map(([x, y], i) => `<path d="M${n(x - 1)} ${n(y + 7)}v4" stroke="#3f5d1f" stroke-width="2" stroke-linecap="round"/><circle cx="${n(x)}" cy="${n(y)}" r="${i === 0 || i === 8 ? 7 : 8.4}" fill="${radial([[0, '#d9ef8e'], [0.55, '#93bf45'], [1, '#4f7a24']], [0.36, 0.28, 0.72])}"/><circle cx="${n(x)}" cy="${n(y + 1)}" r="1.5" fill="#f6c945"/>`).join('') +
    `<circle cx="45" cy="1" r="7.4" fill="${radial([[0, '#b98050'], [1, '#54301a']], [0.36, 0.3, 0.7])}"/><circle cx="48" cy="-1.4" r="1.6" fill="#fff"/><circle cx="48.4" cy="-1.2" r="0.9" fill="#111"/>`, { dy: 1.6, amount: 1.4 });
});
/** Silk from leaf to stalk. */
sprite('web', [-90, -90, 180, 180], 2, () => `<g stroke="#ffffff" fill="none" opacity="0.92" stroke-linecap="round">${times(9, (i) => `<path d="M-78 70L${n(-66 + i * 17)} ${n(-78 + i * 13)}" stroke-width="1"/>`)}${times(7, (r) => `<path d="M${n(-78 + r * 2 + 3)} ${n(70 - 20 - r * 17)}${times(8, (i) => { const k = 0.14 + r * 0.115; const p = (j) => [-78 + (12 + j * 17) * k, 70 - (148 - j * 13) * k]; const [x, y] = p(i + 1); const [a, b] = p(i + 0.5); return `Q${n(a - 3)} ${n(b + 4)} ${n(x)} ${n(y)}`; })}" stroke-width="0.8"/>`)}</g>`);

/* ------------------------------------------------- trouble, in one piece --- */

const ground = (y, tone = ['#5a3d29', '#2b1a12']) => {
  const q = rng(31);
  return `<path d="M0 ${y + 5}Q80 ${y - 4} 160 ${y}T320 ${y + 2}V220H0Z" fill="${linear([[0, tone[0]], [1, tone[1]]], [0, 0, 0, 1])}"/>` +
    times(190, () => `<ellipse cx="${n(q(0, 320))}" cy="${n(q(y + 5, 218))}" rx="${n(q(1, 3.4))}" ry="${n(q(0.8, 2.2))}" fill="${[lit(tone[0], 0.3), shade(tone[1], 0.3), lit(tone[0], 0.12)][Math.floor(q(0, 3))]}" opacity="0.8"/>`);
};
const trouble = (name, draw) => sprite(`trouble-${name}`, [0, 0, 320, 220], 2.1, draw, { quality: 70 });

trouble('soft-stem', () => {
  const q = rng(3);
  const trunk = 'M144 -6C148 60 142 120 132 190C150 202 178 202 192 190C178 130 172 60 176 -6Z';
  return LEAF.bougainvillea(0.1, 0, '#46944a', q) + at(146, 74, LEAF.bougainvillea(66, -128, '#d9be4a', q)) + at(174, 46, LEAF.bougainvillea(66, 134, '#c9b04c', q)) +
    dropShadow(`<path d="${trunk}" fill="${across([[0, '#c9a87c'], [0.4, '#95734c'], [1, '#5c4128']], [134, 0, 188, 0])}"/>`, { dy: 2, amount: 2 }) + grain(trunk, { scale: 0.12, stretch: 0.25, opacity: 0.25, colour: '#3c2614', seed: 2 }) +
    `<g clip-path="${clip(trunk)}">${blur('<path d="M110 118Q160 92 210 124V220H110Z" fill="#22130d" opacity="0.94"/>', 5)}<path d="M146 132q6 26 -4 52M164 128q-2 30 4 58M176 140q0 20 6 40" stroke="#0f0705" stroke-width="3" fill="none" opacity="0.6"/><path d="M150 130q8 -5 18 -1" stroke="#8d6f5c" stroke-width="3" fill="none" opacity="0.6" stroke-linecap="round"/><ellipse cx="154" cy="160" rx="9" ry="13" fill="#5b3a2c" opacity="0.7"/><path d="M149 152q-2 8 1 15" stroke="#c9a594" stroke-width="1.6" fill="none" opacity="0.8"/></g>` + ground(184, ['#3f2a1d', '#1f130d']);
});
const swollen = (extra) => at(160, 172, caudex() + stem([-3, -34], [-6, -56], [-6, -80], 8, 6, '#b59a78') + stem([5, -34], [14, -50], [24, -72], 7, 5, '#b59a78') + stem([-9, -30], [-22, -44], [-32, -60], 7, 5, '#b59a78'), { s: 2.5 }) + extra;
trouble('soft-caudex', () => swollen(`<g clip-path="${clip('M94 178C70 160 84 130 112 112L130 80H190L206 112C236 128 250 156 232 178Z')}">${blur('<ellipse cx="212" cy="142" rx="34" ry="44" fill="#2e1a10" opacity="0.9"/><ellipse cx="116" cy="168" rx="32" ry="18" fill="#3c2415" opacity="0.75"/>', 6)}</g><path d="M202 112q14 14 10 32M222 126q6 14 0 30M190 128q8 18 2 34" stroke="#1a0d07" stroke-width="2.4" fill="none" opacity="0.6" stroke-linecap="round"/><ellipse cx="206" cy="146" rx="9" ry="14" fill="#120805" opacity="0.55"/>`) + ground(182, ['#3f2a1d', '#1f130d']));
trouble('wrinkled', () => swollen(`<g fill="none" stroke-linecap="round">${[[102, 122, 40, 7], [94, 140, 50, 9], [92, 158, 58, 8], [178, 118, 40, -6], [184, 137, 48, -8], [176, 157, 52, -7], [128, 100, 24, 5], [168, 98, 28, -5]].map(([x, y, w, d]) => `<path d="M${x} ${y}q${w * 0.3} ${d + 5} ${w * 0.55} ${d}t${w * 0.45} ${-d * 0.6}" stroke="#5f452d" stroke-width="3.4" opacity="0.75"/><path d="M${x + 1} ${y + 3}q${w * 0.3} ${d + 5} ${w * 0.55} ${d}t${w * 0.45} ${-d * 0.6}" stroke="#fff0d0" stroke-width="1.6" opacity="0.65"/>`).join('')}</g>`) + ground(182, ['#c2a079', '#8f6f4c']));
trouble('crown', () => {
  const p = plant('gerbera-jamesonii', { stage: 'leafy', leafColour: '#8f9a4a' });
  return at(160, 170, p.back + p.mid + p.front, { s: 2 }) + blur('<ellipse cx="160" cy="166" rx="44" ry="24" fill="#22130d" opacity="0.92"/>', 5) + `<path d="M132 168q10 -16 24 -10M168 158q16 2 22 14M146 176q14 6 30 0" stroke="#0f0705" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.7"/><ellipse cx="152" cy="162" rx="10" ry="5" fill="#7a5a48" opacity="0.6"/>` +
    ground(180, ['#3f2a1d', '#1f130d']);
});
trouble('black-tip', () => {
  const q = rng(3);
  return at(158, 176, LEAF.rose(66, 62, '#2f8a48', q)) + at(160, 196, LEAF.rose(66, -62, '#3b9654', q)) + stem([160, 230], [158, 170], [160, 116], 15, 13, '#5f8f45') + blur('<path d="M153 128h14v-18h-14Z" fill="#8a6a34"/>', 3) +
    stem([160, 120], [163, 80], [157, 34], 13, 9, '#33211a') + blur('<path d="M154 106Q152 70 153 42" stroke="#9b8576" stroke-width="2.4" fill="none" opacity="0.7"/>', 0.8) +
    at(154, 92, leaf({ l: 46, w: 22, c: '#8f5f36', curl: 0.4, gloss: 0 }), { a: -146 }) + at(164, 72, leaf({ l: 42, w: 20, c: '#70482a', curl: -0.4, gloss: 0 }), { a: 142 }) + at(158, 40, leaf({ l: 30, w: 15, c: '#7d5230', curl: 0.4, gloss: 0 }), { a: 160 });
});
trouble('thrips', () => {
  const q = rng(12);
  return stem([160, 230], [160, 190], [160, 130], 9, 8, '#5f8f45') + at(156, 196, LEAF.rose(56, -62, '#2f8a48', q)) + at(162, 100, rose(78, 5)) +
    blur('<path d="M100 84Q92 108 108 132M225 82Q231 108 216 132M132 44Q160 30 190 44" stroke="#8a5a36" stroke-width="8" fill="none" stroke-linecap="round" opacity="0.85"/>', 2) +
    times(26, () => { const a = q(0, 6.283); const d = q(38, 70); return `<path d="M${n(162 + Math.cos(a) * d)} ${n(100 + Math.sin(a) * d)}l${n(-Math.cos(a) * 12)} ${n(-Math.sin(a) * 12)}" stroke="#fff1ea" stroke-width="${n(q(1.6, 3.4))}" stroke-linecap="round" opacity="0.75"/>`; });
});
sprite('thrip', [-9, -4, 18, 8], 5, () => `<path d="M-6 0L6 0M-2 -2l-2 -2M2 -2l1 -2M-2 2l-2 2M2 2l1 2" stroke="#2a1a10" stroke-width="0.6"/><ellipse rx="6.4" ry="1.7" fill="${linear([[0, '#8d6330'], [1, '#2f1c10']])}"/><circle cx="6" r="1.5" fill="#241409"/>`);
trouble('bud-borer', () => {
  const q = rng(6);
  return stem([160, 230], [160, 200], [160, 168], 9, 8, '#6d9444') + at(156, 206, LEAF.jasmine(70, -66, '#2a934e', q)) + at(164, 200, LEAF.jasmine(70, 64, '#2a934e', q)) + at(160, 172, dropShadow(jasmineBud(66), { dy: 3, amount: 3 })) +
    blur('<ellipse cx="172" cy="98" rx="19" ry="21" fill="#a9743c" opacity="0.7"/>', 3) + `<ellipse cx="173" cy="98" rx="12.5" ry="14" fill="${radial([[0, '#1d0f08'], [0.8, '#3a2114'], [1, '#7c5230']])}"/>` + at(70, 206, jasmineBud(20), { a: 98 }) + blur('<ellipse cx="102" cy="205" rx="7" ry="6" fill="#8a5a30"/>', 1.2);
});
