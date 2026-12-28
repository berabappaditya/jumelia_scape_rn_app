/**
 * The plants, at every stage a grower sees them.
 *
 *   plant('rosa', { stage: 'bloom' })  →  { back, mid, front }
 *
 * Each value is an SVG string for one depth. The origin is the centre of the stem
 * at the soil line and up is negative y; a full plant is about 100 units tall and
 * 120 wide. No pot is included, so a lesson can stand the plant in a cut-away one.
 *
 * Stages: `bloom`, `bud`, `leafy`, `bare` (just pruned), `shoots` (new growth after
 * pruning) and `droop` (thirsty or root-sick).
 *
 * Options: `leafColour` for a yellowing plant, `flower` for another variety's
 * colour, `seed` for a different individual.
 */
import { adenium, bracts, COLOUR, gerbera, jasmine, jasmineBud, rose, roseBud } from './blooms.mjs';
import { across, at, clip, dropShadow, grain, leaf, linear, lit, mix, n, rng, shade, stem, times } from './kit.mjs';

const DRY = '#a89a52';
const NEW = '#9ccc5a';

/* -------------------------------------------------------------- branches ---- */

const point = ([a, b, c], t) => [0, 1].map((k) => (1 - t) ** 2 * a[k] + 2 * (1 - t) * t * b[k] + t * t * c[k]);
/** The branch's heading at `t`, as a clockwise angle from straight up. */
const heading = ([a, b, c], t) => {
  const [dx, dy] = [0, 1].map((k) => 2 * (1 - t) * (b[k] - a[k]) + 2 * t * (c[k] - b[k]));
  return (Math.atan2(dx, -dy) * 180) / Math.PI;
};
/** The first `t` of a branch, which is what secateurs leave behind. */
const cutAt = ([a, b, c], t) => [a, [0, 1].map((k) => a[k] + (b[k] - a[k]) * t), point([a, b, c], t)];
/** The same branch gone limp: it leans out and its tip hangs. */
const limp = ([a, b, c]) => {
  const side = Math.sign(c[0] - a[0] || 1);
  return [a, [b[0] + side * 4, b[1] * 0.92], [c[0] + side * 16, c[1] * 0.5]];
};

/**
 * One branch with everything on it.
 *
 * `leafAt(size, colour, q)` draws a leaf pointing up. `tip(q)` draws what the
 * branch ends in. `along` lists extra flowers as [t, offset, size].
 */
