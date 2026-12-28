/** Pieces that belong to one or two lessons: trained branches, new plants, recipes, varieties. */
import { bracts, COLOUR, gerbera } from '../blooms.mjs';
import { across, at, blur, clip, contact, dropShadow, leaf, linear, lit, mix, n, radial, rng, shade, stem, times } from '../kit.mjs';
import { LEAF, TONE } from './closeups.mjs';
import { sprite } from './sprite.mjs';

/* ----------------------------------------------------- one long branch ----- */

const at2 = ([a, b, c], t) => [0, 1].map((k) => (1 - t) ** 2 * a[k] + 2 * (1 - t) * t * b[k] + t * t * c[k]);
const aim = ([a, b, c], t) => {
  const [dx, dy] = [0, 1].map((k) => 2 * (1 - t) * (b[k] - a[k]) + 2 * t * (c[k] - b[k]));
  return (Math.atan2(dx, -dy) * 180) / Math.PI;
};
/** `leaves` and `blooms` are counts spread between the given fractions of the branch. */
const cane = (path, { seed = 3, w = [4, 2], c = '#8a6a48', green = '#46944a', size = 13, shape = 'heart', ratio = 0.72, leaves = 9, from = 0.12, to = 1, blooms = 0, bloomFrom = 0, r = 9, thorns = 0, flower = COLOUR.magenta } = {}) => {
  const q = rng(seed);
  const put = Array.from({ length: leaves }, (_, i) => {
    const t = from + ((to - from) * i) / Math.max(1, leaves - 1);
    const s = i % 2 ? 1 : -1;
    return at(...at2(path, t), leaf({ l: size * q(0.88, 1.1), w: size * ratio, c: mix(green, lit(green, 0.3), q()), shape, veins: 4 }), { a: aim(path, t) + s * q(46, 68) });
  });
  return (
    dropShadow(put.filter((_, i) => i % 2).join(''), { dy: 1, amount: 0.9, opacity: 0.22 }) +
    stem(...path, w[0], w[1], c) +
    times(thorns, (i) => { const t = 0.1 + (0.8 * i) / thorns; const s = i % 2 ? 1 : -1; return at(...at2(path, t), `<path d="M-1.6 0L${s * 7} -3L1.6 0Z" transform="translate(${s * 1.4} 0)" fill="#7a4a35"/>`, { a: aim(path, t) }); }) +
    dropShadow(put.filter((_, i) => i % 2 === 0).join(''), { dy: 1, amount: 0.9, opacity: 0.24 }) +
    times(blooms, (i) => { const t = bloomFrom + ((1 - bloomFrom) * i) / Math.max(1, blooms - 1); const [x, y] = at2(path, t); return at(x + q(-3, 3), y + q(-7, 3), bracts(r * q(0.9, 1.1), Math.floor(q(1, 999)), flower)); })
  );
};

/** Stems tied flat along the canes, in colour from end to end. The origin is the soil. */
sprite('trained-flat', [-90, -140, 180, 146], 2.4, () =>
  [[-112, 60], [-76, -62], [-76, 62], [-40, -60], [-40, 62], [-112, -62]].map(([y, x], i) =>
    cane([[0, 0], [x * 0.06, y * 1.12], [x, y]], { seed: i + 2, w: [4.4, 2], leaves: 8, from: 0.35, blooms: 7, bloomFrom: 0.45, r: 8.6 })).join(''), { quality: 74 });
/** The same plant left to climb: a bare middle and colour only at the tips. */
sprite('trained-up', [-90, -140, 180, 146], 2.4, () =>
  [[-22, -124], [22, -122], [0, -132]].map(([x, y], i) =>
    cane([[0, 0], [x * 1.1, y * 0.5], [x, y]], { seed: i + 7, w: [4.4, 2], leaves: 9, from: 0.2, to: 0.92, blooms: 2, bloomFrom: 0.95, r: 8.6 })).join(''), { quality: 74 });

