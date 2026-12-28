/**
 * Pots with the front cut away. Most of what decides whether a potted plant lives
 * happens under the surface, so this is the workhorse of the guide.
 *
 * The origin is the stem at the soil line. The cut runs through the middle of the
 * pot: below the line is a flat slice, above it the far half of the soil and rim.
 */
import { across, at, clip, contact, grain, leaf, linear, n, rng, stem, times } from '../kit.mjs';
import { bowl, glazed, terracotta } from '../pots.mjs';
import { sprite } from './sprite.mjs';

const EARTH = {
  moist: { top: '#6b4a31', deep: '#49301f', crumbs: ['#8a6244', '#38241a', '#a07a55', '#573a27'] },
  wet: { top: '#47301f', deep: '#2b1b13', crumbs: ['#5d412d', '#1f130d', '#6d513c', '#3a4a52'] },
  dry: { top: '#b8946a', deep: '#a07c55', crumbs: ['#d0b088', '#8b6a47', '#dcc29b', '#94724d'] },
  grit: { top: '#97928a', deep: '#6f6a63', crumbs: ['#bdb7ad', '#55514c', '#a48c70', '#d6d1c6'] },
};
const crumbs = (q, count, tones, spot, size) =>
  times(count, (i) => {
    const [x, y] = spot();
    return `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(q(0.5, size))}" ry="${n(q(0.4, size * 0.75))}" fill="${tones[i % tones.length]}" opacity="${n(q(0.55, 1))}"/>`;
  });

/** `hw` and `bw` are half-widths at rim and base; `gap` is rim to soil; `h` is soil to base. */
export const cutPot = ({ hw, bw, h, gap = 12, soil = 'moist', dryTop = 0, seed = 5 }) => {
  const q = rng(seed);
  const wall = 6;
  const e = EARTH[soil];
  const half = (y) => hw - ((hw - bw) * (y + gap)) / (h + gap);
  const inner = (y) => half(y) - wall;
  const floor = h - wall;
  const slice = `M${n(-inner(0))} 0L${n(-inner(floor))} ${floor}L${n(inner(floor))} ${floor}L${n(inner(0))} 0Z`;
  const size = soil === 'grit' ? 3.4 : 1.7;
  const spot = (y0, y1) => () => {
    const y = q(y0, y1);
    return [q(-1, 1) * (inner(y) - 1.5), y];
  };
  const ryTop = hw * 0.16;
  const rySoil = inner(0) * 0.15;
  const pebbles = times(Math.round(bw / 3.2), (i) => {
    const x = -inner(floor) + 5 + i * 6.2 + q(-1, 1);
    if (Math.abs(x) < 7 || x > inner(floor) - 3) return '';
    return `<ellipse cx="${n(x)}" cy="${n(floor - 3 - q(0, 2))}" rx="${n(q(2.8, 3.8))}" ry="${n(q(2, 2.9))}" fill="${linear([[0, '#e39a72'], [1, '#8d432b']])}"/>`;
  });
  return (
    contact(3, h + 1, bw * 1.35, 6, 0.45) +
    // Far rim and the inside of the far wall.
    `<path d="M${-hw - 3} ${-gap}A${hw + 3} ${n(ryTop + 1.5)} 0 0 1 ${hw + 3} ${-gap}Z" fill="${across([[0, '#e08a60'], [0.5, '#c9653f'], [1, '#93402a']], [-hw, 0, hw, 0])}"/>` +
    `<path d="M${-hw + 3} ${-gap}A${hw - 3} ${n(ryTop - 1.6)} 0 0 1 ${hw - 3} ${-gap}L${n(inner(0))} 0L${n(-inner(0))} 0Z" fill="${linear([[0, '#6b2c1d'], [1, '#9a4a31']], [0, 0, 1, 0.4])}"/>` +
    // The far half of the soil's surface.
    `<path d="M${n(-inner(0))} 0.5A${n(inner(0))} ${n(rySoil)} 0 0 1 ${n(inner(0))} 0.5Z" fill="${linear([[0, dryTop ? EARTH.dry.deep : e.deep], [1, dryTop ? EARTH.dry.top : e.top]])}"/>` +
    crumbs(q, Math.round(hw * 0.9), dryTop ? EARTH.dry.crumbs : e.crumbs, () => {
      const x = q(-0.92, 0.92);
      return [x * inner(0), -rySoil * Math.sqrt(1 - x * x) * q(0.05, 0.9)];
    }, 1.4) +
    // The slice through the soil.
    `<path d="${slice}" fill="${across([[0, e.top], [1, e.deep]], [0, 0, 0, floor])}"/>` +
    `<g clip-path="${clip(slice)}">` +
    crumbs(q, Math.round(hw * h * (soil === 'grit' ? 0.055 : 0.075)), e.crumbs, spot(0, floor), size) +
    (dryTop
      ? `<path d="M${-hw} 0H${hw}V${dryTop - 3}${times(12, (i) => `L${n(hw - ((i + 0.5) * hw * 2) / 12)} ${n(dryTop + q(-3, 4))}`)}L${-hw} ${dryTop}Z" fill="${linear([[0, '#c7a478'], [0.8, '#a98259'], [1, '#8f6a47']], [0, 0, 0, 1])}"/>` +
        crumbs(q, Math.round(hw * 0.95), EARTH.dry.crumbs, spot(1, dryTop - 4), 1.8)
      : '') +
    (soil === 'wet' ? times(9, () => { const [x, y] = spot(8, floor - 6)(); return `<path d="M${n(x)} ${n(y - 3.4)}q2.6 3.2 0 4.6q-2.6 -1.4 0 -4.6" fill="#8fc6da" opacity="0.8"/>`; }) : '') +
    (soil === 'dry' ? `<path d="M${n(-hw * 0.4)} 0l3 9l-4 8l5 9M${n(hw * 0.34)} 0l-3 12l4 7l-2 7M${n(hw * 0.02)} 0l2 7l-3 6" stroke="#7a5a3a" stroke-width="1.1" fill="none" opacity="0.7"/>` : '') +
    pebbles +
    `<path d="M${-hw} -2H${hw}V3H${-hw}Z" fill="#fff0d0" opacity="0.13"/></g>` +
    // The cut wall, paler because it is a fresh break. The gap in the base is the drainage hole.
    `<path d="M${-hw} ${-gap}L${-bw} ${h}L-6 ${h}L-5 ${floor}L${n(-inner(floor))} ${floor}L${n(-inner(-gap))} ${-gap}Z" fill="${across([[0, '#f0a27a'], [1, '#d97a52']], [-hw, 0, -bw + 10, 0])}"/>` +
    `<path d="M${hw} ${-gap}L${bw} ${h}L6 ${h}L5 ${floor}L${n(inner(floor))} ${floor}L${n(inner(-gap))} ${-gap}Z" fill="${across([[0, '#d0714a'], [1, '#a34c30']], [bw - 10, 0, hw, 0])}"/>` +
    [[-1, '#f7b48e', '#dc7f57'], [1, '#d67a53', '#9a452c']].map(([s, a, b]) =>
      `<path d="M${s * (hw + 3.5)} ${-gap - 0.5}q${s * 0.6} 5 ${-s * 1.5} 11l${-s * 9} -1.5l0.5 -9.8Z" fill="${linear([[0, a], [1, b]])}"/>`).join('')
  );
};