const branch = (b, kind, stage, q, tone) => {
  const pruned = stage === 'bare' || stage === 'shoots';
  let path = b.path;
  if (pruned) path = cutAt(path, b.keep ?? 0.5);
  if (stage === 'droop') path = limp(path);
  const w1 = pruned ? b.w[0] * 0.75 : b.w[1];
  const colour = (c) => (stage === 'droop' ? mix(c, DRY, 0.38) : c);
  let out = stem(...path, b.w[0], w1, colour(kind.wood));

  if (pruned) {
    // A clean slanted cut, pale at the heart.
    const [x, y] = path[2];
    out += at(x, y, `<ellipse rx="${n(w1 * 0.56)}" ry="${n(w1 * 0.34)}" fill="#efe0b4" stroke="${shade(kind.wood, 0.2)}" stroke-width="${n(w1 * 0.14)}"/>`, { a: heading(path, 1) + 24 });
    if (stage === 'shoots') {
      out += times(3, (i) => {
        const t = 0.45 + i * 0.25;
        const side = i % 2 ? 1 : -1;
        const [sx, sy] = point(path, t);
        const a = heading(path, t) + side * 42;
        return at(sx, sy,
          stem([0, 0], [side * 1, -5], [0, -11], 1.8, 0.9, '#b5653f') +
          at(0, -5, leaf({ l: 9, w: 5, c: NEW, veins: 3 }), { a: -48 }) +
          at(0, -7, leaf({ l: 9, w: 5, c: NEW, veins: 3 }), { a: 46 }) +
          at(0, -10, leaf({ l: 10, w: 5.5, c: mix(NEW, '#c9794a', 0.25), veins: 3 }), { a: 2 }),
          { a, s: 0.9 });
      });
    }
    return out;
  }

  const leaves = b.leaves ?? [];
  const drawLeaf = ([t, side, size = 1]) => {
    const [x, y] = point(path, t);
    const spread = stage === 'droop' ? 125 + q(-14, 14) : q(44, 66);
    // A drooping leaf hangs whichever way its branch points.
    const a = stage === 'droop' ? side * spread : heading(path, t) + side * spread;
    return at(x, y, kind.leaf(size * q(0.92, 1.08), colour(mix(tone, lit(tone, 0.25), q())), q), { a });
  };
  // Every other leaf goes behind the wood, so the branch runs through its leaves.
  const behind = leaves.filter((_, i) => i % 2).map(drawLeaf).join('');
  const ahead = leaves.filter((_, i) => i % 2 === 0).map(drawLeaf).join('');
  out = dropShadow(behind, { dy: 1, amount: 0.9, opacity: 0.22 }) + out + dropShadow(ahead, { dy: 1.2, amount: 1, opacity: 0.26 });

  const flowers = [...(b.along ?? []), [1, 0, b.tip ?? 1]];
  if (stage === 'bloom' || stage === 'bud' || stage === 'droop') {
    for (const [t, off, size] of flowers) {
      if (!size) continue;
      const [x, y] = point(path, t);
      const h = heading(path, t);
      const nx = Math.cos((h * Math.PI) / 180) * off;
      const ny = Math.sin((h * Math.PI) / 180) * off;
      if (stage === 'bud') out += at(x + nx * 0.6, y + ny * 0.6, kind.bud(size, q), { a: h + Math.sign(off) * 24 });
      else if (stage === 'bloom') out += at(x + nx, y + ny, kind.bloom(size, q), { a: q(-12, 12) });
      else if (t === 1) out += at(x, y, kind.bloom(size * 0.72, q), { a: 150 * Math.sign(path[2][0] || 1) });
    }
  }
  return out;
};

/* ---------------------------------------------------------------- kinds ----- */

/** Five leaflets on a stalk, serrated: a rose leaf is compound. */
const roseLeaf = (s, c) =>
  at(0, 0,
    `<path d="M0 0L0 -13" stroke="${shade(c, 0.1)}" stroke-width="0.9" stroke-linecap="round"/>` +
    at(0, -5, leaf({ l: 9.5, w: 6.4, c, teeth: 9, veins: 4, gloss: 0.25 }), { a: -66 }) +
    at(0, -5, leaf({ l: 9.5, w: 6.4, c, teeth: 9, veins: 4, gloss: 0.15 }), { a: 66 }) +
    at(0, -10, leaf({ l: 11, w: 7.4, c, teeth: 9, veins: 4, gloss: 0.25 }), { a: -48 }) +
    at(0, -10, leaf({ l: 11, w: 7.4, c, teeth: 9, veins: 4, gloss: 0.15 }), { a: 48 }) +
    at(0, -12, leaf({ l: 13, w: 8.6, c, teeth: 10, veins: 4, gloss: 0.3 }), { a: 0 }),
    { s });

const plain = (l, w, extra = {}) => (s, c, q) => leaf({ l: l * s, w: w * s, c, curl: q(-0.14, 0.14), ...extra });

const spread = (from, to, count, size = 1) =>
  Array.from({ length: count }, (_, i) => [from + ((to - from) * i) / Math.max(count - 1, 1), i % 2 ? 1 : -1, size * (1 - i * 0.03)]);