/** A strong shoot going straight up past everything else, base at the origin. */
const RISER = {
  rose: { c: '#8fbf62', green: '#8fc659', size: 13, shape: 'oval', ratio: 0.5, thorns: 9 },
  adenium: { c: '#a8c274', green: '#8cc25c', size: 17, shape: 'spoon', ratio: 0.42 },
  bougainvillea: { c: '#7fae52', green: '#86c05a', size: 13, thorns: 8 },
};
for (const [kind, o] of Object.entries(RISER))
  sprite(`riser-${kind}`, [-50, -150, 100, 156], 2.4, () => cane([[0, 0], [16, -46], [12, -132]], { ...o, w: [6.4, 3.4], leaves: 10, from: 0.2 }), { quality: 74 });

/** Reaching for light: thin stems, small pale leaves far apart. */
sprite('stretched', [-90, -130, 180, 136], 2.4, () =>
  [[-46, -86], [40, -92], [-8, -116], [62, -58]].map(([x, y], i) =>
    cane([[0, 0], [x * 0.2, y * 0.8], [x, y]], { seed: i + 3, w: [2.6, 1.2], green: '#a9c97a', size: 7.4, leaves: 6, from: 0.25 })).join(''));

/* --------------------------------------------------------------- pieces ---- */

/** A flower stalk to twist away, base at the origin. */
sprite('scape-gerbera', [-30, -130, 60, 136], 2.6, () => stem([0, 0], [-3, -50], [2, -96], 4.6, 3.4, '#8a9a55') + at(2, -98, gerbera(20, 4, '#b87a4e'), { a: 14 }));
sprite('bract', [-9, -20, 18, 24], 4, () => {
  const d = 'M0 0C-10 -3 -9 -13 0 -18C9 -13 10 -3 0 0Z';
  return `<path d="${d}" fill="${linear([[0, '#f07ab8'], [0.5, '#d43a8c'], [1, '#93165f']])}"/><path d="M0 0V-16M0 -5l-5 -4M0 -5l5 -4M0 -10l-4 -3M0 -10l4 -3" stroke="#7d1450" stroke-width="0.6" opacity="0.6" fill="none"/>`;
});
sprite('leaf-fallen', [-10, -22, 20, 26], 4, () => leaf({ l: 19, w: 13, c: '#dfb93f', shape: 'heart', veins: 4, curl: 0.12 }));
sprite('leaf-green', [-10, -22, 20, 26], 4, () => leaf({ l: 19, w: 13, c: '#46944a', shape: 'heart', veins: 4, curl: -0.1 }));
sprite('butterfly-wing', [-2, -20, 26, 40], 5, () => {
  const up = 'M0 -1C4 -16 18 -20 21 -14C22 -6 10 1 0 1Z';
  const low = 'M0 0C9 0 17 5 15 12C11 17 3 11 0 3Z';
  return `<path d="${low}" fill="${linear([[0, '#ffcf5c'], [1, '#e0791a']])}"/><path d="${up}" fill="${linear([[0, '#ffb52e'], [0.7, '#f0791f'], [1, '#6b2a10']], [0, 1, 1, 0])}"/><path d="M1 0Q10 -8 18 -14M1 0Q12 -4 19 -9M1 1Q8 5 13 10" stroke="#7a2f10" stroke-width="0.7" fill="none" opacity="0.7"/><circle cx="17.6" cy="-13.4" r="1.2" fill="#fff"/><circle cx="19" cy="-10.4" r="0.8" fill="#fff"/><circle cx="12.4" cy="10.4" r="1" fill="#fff"/>`;
});
sprite('butterfly-body', [-6, -14, 12, 24], 5, () => `<path d="M-0.4 -6Q-2 -11 -4.4 -12M0.4 -6Q2 -11 4.4 -12" stroke="#3a2114" stroke-width="0.6" fill="none"/><ellipse rx="1.6" ry="7" fill="${linear([[0, '#7a4a2a'], [1, '#2a160c']])}"/><circle cy="-6.6" r="1.7" fill="#3a2114"/>`);

/** One radial branch seen from above, base at the origin, and a dead one that crosses it. */
for (const kind of ['rose', 'jasmine'])
  sprite(`above-${kind}`, [-50, -90, 100, 96], 2.4, () => { const q = rng(5); return stem([0, 0], [2, -30], [0, -62], 7, 4, kind === 'rose' ? '#6d9a4c' : '#7a9a4a') + dropShadow([[-34, -58, 26], [-40, 56, 26], [-52, -34, 28], [-56, 32, 28], [-60, 0, 28]].map(([y, a, l]) => at(0, y, LEAF[kind](l, a, mix(TONE[kind], lit(TONE[kind], 0.35), q()), q))).join(''), { dy: 1.6, amount: 1.5 }); }, { quality: 72 });