const STD = { hw: 52, bw: 37, h: 72 };
const WIDE = { hw: 80, bw: 60, h: 80, gap: 13 };
const pot = (name, spec) =>
  sprite(name, [-spec.hw - 14, -40, spec.hw * 2 + 28, spec.h + 56], 2.8, () => cutPot(spec), { quality: 72 });
for (const soil of ['moist', 'wet', 'dry', 'grit']) pot(`cut-${soil}`, { ...STD, soil });
pot('cut-wide-moist', { ...WIDE, soil: 'moist' });
pot('cut-wide-wet', { ...WIDE, soil: 'wet' });
pot('cut-wide-drytop', { ...WIDE, soil: 'wet', dryTop: 28 });

/* ----------------------------------------------------------------- roots ---- */

const root = (q, x, y, a, len, w, depth, tones) => {
  const rad = (a * Math.PI) / 180;
  const x1 = x + Math.sin(rad) * len;
  const y1 = y + Math.cos(rad) * len;
  const bx = (x + x1) / 2 + q(-0.16, 0.16) * len;
  const by = (y + y1) / 2 + q(-0.05, 0.1) * len;
  const c = tones[Math.floor(q(0, tones.length))];
  let out = '';
  if (depth) {
    for (const t of [0.35, 0.6, 0.85, 1]) {
      const px = (1 - t) ** 2 * x + 2 * (1 - t) * t * bx + t * t * x1;
      const py = (1 - t) ** 2 * y + 2 * (1 - t) * t * by + t * t * y1;
      out += root(q, px, py, a * 0.72 + q(18, 42) * (q() > 0.5 ? 1 : -1), len * q(0.36, 0.56), w * 0.5, depth - 1, tones);
    }
  }
  return out + stem([x, y], [bx, by], [x1, y1], w, w * 0.4, c);
};
/** Fibrous roots filling a slice about `w` each side and `h` deep. */
const roots = (seed, tones, spread = 1) => {
  const q = rng(seed);
  return [-68, -44, -22, 0, 20, 45, 66].map((a) => root(q, a * 0.05, 0, a * spread, a === 0 ? 40 : 32 + Math.abs(a) * 0.05, 3.4, 2, tones)).join('') + stem([0, -3], [0, 4], [0, 12], 6, 3.4, tones[0]);
};
const PALE = ['#f1e2c4', '#e6d2ac', '#f7ecd6'];
sprite('roots', [-60, -10, 120, 90], 2.6, () => roots(11, PALE), { quality: 70 });
sprite('roots-rotten', [-60, -10, 120, 90], 2.2, () => roots(4, ['#5b3a28', '#3e261b', '#6e4a33'], 0.7), { quality: 65 });
/** Pot-bound: the same roots with nowhere to go, wound round the wall. */
sprite('roots-tight', [-60, -10, 120, 90], 2.4, () => {
  const q = rng(8);
  return times(15, (i) => {
    const y = 8 + i * 3.9;
    const w = 40 - i * 0.75;
    return stem([-w, y + q(-2, 2)], [q(-8, 8), y + q(7, 13)], [w, y + q(-3, 3)], q(1.6, 2.6), q(1.2, 2), PALE[i % 3]);
  }) + roots(11, PALE, 0.9);
}, { quality: 68 });