const KINDS = {
  rosa: {
    wood: '#5f8742',
    green: '#2b8a45',
    flower: COLOUR.rose,
    leaf: roseLeaf,
    bloom: (s, q, c) => rose(13.5 * s, Math.floor(q(1, 999)), c),
    bud: (s, q, c) => roseBud(6.5 * s, c),
    back: [
      { path: [[-3, 0], [-20, -28], [-35, -58]], w: [4, 2], leaves: spread(0.3, 0.84, 5), tip: 0.98 },
      { path: [[3, 0], [22, -26], [37, -52]], w: [4, 2], leaves: spread(0.3, 0.84, 5), tip: 0.94 },
    ],
    mid: [
      { path: [[-1, 0], [-10, -34], [-17, -78]], w: [4, 2], leaves: spread(0.28, 0.8, 5, 0.95), tip: 0.8 },
      { path: [[1, 0], [12, -36], [21, -76]], w: [4, 2], leaves: spread(0.28, 0.8, 5, 0.95), tip: 0.86 },
    ],
    front: [
      { path: [[0, 0], [-3, -30], [2, -62]], w: [4.6, 2.4], leaves: spread(0.12, 0.8, 7, 1.05), tip: 1.22 },
      { path: [[-1, -2], [-14, -10], [-24, -26]], w: [2.6, 1.4], leaves: spread(0.35, 0.95, 4), tip: 0 },
      { path: [[1, -2], [15, -10], [26, -24]], w: [2.6, 1.4], leaves: spread(0.35, 0.95, 4), tip: 0 },
    ],
  },

  'jasminum-sambac': {
    wood: '#6d8a44',
    green: '#24914b',
    flower: undefined,
    leaf: plain(18, 13, { veins: 5, gloss: 0.5 }),
    bloom: (s, q) => jasmine(8.6 * s, Math.floor(q(1, 999))),
    bud: (s) => jasmineBud(4.4 * s),
    back: [
      { path: [[-3, 0], [-26, -36], [-48, -34]], w: [3.4, 1.4], leaves: spread(0.25, 0.95, 8), tip: 0.95, along: [[0.66, -7, 0.8]] },
      { path: [[3, 0], [26, -38], [50, -36]], w: [3.4, 1.4], leaves: spread(0.25, 0.95, 8), tip: 0.95, along: [[0.68, 7, 0.8]] },
      { path: [[0, 0], [-6, -44], [-24, -78]], w: [3.4, 1.4], leaves: spread(0.3, 0.95, 8), tip: 0.9 },
    ],
    mid: [
      { path: [[1, 0], [10, -44], [26, -76]], w: [3.4, 1.4], leaves: spread(0.25, 0.95, 8), tip: 1, along: [[0.68, -8, 0.82]] },
      { path: [[-1, 0], [-20, -28], [-36, -54]], w: [3, 1.4], leaves: spread(0.3, 0.95, 7), tip: 1 },
    ],
    front: [
      { path: [[0, 0], [3, -40], [-1, -88]], w: [3.8, 1.4], leaves: spread(0.12, 0.96, 11, 1.02), tip: 1, along: [[0.44, 9, 1.1], [0.68, -9, 0.95]] },
      { path: [[0, -2], [15, -16], [32, -44]], w: [2.6, 1.2], leaves: spread(0.3, 0.95, 6), tip: 0.95 },
      { path: [[0, -2], [-12, -8], [-22, -22]], w: [2.4, 1.2], leaves: spread(0.35, 0.95, 5), tip: 0.9 },
    ],
  },

  'bougainvillea-glabra': {
    wood: '#8a6a48',
    green: '#3f8f45',
    flower: COLOUR.magenta,
    leaf: plain(13, 9.5, { shape: 'heart', veins: 4 }),
    bloom: (s, q, c) => bracts(11.8 * s, Math.floor(q(1, 999)), c),
    bud: (s, q, c) => at(0, 0, bracts(4.6 * s, Math.floor(q(1, 999)), mix(c, '#b7d879', 0.3))),
    keep: 0.42,
    back: [
      { path: [[-3, 0], [-30, -70], [-60, -38]], w: [4.4, 1.6], leaves: spread(0.2, 0.92, 9), tip: 0.88, along: [[0.42, -6, 0.9], [0.55, 6, 0.95], [0.66, -5, 1], [0.78, 6, 0.92], [0.88, -5, 0.9]] },
      { path: [[3, 0], [32, -72], [62, -34]], w: [4.4, 1.6], leaves: spread(0.2, 0.92, 9), tip: 0.88, along: [[0.42, 6, 0.9], [0.54, -6, 0.95], [0.66, 5, 1], [0.78, -6, 0.92], [0.89, 5, 0.9]] },
    ],
    mid: [
      { path: [[-1, 0], [-16, -70], [-42, -70]], w: [4.4, 1.6], leaves: spread(0.25, 0.92, 7), tip: 0.98, along: [[0.5, 6, 0.95], [0.62, -7, 1.02], [0.74, 6, 1], [0.86, -5, 0.95]] },
      { path: [[1, 0], [18, -72], [44, -68]], w: [4.4, 1.6], leaves: spread(0.25, 0.92, 7), tip: 0.98, along: [[0.5, -6, 0.95], [0.62, 7, 1.02], [0.74, -6, 1], [0.86, 5, 0.95]] },
    ],
    front: [
      { path: [[0, 0], [-6, -44], [4, -88]], w: [6, 1.8], leaves: spread(0.14, 0.9, 10), tip: 1.08, along: [[0.5, -10, 1.02], [0.58, 9, 1.06], [0.7, -9, 1.1], [0.8, 9, 1.05], [0.9, -7, 1]] },
      { path: [[0, -4], [-14, -18], [-28, -40]], w: [2.8, 1.2], leaves: spread(0.3, 0.9, 5), tip: 0.92, along: [[0.74, 6, 0.85]] },
      { path: [[0, -4], [14, -20], [29, -38]], w: [2.8, 1.2], leaves: spread(0.3, 0.9, 5), tip: 0.92, along: [[0.74, -6, 0.85]] },
    ],
  },

  'adenium-obesum': {
    wood: '#b59a78',
    green: '#2f8447',
    flower: COLOUR.adenium,
    leaf: plain(17, 8.5, { shape: 'spoon', veins: 4, gloss: 0.55 }),
    bloom: (s, q, c) => adenium(12 * s, Math.floor(q(1, 999)), c),
    bud: (s, q, c) => [-20, 6, 28].map((a) => at(0, 0, `<path d="M0 0Q${n(-3 * s)} ${n(-6 * s)} 0 ${n(-12 * s)}Q${n(3 * s)} ${n(-6 * s)} 0 0Z" fill="${linear([[0, lit(c, 0.2)], [1, shade(c, 0.2)]])}"/>`, { a })).join(''),
    keep: 0.6,
    back: [
      { path: [[-9, -30], [-24, -44], [-34, -66]], w: [7, 4], leaves: [[0.86, -1, 1], [0.9, 1, 1], [0.96, -1, 0.95], [1, 1, 0.9]], tip: 0.96, along: [[0.95, -10, 0.74]] },
      { path: [[9, -30], [26, -42], [36, -62]], w: [7, 4], leaves: [[0.86, 1, 1], [0.9, -1, 1], [0.96, 1, 0.95], [1, -1, 0.9]], tip: 0.92, along: [[0.95, 10, 0.72]] },
    ],
    mid: [
      { path: [[4, -34], [12, -56], [16, -82]], w: [6, 3.6], leaves: [[0.84, 1, 0.95], [0.88, -1, 0.95], [0.96, 1, 0.9], [1, -1, 0.85]], tip: 0.95 },
    ],
    front: [
      { path: [[-3, -34], [-8, -56], [-8, -74]], w: [6.6, 4], leaves: [[0.82, -1, 1.05], [0.86, 1, 1.05], [0.94, -1, 1], [0.98, 1, 0.95]], tip: 1.14, along: [[0.88, 13, 0.72]] },
    ],
  },
};