sprite('above-dead', [-46, -20, 92, 40], 2.4, () => dropShadow(stem([-38, 6], [0, -8], [38, 2], 7, 4, '#8a6a4c') + stem([-6, 0], [2, -8], [8, -14], 3.6, 2, '#7a5a3e') + stem([12, -2], [18, 6], [26, 11], 3.2, 1.8, '#7a5a3e'), { dy: 2, amount: 1.6 }));

/* ----------------------------------------------------------- new plants ---- */

/** A low branch bent into the next pot. The origin is the mother's stem at the soil; the tip stands at (128, -44). */
sprite('layer-branch', [-20, -80, 190, 110], 2.4, () =>
  cane([[0, -8], [34, -66], [78, -8]], { seed: 4, w: [5, 4], leaves: 7, from: 0.15, to: 0.75, size: 14 }) +
  cane([[78, -8], [98, 14], [116, -4]], { seed: 9, w: [4, 3.4], leaves: 0 }) +
  `<path d="M90 4Q97 7 104 4" stroke="#e9e0b0" stroke-width="3.4" fill="none" stroke-linecap="round"/>` +
  cane([[116, -4], [128, -20], [126, -52]], { seed: 5, w: [3.4, 1.8], leaves: 7, from: 0.15, size: 13, green: '#6cb050' }));
sprite('young-roots', [-24, -6, 48, 40], 3, () => { const q = rng(6); return times(9, (i) => { const a = -60 + i * 15; const l = q(14, 26); const x = Math.sin((a * Math.PI) / 180) * l; return stem([0, 0], [x * 0.4 + q(-3, 3), l * 0.6], [x, l], 1.8, 0.7, ['#f7ecd6', '#e6d2ac'][i % 2]); }); });
/** A pencil-thick cutting: bare below for the soil, a pair of leaves left on top. The origin is the soil line. */
sprite('cutting', [-34, -70, 68, 110], 2.8, () => {
  const w = 5;
  return dropShadow(stem([0, 30], [1, -10], [0, -48], w, w * 0.92, '#93704a'), { dy: 1, amount: 1 }) + `<path d="M${-w / 2} 27L${w / 2} 33V35L${-w / 2} 31Z" fill="#f3e6bd"/><ellipse cy="-48" rx="${w / 2}" ry="1.4" fill="#efe0b4"/>` +
    [[8, 1], [-10, -1], [-28, 1]].map(([y, s]) => `<path d="M${s * 2} ${y}q${s * 4} -1 ${s * 4} -5q${-s * 3} 0 ${-s * 4} 2Z" fill="#a8cf73"/>`).join('') +
    [[-38, -62, 22], [-42, 58, 24], [-46, 6, 19]].map(([y, a, l]) => at(0, y, leaf({ l, w: l * 0.7, c: '#4c9a50', shape: 'heart', veins: 5 }), { a })).join('');
});

/* --------------------------------------------------------------- recipe ---- */