/* ------------------------------------------------------------ whole pots ---- */

sprite('pot-terracotta', [-60, -20, 120, 90], 2.8, () => terracotta());
sprite('pot-glazed', [-60, -20, 120, 90], 2.8, () => glazed());
sprite('pot-bowl', [-60, -20, 120, 90], 2.8, () => bowl());

/* ---------------------------------------------- what goes in and around ---- */

const slab = (x, y, w, h, top) => {
  const d = `M${x} ${y + top}L${x + 4} ${y}H${x + w + 4}L${x + w} ${y + top}Z`;
  const f = `M${x} ${y + top}H${x + w}V${y + top + h}H${x}Z`;
  return `<path d="${d}" fill="${linear([[0, '#e58f69'], [1, '#d17450']])}"/><path d="${f}" fill="${linear([[0, '#c9653f'], [1, '#97432b']])}"/>` +
    `<path d="M${x + w} ${y + top}L${x + w + 4} ${y}V${y + h}L${x + w} ${y + top + h}Z" fill="#7c3423"/>` + grain(f, { scale: 0.4, opacity: 0.2, seed: 3 });
};
sprite('brick', [-24, -8, 48, 26], 2.6, () => contact(0, 13, 20, 3, 0.4) + slab(-15, -3, 28, 11, 4), { quality: 70 });

/** A layer of old compost and dry leaves lying on the soil. */
sprite('mulch', [-60, -22, 120, 36], 2.6, () => {
  const q = rng(21);
  const tones = ['#b98247', '#8f5a30', '#d3a55c', '#a46d3b', '#c9953f'];
  return `<path d="M-46 5Q-42 -6 0 -8Q42 -6 46 5Q0 12 -46 5Z" fill="#4b3222"/>` +
    times(46, (i) => {
      const x = q(-42, 42);
      const y = 5 - (1 - (x / 46) ** 2) * q(0, 13);
      return at(x, y, leaf({ l: q(9, 14), w: q(5, 7.5), c: tones[i % 5], curl: q(-0.3, 0.3), gloss: 0.1 }), { a: q(55, 125) * (i % 2 ? 1 : -1) });
    });
}, { quality: 72 });
/** Fine compost spread on top. */
sprite('compost', [-60, -22, 120, 36], 2.6, () => {
  const q = rng(9);
  const tones = ['#5e4330', '#33211a', '#80604a', '#493225', '#a3845f'];
  return `<path d="M-46 5Q-38 -9 0 -11Q38 -9 46 5Q0 11 -46 5Z" fill="${linear([[0, '#6d4d36'], [1, '#382419']], [0, 0, 0, 1])}"/>` +
    times(260, (i) => {
      const x = q(-44, 44);
      return `<ellipse cx="${n(x)}" cy="${n(5 - (1 - (x / 46) ** 2) * q(-0.2, 1) * 15)}" rx="${n(q(0.6, 2))}" ry="${n(q(0.5, 1.4))}" fill="${tones[i % 5]}"/>`;
    });
}, { quality: 72 });