/** The swollen trunk, sitting on its surface roots, above the soil. */
export const caudex = () => {
  const d =
    'M0 6C-20 7 -31 1 -29 -11C-27 -22 -15 -25 -13 -39L-5 -42L0 -37L6 -42L13 -37C15 -25 28 -21 30 -10C31 1 20 7 0 6Z';
  const root = (x0, x1, y, w) => stem([x0, -2], [(x0 + x1) / 2, 2], [x1, y], w, w * 0.4, '#b3946f');
  return (
    root(-16, -37, 7, 9) + root(17, 38, 7, 9) + root(-6, -20, 9, 7) + root(8, 22, 9, 7) +
    dropShadow(`<path d="${d}" fill="${across([[0, '#efdcb8'], [0.3, '#d3b78f'], [0.7, '#a98a66'], [1, '#7f6550']], [-28, -20, 30, 4])}"/>`, { dy: 1.5, amount: 1.6 }) +
    grain(d, { scale: 0.14, stretch: 2.4, opacity: 0.2, colour: '#5c4028', seed: 4 }) +
    `<g clip-path="${clip(d)}" fill="none" stroke-linecap="round"><path d="M-26 -8Q0 0 27 -9M-22 -16Q0 -9 22 -17M-15 -25Q0 -19 15 -26M-27 0Q0 7 28 -1" stroke="#7b5f45" stroke-width="0.9" opacity="0.42"/><path d="M-21 -12Q-20 -20 -11 -28" stroke="#fff3d6" stroke-width="3.4" opacity="0.5"/></g>`
  );
};