/** Each potting ingredient as a slab of itself, cropped in the app to its share of the mix. */
const GRAIN = {
  compost: ['#54402e', ['#7b6147', '#33251a', '#927352', '#46602f'], 260, [0.8, 3.4], 0.7],
  vermicompost: ['#4b382a', ['#6b5240', '#2c1f16', '#80654e'], 420, [0.8, 2.1], 0.8],
  'garden-soil': ['#8f6843', ['#a98058', '#6b4b2e', '#bf9870'], 300, [0.7, 2.8], 0.8],
  'river-sand': ['#dbc08c', ['#f3e0b6', '#b99a62', '#fff3d6', '#a78a5a'], 640, [0.5, 1.3], 0.9],
  cocopeat: ['#b5763f', ['#d39a62', '#8a5426', '#e0b07c'], 0, [0, 0], 0],
  cinder: ['#77736d', ['#a7a29a', '#4e4a45', '#c4beb4', '#8c6f58'], 130, [2, 5.6], 0.78],
  'bone-meal': ['#efe6d2', ['#ffffff', '#cdbf9f', '#ddd0b2'], 420, [0.5, 1.4], 0.9],
};
for (const [name, [base, tones, count, [lo, hi], flat]] of Object.entries(GRAIN))
  sprite(`mix-${name}`, [0, 0, 136, 128], 2.2, () => {
    const q = rng(name.length);
    const box = 'M0 0H136V128H0Z';
    return `<path d="${box}" fill="${across([[0, lit(base, 0.08)], [1, shade(base, 0.12)]], [0, 0, 136, 0])}"/><g clip-path="${clip(box)}">` +
      times(count, (i) => { const [rx, x, y] = [q(lo, hi), q(0, 136), q(0, 128)]; return (name === 'cinder' ? `<ellipse cx="${n(x + 0.8)}" cy="${n(y + 1.2)}" rx="${n(rx)}" ry="${n(rx * flat)}" fill="#2f2c29" opacity="0.5"/>` : '') + `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(rx * flat * q(0.8, 1))}" fill="${tones[i % tones.length]}" opacity="${n(q(0.6, 1))}"/>`; }) +
      (name === 'cocopeat' ? times(420, (i) => { const [x, y, a] = [q(0, 136), q(0, 128), q(-0.7, 0.7)]; const l = q(3, 10); return `<path d="M${n(x)} ${n(y)}q${n(l / 2)} ${n(q(-3, 3))} ${n(l)} ${n(a * l)}" stroke="${tones[i % 3]}" stroke-width="${n(q(0.5, 1.3))}" fill="none" stroke-linecap="round" opacity="0.85"/>`; }) : '') + '</g>';
  }, { quality: 62, trim: false });

/* ------------------------------------------------------------ varieties ---- */

/** Bougainvillea colours by name. Keep the names in step with `varieties` in the guide. */
const bunch = (one, spots) => dropShadow(spots.map(([x, y, a, s], i) => at(x, y, one(i), { a, s })).join(''), { dy: 1.5, amount: 1.6 });
const TRIO = [[-19, 12, -20, 0.8], [20, 13, 16, 0.8], [0, -14, 0, 0.95]];
const gold = (l) => leaf({ l, w: l * 0.68, c: '#4c9a50', shape: 'heart', veins: 5 }) + blur(`<path d="M0 ${-l * 0.2}C${-l * 0.24} ${-l * 0.4} ${-l * 0.12} ${-l * 0.76} 0 ${-l * 0.84}C${l * 0.16} ${-l * 0.7} ${l * 0.18} ${-l * 0.36} 0 ${-l * 0.2}Z" fill="#f2d45c"/>`, 1);
const cream = (l) => leaf({ l, w: l * 0.76, c: '#f3e8bf', shape: 'heart', veins: 0, gloss: 0 }) + at(0, -l * 0.08, leaf({ l: l * 0.78, w: l * 0.52, c: '#4c9a50', shape: 'heart', veins: 5 }));
const plain = (l) => leaf({ l, w: l * 0.7, c: '#4c9a50', shape: 'heart', veins: 5 });
const foliage = (kind) => dropShadow([[-14, 16, -108, 30], [14, 18, 112, 30], [-10, 4, -58, 32], [12, 2, 62, 32], [-4, 22, -160, 26], [6, 22, 158, 26]].map(([x, y, a, l]) => at(x, y, kind(l), { a })).join(''), { dy: 1.4, amount: 1.4 });
const double = (c) => (i) => dropShadow(times(3, (r) => times(6 - r, (k) => at(0, 0, bractOne(17 - r * 4.4, mix(c, r % 2 ? '#ff9db0' : '#7d1233', 0.16 + r * 0.08)), { a: k * (360 / (6 - r)) + r * 26 + i * 17 }))), { dy: 0.8, amount: 0.8 });
function bractOne(l, c) {
  const w = l * 0.92;
  const d = `M0 0C${n(-w * 0.62)} ${n(-l * 0.16)} ${n(-w * 0.56)} ${n(-l * 0.7)} 0 ${n(-l)}C${n(w * 0.56)} ${n(-l * 0.7)} ${n(w * 0.62)} ${n(-l * 0.16)} 0 0Z`;
  return `<path d="${d}" fill="${linear([[0, lit(c, 0.42)], [0.45, c], [1, shade(c, 0.25)]])}"/><path d="M0 0V${n(-l * 0.86)}" stroke="${shade(c, 0.35)}" stroke-width="0.6" opacity="0.5"/>`;
}
/** White and pale bracts need their own shading: the kit's mixes toward magenta. */
const trio = (c, r = 24) => (i) => dropShadow(times(3, (k) => at(0, 0, veined(r, c, k), { a: k * 120 + i * 14 })), { dy: 1.4, amount: 1.5, opacity: 0.32 }) +
  [0, 120, 240].map((a) => at(0, 0, `<path d="M0 0V${-r * 0.3}" stroke="${mix(c, '#c9a86a', 0.5)}" stroke-width="2" stroke-linecap="round"/><circle cy="${-r * 0.36}" r="3" fill="#fffbe6"/><circle cy="${-r * 0.36}" r="1.1" fill="#e6c34e"/>`, { a: a + i * 14 + 8 })).join('');