/** Gerbera leaves: lobed, all from the crown. */
const gerberaLeaf = (l, w, c, curl) => {
  const lobes = 5;
  const edge = (s) =>
    times(lobes, (i) => {
      const t0 = i / lobes;
      const t1 = (i + 1) / lobes;
      const half = (t) => w * 0.5 * Math.sin(Math.PI * (0.1 + t * 0.86)) ** 0.8 * (0.55 + t * 0.55);
      const x = (t) => curl * l * t * t;
      const y = (t) => -l * t;
      return `Q${n(x(t0 + 0.13) + s * half(t0 + 0.13) * 1.35)} ${n(y(t0 + 0.06))} ${n(x(t1) + s * half(t1) * (i === lobes - 1 ? 0 : 0.72))} ${n(y(t1))}`;
    });
  const rib = `M0 0Q${n(curl * l * 0.2)} ${n(-l * 0.5)} ${n(curl * l)} ${n(-l)}`;
  const left = `M0 0${edge(-1)}Q${n(curl * l * 0.2)} ${n(-l * 0.5)} 0 0Z`;
  const right = `M0 0${edge(1)}Q${n(curl * l * 0.2)} ${n(-l * 0.5)} 0 0Z`;
  return (
    `<path d="${left}" fill="${linear([[0, lit(c, 0.4)], [0.6, lit(c, 0.1)], [1, shade(c, 0.12)]], [0, 0, 0.8, 1])}"/>` +
    `<path d="${right}" fill="${linear([[0, c], [1, shade(c, 0.36)]], [0.1, 0, 0.8, 1])}"/>` +
    `<path d="${times(5, (i) => {
      const t = 0.2 + i * 0.14;
      const x = curl * l * t * t;
      const k = w * 0.3 * Math.sin(Math.PI * (0.2 + t * 0.75));
      return `M${n(x)} ${n(-l * t)}l${n(-k)} ${n(-l * 0.09)}M${n(x)} ${n(-l * t)}l${n(k)} ${n(-l * 0.09)}`;
    })}" stroke="${lit(c, 0.5)}" stroke-width="0.5" opacity="0.6" stroke-linecap="round"/>` +
    `<path d="${rib}" stroke="${lit(c, 0.6)}" stroke-width="1" fill="none" stroke-linecap="round" opacity="0.85"/>`
  );
};

const gerberaPlant = (stage, q, green, flower) => {
  const c = stage === 'droop' ? mix(green, DRY, 0.4) : green;
  const rosette = (list) =>
    dropShadow(list.map(([a, l, w, curl, t = 0]) => at(0, 0, gerberaLeaf(l, w, mix(c, lit(c, 0.25), t), curl), { a: stage === 'droop' ? a * 1.35 : a })).join(''), { dy: 1.4, amount: 1.3, opacity: 0.3 });
  const scape = (path, r) => {
    if (stage === 'leafy' || stage === 'bare' || stage === 'shoots') return '';
    const p = stage === 'droop' ? limp(path) : stage === 'bud' ? cutAt(path, 0.62) : path;
    const [x, y] = p[2];
    const head = stage === 'bud'
      ? at(x, y, `<path d="M-5 0Q-6.5 -7 0 -8.5Q6.5 -7 5 0Q0 4 -5 0Z" fill="${linear([[0, '#a8cf73'], [1, '#4e8a40']])}"/><path d="M-3.5 -7.5L-2 -11L0 -8.5L2 -11L3.5 -7.5Z" fill="${flower}"/>`)
      : at(x, y, gerbera(r, Math.floor(q(1, 999)), stage === 'droop' ? mix(flower, '#b98a6a', 0.4) : flower), { a: stage === 'droop' ? 60 : q(-8, 8), sx: stage === 'droop' ? 0.7 : 1 });
    return stem(...p, 3.2, 2.4, stage === 'droop' ? mix('#7fa650', DRY, 0.4) : '#7fa650') + head;
  };
  const small = stage === 'shoots';
  return {
    back:
      scape([[-2, 0], [-10, -40], [-31, -60]], 17) + scape([[2, 0], [12, -36], [33, -52]], 16) +
      rosette([[-86, 44, 21, 0.18], [86, 44, 21, -0.18], [-62, 48, 23, 0.12, 0.3], [62, 48, 23, -0.12]]),
    mid: scape([[0, 0], [-4, -44], [3, -82]], 20) + rosette([[-38, 46, 23, 0.08, 0.5], [40, 45, 23, -0.08, 0.2]]),
    front:
      rosette([[-104, 34, 18, 0.2, 0.5], [104, 34, 18, -0.2], [-16, 34, 18, -0.05, 0.7], [20, 32, 17, 0.06, 0.5], [-70, 32, 17, 0.1, 0.8], [74, 31, 17, -0.1, 0.4]]) +
      (small ? [[-24, 17], [6, 20], [32, 16]].map(([a, l]) => at(0, 1, gerberaLeaf(l, 8, NEW, 0), { a })).join('') : ''),
  };
};

/** A rubber-fig-like foliage plant, for any record with no drawing of its own. */
const leafyPlant = (stage, q, green) => {
  const c = stage === 'droop' ? mix(green, DRY, 0.4) : green;
  const big = (list, tone = c) =>
    dropShadow(list.map(([x, y, a, l, w]) => at(x, y, leaf({ l, w, c: mix(tone, lit(tone, 0.3), q()), curl: q(-0.1, 0.1), veins: 8, gloss: 0.5 }), { a: stage === 'droop' ? a * 1.5 : a })).join(''), { dy: 1.6, amount: 1.4, opacity: 0.3 });
  return {
    back: stem([-1, 0], [-4, -40], [-1, -72], 4.4, 2, '#7a8a4a') + big([[-2, -14, -66, 46, 25], [0, -18, 64, 46, 25], [-3, -44, -52, 44, 24], [0, -46, 54, 44, 24]], shade(c, 0.12)),
    mid: big([[-2, -30, -34, 46, 25], [0, -32, 36, 46, 25], [-1, -62, -26, 40, 21]]),
    front: big([[-1, -6, -44, 40, 23], [1, -8, 46, 38, 22], [-1, -66, 16, 42, 21], [0, -22, 4, 40, 22]]),
  };
};

export const PLANTS = [...Object.keys(KINDS), 'gerbera-jamesonii'];

export const plant = (id, { stage = 'bloom', seed = 7, leafColour, flower } = {}) => {
  const q = rng(seed);
  if (id === 'gerbera-jamesonii') return gerberaPlant(stage, q, leafColour ?? '#3f8c46', flower ?? COLOUR.gerbera);
  const kind = KINDS[id];
  if (!kind) return leafyPlant(stage, q, leafColour ?? '#2f8450');
  const green = leafColour ?? kind.green;
  const fresh = flower ?? kind.flower;
  const colour = fresh && stage === 'droop' ? mix(fresh, '#b98a6a', 0.45) : fresh;
  const dressed = { ...kind, bloom: (s, r) => kind.bloom(s, r, colour), bud: (s, r) => kind.bud(s, r, colour) };
  const depth = (list, tone) => list.map((b) => branch({ keep: kind.keep, ...b }, dressed, stage, q, tone)).join('');
  // Further back is cooler and darker, which is most of what makes it look deep.
  const back = depth(kind.back, shade(green, 0.2));
  const mid = depth(kind.mid, green);
  const front = depth(kind.front, lit(green, 0.08));
  return id === 'adenium-obesum' ? { back, mid, front: front + caudex() } : { back, mid, front };
};