function veined(r, c, k) {
  const l = r * (1 + k * 0.04);
  const w = r * 0.92;
  const pale = parseInt(c.slice(1, 3), 16) + parseInt(c.slice(3, 5), 16) > 440;
  const dark = pale ? mix(c, '#9fb089', 0.5) : shade(c, 0.3);
  const d = `M0 0C${n(-w * 0.62)} ${n(-l * 0.16)} ${n(-w * 0.56)} ${n(-l * 0.7)} 0 ${n(-l)}C${n(w * 0.56)} ${n(-l * 0.7)} ${n(w * 0.62)} ${n(-l * 0.16)} 0 0Z`;
  return `<path d="${d}" fill="${linear([[0, lit(c, pale ? 0.1 : 0.42)], [0.45, c], [1, dark]], [0.15, 0, 0.85, 1])}"/><path d="M0 0V${n(-l * 0.9)}${times(4, (j) => { const y = -l * (0.16 + j * 0.17); const x = w * 0.3; return `M0 ${n(y)}Q${n(-x * 0.6)} ${n(y - l * 0.04)} ${n(-x)} ${n(y - l * 0.12)}M0 ${n(y)}Q${n(x * 0.6)} ${n(y - l * 0.04)} ${n(x)} ${n(y - l * 0.12)}`; })}" stroke="${shade(dark, 0.2)}" stroke-width="0.7" fill="none" opacity="0.5" stroke-linecap="round"/>`;
}
const VARIETY = {
  mahara: () => foliage(plain) + bunch(double('#c92a50'), [[-17, 10, 0, 1.05], [18, 11, 0, 1.05], [0, -15, 0, 1.2]]),
  'mary-palmer': () => foliage(plain) + bunch((i) => trio(['#d03a88', '#fbf6ee', '#fbf6ee'][i])(i), TRIO),
  thimma: () => foliage(gold) + bunch((i) => trio(['#fbf6ee', '#d03a88', '#d03a88'][i])(i), TRIO),
  shubhra: () => foliage(plain) + bunch(trio('#fbf8ee'), TRIO),
  sanderiana: () => foliage(plain) + bunch(trio('#8f359a'), TRIO),
  'torch-glow': () => dropShadow(stem([0, 44], [2, 10], [0, -34], 4, 2.4, '#8a6a48')) + dropShadow(times(15, (i) => at((i % 3 - 1) * 9, 30 - i * 5, trio(i % 2 ? '#c8327c' : '#b0246a', 13)(i), {})) , { dy: 1.2, amount: 1.2 }) + at(0, 40, plain(20), { a: -100 }) + at(0, 40, plain(20), { a: 100 }),
  'raspberry-ice': () => foliage(cream) + bunch(trio('#cc2f66'), TRIO),
  'lady-mary-baring': () => foliage(plain) + bunch(trio('#f2b51f'), TRIO),
  partha: () => foliage(plain) + bunch((i) => trio(['#f08a3c', '#e0559a', '#f08a3c'][i])(i), TRIO),
  'barbara-karst': () => foliage(plain) + bunch(trio('#cf1f4f'), TRIO),
};
for (const [name, draw] of Object.entries(VARIETY)) sprite(`variety-${name}`, [-56, -56, 112, 112], 2.3, draw, { quality: 74 });
