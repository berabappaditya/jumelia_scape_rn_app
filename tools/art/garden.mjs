/**
 * Everything on and around the terrace that moves or stands in front of the
 * view: the wall, the sun, clouds, the cat, and what each ritu brings.
 */
import { across, at, blur, contact, grain, leaf, linear, lit, mix, n, petal, radial, rng, shade, stem, times } from './kit.mjs';

/* ------------------------------------------------------------------ wall ---- */

/** Repeats every 480 across; 34 deep. */
export const wall = () => {
  const q = rng(5);
  const clay = '#cf7650';
  const cell = (i) => {
    const x = i * 30 + 15;
    const c = mix(clay, i % 3 ? '#b95c3a' : '#e08d62', q(0, 0.35));
    const lobes = [0, 90, 180, 270];
    return (
      `<rect x="${x - 14.4}" y="10.6" width="28.8" height="23" rx="0.8" fill="${linear([[0, lit(c, 0.25)], [0.5, c], [1, shade(c, 0.2)]])}"/>` +
      // A pierced star: the near edge in shadow, the far edge catching light.
      lobes.map((a) => at(x, 22.4, '<path d="M-1.6 -1.6Q-4.6 -8.2 0 -9.8Q4.6 -8.2 1.6 -1.6Z" fill="#54271c"/><path d="M-0.4 -2.4Q2.9 -7.4 0 -9.4Q4 -7.6 1.4 -2Z" fill="#f0a77e" opacity="0.5"/>', { a })).join('') +
      `<circle cx="${x}" cy="22.4" r="2.9" fill="${radial([[0, lit(c, 0.5)], [1, shade(c, 0.1)]], [0.35, 0.3, 0.8])}"/>` +
      [[-12, 13], [12, 13], [-12, 31.5], [12, 31.5]].map(([dx, y]) => `<circle cx="${x + dx}" cy="${y}" r="1.2" fill="#54271c" opacity="0.8"/>`).join('')
    );
  };
  return (
    `<rect y="9" width="480" height="25" fill="#7d3b27"/>${times(16, cell)}` +
    grain('M0 10H480V34H0Z', { opacity: 0.2, scale: 0.35 }) +
    `<rect y="9.4" width="480" height="6" fill="${linear([[0, '#3a1420', 0.5], [1, '#3a1420', 0]], [0, 0, 0, 1])}"/>` +
    `<rect width="480" height="10" fill="${linear([[0, '#fff8ea'], [0.32, '#fbe6cb'], [0.4, '#eccda9'], [1, '#d9ae88']], [0, 0, 0, 1])}"/>` +
    grain('M0 0H480V10H0Z', { opacity: 0.09, scale: 0.25, stretch: 3 }) +
    times(46, () => `<path d="M${n(q(0, 478))} ${n(q(4, 6))}v${n(q(1.5, 5))}" stroke="#a8765a" stroke-width="${n(q(0.4, 1.4))}" opacity="0.16" stroke-linecap="round"/>`) +
    // Moss in the joints, where the pots are watered.
    times(90, () => `<circle cx="${n([42, 160, 171, 300, 428][Math.floor(q(0, 5))] + q(-11, 11))}" cy="${n(9.6 + q(-0.8, 1.6))}" r="${n(q(0.4, 1.3))}" fill="${mix('#6f9a4a', '#3f6f3c', q())}" opacity="0.8"/>`)
  );
};

/* ------------------------------------------------------------------- sky ---- */

/** Drawn within ±60. The halo is its own layer, so it can breathe. */
export const halo = (c) =>
  `<circle r="60" fill="${radial([[0, '#fffbe6', 0.95], [0.35, lit(c, 0.3), 0.6], [0.65, c, 0.22], [1, c, 0]])}"/>` +
  blur(times(18, (i) => at(0, 0, `<path d="M-2.2 -27L0 ${i % 2 ? -46 : -55}L2.2 -27Z" fill="#fff6cf" opacity="${i % 2 ? 0.35 : 0.5}"/>`, { a: i * 20 })), 1.4);
export const disc = (c) =>
  `<circle r="21" fill="${radial([[0, '#fffdf0'], [0.55, lit(c, 0.45)], [1, c]], [0.4, 0.36, 0.66])}"/>`;

/** A cumulus, 200 × 90, built of lit puffs over a flat, shaded base. */
export const cloud = (seed, { top = '#ffffff', under = '#b9cfe0' } = {}) => {
  const q = rng(seed);
  const puffs = [];
  for (let i = 0; i < 60; i++) {
    const t = q(0.06, 0.94);
    const hump = Math.sin(Math.PI * t) ** 0.8 * (0.72 + 0.28 * Math.sin(t * 9 + seed));
    const y = 72 - q(0, 1) * hump * 46;
    puffs.push([18 + t * 164, y, q(8, 17) * (0.55 + hump * 0.5)]);
  }
  puffs.sort((a, b) => b[1] - a[1]);
  const body = puffs.map(([x, y, r]) => {
    const c = mix(top, under, Math.max(0, Math.min(1, (y - 26) / 52)));
    return `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${radial([[0, mix(c, top, 0.75)], [0.6, c], [1, mix(c, under, 0.45)]], [0.36, 0.28, 0.8])}"/>`;
  }).reverse().join('');
  return blur(body, 1.1) + blur(`<ellipse cx="100" cy="80" rx="76" ry="5" fill="${under}" opacity="0.5"/>`, 2.5);
};

/** The low monsoon bank, 520 × 110. */
export const monsoon = () => {
  const q = rng(8);
  let out = '';
  for (let row = 0; row < 3; row++) {
    const c = ['#6f8796', '#849ba9', '#a3b7c2'][row];
    out += times(26, (i) => {
      const x = i * 20 + q(-10, 14);
      const r = q(17, 30) - row * 3;
      return `<circle cx="${n(x)}" cy="${n(56 - row * 24 + q(-6, 8))}" r="${n(r)}" fill="${radial([[0, lit(c, 0.34)], [0.7, c], [1, shade(c, 0.1)]], [0.4, 0.3, 0.75])}"/>`;
    });
  }
  return blur(out, 2.4);
};

/** Rain, 480 × 240, repeating vertically. */
export const rain = (seed, count, lo, hi) => {
  const q = rng(seed);
  return times(count, () => {
    const [x, y, l, w] = [q(0, 480), q(0, 240), q(lo, hi), q(0.6, 1.5)];
    return [y, y - 240].map((yy) =>
      `<rect x="${n(x)}" y="${n(yy)}" width="${n(w)}" height="${n(l)}" rx="${n(w / 2)}" fill="${linear([[0, '#eaf6fb', 0], [0.75, '#f4fbff', 0.75], [1, '#ffffff', 0.95]], [0, 0, 0, 1])}"/>`).join('');
  });
};

/** A drop breaking on the wall, 24 × 14. */
export const splash = () =>
  '<ellipse cx="12" cy="11" rx="9" ry="2.2" fill="none" stroke="#fff" stroke-width="0.9" opacity="0.85"/><ellipse cx="12" cy="11" rx="4.5" ry="1.1" fill="none" stroke="#dff1f8" stroke-width="0.7"/>' +
  [[-7, 4, 1], [-3.6, 1.6, 1.2], [0.6, 3.4, 0.9], [4, 1.2, 1.1], [7.4, 4.6, 0.9]].map(([x, y, r]) => `<circle cx="${12 + x}" cy="${y}" r="${r}" fill="#f6fcff"/>`).join('');

/* --------------------------------------------------------------- animals ---- */

const fur = (q, count, place, c) =>
  times(count, () => {
    const [x, y, a] = place();
    const k = q() > 0.5 ? lit(c, q(0.15, 0.5)) : shade(c, q(0.05, 0.22));
    return `<path d="M0 0q${n(q(-0.6, 0.6))} ${n(-q(1.2, 2))} ${n(q(-0.4, 0.4))} ${n(-q(2.2, 3.6))}" transform="translate(${n(x)} ${n(y)}) rotate(${n(a + q(-14, 14))})" stroke="${k}" stroke-width="0.45" fill="none" opacity="0.65" stroke-linecap="round"/>`;
  });

/** The terrace cat, asleep: 100 × 66. The tail is a layer of its own. */
export const catTail = () => {
  const q = rng(4);
  const points = Array.from({ length: 13 }, (_, i) => {
    const t = i / 12;
    return [84 + 13 * Math.sin(t * 2.3) + t * 2, 56 - t * 40, 4.6 - t * 1.3];
  });
  return points.map(([x, y, r], i) =>
    `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${radial([[0, '#ffc877'], [0.6, i % 4 === 3 || i === 12 ? '#c96d22' : '#eb9a3c'], [1, '#b8611f']], [0.3, 0.3, 0.85])}"/>`).join('') +
    fur(q, 90, () => {
      const [x, y, r] = points[Math.floor(q(0, 13))];
      return [x + q(-r, r), y + q(-r, r), 8];
    }, '#e8963a');
};
export const cat = () => {
  const q = rng(9);
  const coat = '#ee9d40';
  const inBody = () => {
    const a = q(0, Math.PI * 2);
    const d = Math.sqrt(q());
    return [58 + Math.cos(a) * d * 31, 46 + Math.sin(a) * d * 17, 90 + Math.cos(a) * 30];
  };
  const inHead = () => {
    const a = q(0, Math.PI * 2);
    const d = Math.sqrt(q());
    return [25 + Math.cos(a) * d * 17, 46 + Math.sin(a) * d * 13.5, (Math.cos(a) * 80)];
  };
  const stripe = (d, w = 3) => blur(`<path d="${d}" stroke="#bf6420" stroke-width="${w}" stroke-linecap="round" fill="none" opacity="0.8"/>`, 0.5);
  const ear = (x, a) => at(x, 36, `<path d="M-6.5 2Q-5 -9 0 -13Q5.5 -8 6.5 2Z" fill="${linear([[0, '#ffc06a'], [1, '#d47c2b']])}"/><path d="M-3 1Q-2.5 -6 0.4 -9Q3.2 -5 3.4 1Z" fill="#f2a79a"/>`, { a });
  return (
    contact(50, 63, 48, 4, 0.4) +
    `<path d="M22 64Q18 34 44 28Q74 21 88 42Q95 62 82 64.500Z" fill="${radial([[0, '#ffd08a'], [0.45, coat], [1, '#b9601f']], [0.4, 0.2, 0.85])}"/>` +
    stripe('M52 28Q56 36 53 43') + stripe('M62 26.500Q67 35 64 44') + stripe('M72 28Q78 37 75 46') + stripe('M81 34Q86 42 83 50', 2.6) +
    fur(q, 420, inBody, coat) +
    // The haunch, folded.
    `<path d="M62 64Q58 48 72 45Q88 45 88 60Q87 65 80 65Z" fill="${radial([[0, '#ffc680'], [0.6, '#e8923a'], [1, '#c0681f', 0.2]], [0.4, 0.2, 0.8])}" opacity="0.8"/>` +
    ear(13, -18) + ear(35, 16) +
    `<ellipse cx="25" cy="47" rx="19" ry="15" fill="${radial([[0, '#ffd391'], [0.55, coat], [1, '#c46d24']], [0.4, 0.24, 0.8])}"/>` +
    stripe('M25 33.500V39', 2.2) + stripe('M20 34.500Q20.5 37 21 39.5', 1.8) + stripe('M30 34.500Q29.5 37 29 39.5', 1.8) + stripe('M42 44Q38 45 36 47', 1.8) + stripe('M8 44Q12 45 14 47', 1.8) +
    fur(q, 230, inHead, coat) +
    `<ellipse cx="21" cy="53" rx="6" ry="4.6" fill="#fff4e2"/><ellipse cx="29" cy="53" rx="6" ry="4.6" fill="#fff4e2"/><ellipse cx="25" cy="57" rx="5" ry="3" fill="#fbe7cc"/>` +
    '<path d="M22.6 49.200Q25 48 27.4 49.200Q26.5 51.8 25 52Q23.5 51.8 22.6 49.200Z" fill="#d9707a"/><path d="M25 52v1.8M25 53.800q-2 2 -4.2 0.800M25 53.800q2 2 4.2 0.8" stroke="#8a4a35" stroke-width="0.8" fill="none" stroke-linecap="round"/>' +
    '<path d="M12.5 46.500Q16 50 20 47M30 47Q34 50 37.5 46.5" stroke="#5a2d1c" stroke-width="1.5" fill="none" stroke-linecap="round"/>' +
    '<path d="M18 53.500L4 51.500M18 55L5 57M32 53.500L46 51.500M32 55L45 57" stroke="#fffaf0" stroke-width="0.5" opacity="0.9"/>' +
    `<path d="M30 65Q29 58.5 36 58.500Q45 59 45 65Z" fill="${linear([[0, '#fff6e6'], [1, '#e9c9a0']], [0, 0, 0, 1])}"/><path d="M35 62v2.500M39 62v2.5" stroke="#c99a70" stroke-width="0.7"/>`
  );
};

/** One wing of a butterfly, hinge at the origin, opening to the right. 0–22 × ±20. */
export const wing = (c, edge) =>
  `<path d="M0 1C6 1 16 5 14 13C12 20 4 17 0 4Z" fill="${radial([[0, lit(c, 0.5)], [0.65, c], [1, edge]], [0.1, 0.1, 1.05])}"/>` +
  `<path d="M0 0C3 -10 13 -19 20 -17C23 -10 14 2 0 2Z" fill="${radial([[0, lit(c, 0.6)], [0.6, c], [1, edge]], [0, 1, 1.25])}"/>` +
  `<path d="M0 0L18 -15.500M0 0.500L19 -10M0 1L15 -3M0 2L11 14M0 2L13.5 9" stroke="${edge}" stroke-width="0.5" opacity="0.7"/>` +
  [[18.6, -13.4], [18.6, -10], [16.8, -6.4], [12.6, 11.6], [10.4, 14.6]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="0.9" fill="#fff8e4"/>`).join('') +
  `<circle cx="11" cy="8.6" r="1.7" fill="${edge}"/><circle cx="11" cy="8.6" r="0.8" fill="${lit(c, 0.7)}"/>`;
export const butterflyBody = () =>
  '<path d="M0 -6Q-1 -12 -4 -14M0 -6Q1 -12 4 -14" stroke="#3a2620" stroke-width="0.5" fill="none"/><circle cx="-4" cy="-14" r="0.7" fill="#3a2620"/><circle cx="4" cy="-14" r="0.7" fill="#3a2620"/>' +
  `<ellipse cy="1" rx="1.5" ry="8" fill="${across([[0, '#8a6248'], [1, '#2c1a18']], [-1.5, 0, 1.5, 0])}"/><circle cy="-6.5" r="1.7" fill="#3a2620"/>`;

/** A house sparrow standing on the wall, facing left: 50 × 44. */
export const sparrow = () => {
  const q = rng(12);
  const feather = (x, y, a, l, w, c) => at(x, y, leaf({ l, w, c, shape: 'oval', veins: 0, gloss: 0 }), { a });
  return (
    contact(24, 42, 12, 1.8, 0.4) +
    '<path d="M21 34L19.5 42M27 34L27.5 42M19.5 42h-3.500M19.5 42h2M27.5 42h-3.500M27.5 42h2" stroke="#a8705a" stroke-width="1" stroke-linecap="round" fill="none"/>' +
    feather(33, 27, 104, 16, 4.6, '#6d4c38') + feather(33, 28, 110, 15, 4, '#8a6248') +
    `<path d="M9 14Q10 6 18 6.500Q25 7.5 27 15Q37 20 36 28Q32 37 23 36.500Q12 35 11.5 24Q12 19 9 14Z" fill="${radial([[0, '#fdf3e2'], [0.5, '#e3d2bb'], [1, '#a78e76']], [0.25, 0.55, 0.8])}"/>` +
    `<path d="M9.5 12Q11 5.6 18 6Q26 7.5 27.5 15.500Q22 15 19 10.500Q14 9 9.5 12Z" fill="${linear([[0, '#a86a48'], [0.5, '#8b5236'], [1, '#6a3d2a']])}"/><path d="M12 9Q15 6.5 19 7.600Q17 9.6 12 9Z" fill="#8f8f92"/>` +
    '<path d="M8.5 15Q11 14.5 12.5 17Q14 22 12.5 24.500Q9.5 22 10 18Z" fill="#3d2f2c"/>' +
    `<path d="M9.6 11.600L3.5 14.200L9.4 15.600Z" fill="${linear([[0, '#6b625e'], [1, '#2f2a2a']], [0, 0, 0, 1])}"/>` +
    '<circle cx="13.4" cy="12.6" r="1.5" fill="#1d1513"/><circle cx="13" cy="12.1" r="0.5" fill="#fff"/>' +
    times(6, (i) => feather(20 + i * 1.6, 18 + i * 1.1, 118 - i * 3, 17 - i, 5, i % 2 ? '#a9704a' : '#6d4630')) +
    '<path d="M22 21.500Q26 22 28 25.5" stroke="#fdf3e2" stroke-width="1.5" fill="none" stroke-linecap="round"/>' +
    times(40, () => `<path d="M${n(q(14, 26))} ${n(q(24, 34))}l${n(q(0.4, 1))} ${n(q(0.8, 1.8))}" stroke="#8f7660" stroke-width="0.35" opacity="0.6"/>`)
  );
};

/** A kite of a bird, far off, wings raised: 30 × 14. Flaps by squashing. */
export const farBird = () =>
  `<path d="M15 9Q11 1 1 2.500Q8 4.5 13 11Q15 13 17 11Q22 4.5 29 2.500Q19 1 15 9Z" fill="${linear([[0, '#5f6f74'], [1, '#26363c']], [0, 0, 0, 1])}"/>`;

/** A paper patang, 60 × 64, spars and all. Its tail and string are separate. */
export const kite = (a, b, c) => {
  const pane = (d, col, x) => `<path d="${d}" fill="${linear([[0, lit(col, 0.4)], [0.6, col], [1, shade(col, 0.18)]], [x, 0, 1 - x, 1])}"/>`;
  return (
    pane('M30 2L3 30Q17 25 30 25Z', a, 0) + pane('M30 2L57 30Q43 25 30 25Z', b, 1) +
    pane('M3 30Q17 25 30 25V58Z', b, 0) + pane('M57 30Q43 25 30 25V58Z', a, 1) +
    `<path d="M30 12L40 27L30 42L20 27Z" fill="${linear([[0, lit(c, 0.4)], [1, c]])}"/><circle cx="30" cy="27" r="4.5" fill="${lit(a, 0.15)}"/>` +
    '<path d="M30 2V58" stroke="#8a5a34" stroke-width="1.1"/><path d="M3 30Q30 14 57 30" stroke="#a87444" stroke-width="1" fill="none"/>' +
    '<path d="M30 2L3 30L30 58L57 30Z" fill="none" stroke="#fff" stroke-width="0.7" opacity="0.7"/>' +
    `<path d="M30 55L22 64Q30 61 38 64Z" fill="${linear([[0, c], [1, shade(c, 0.2)]], [0, 0, 0, 1])}"/>`
  );
};
/** Ribbon tail, 24 × 70, hung from the top middle. */
export const kiteTail = (c, d) =>
  '<path d="M12 0Q20 16 11 32T13 68" stroke="#fff6e4" stroke-width="0.9" fill="none"/>' +
  [[15.6, 12, 20], [14, 25, -30], [10, 38, 25], [13.4, 52, -20], [13, 66, 10]].map(([x, y, a], i) =>
    at(x, y, `<path d="M0 0L-6.5 -3.200Q-5 0 -6.5 3.200Z" fill="${linear([[0, lit(i % 2 ? c : d, 0.4)], [1, i % 2 ? c : d]])}"/><path d="M0 0L6.5 -3.200Q5 0 6.5 3.200Z" fill="${shade(i % 2 ? c : d, 0.12)}"/>`, { a })).join('');

/* ---------------------------------------------------------------- ritus ---- */

/** Kash grass, 110 × 170, rooted at the bottom middle. `part` 0 or 1. */
export const kash = (part) => {
  const q = rng(30 + part);
  const stalks = part
    ? [[-20, -112, -8], [14, -138, 6], [36, -96, 16]]
    : [[-36, -90, -18], [-4, -128, -2], [28, -118, 12]];
  const blades = times(13, (i) => {
    const x = q(-10, 10);
    const tip = [x + (i - 6) * 7.5 + q(-4, 4), -q(48, 96)];
    return stem([x, 0], [x + (tip[0] - x) * 0.25, tip[1] * 0.75], tip, 3, 0.4, mix('#5f9a4a', '#a8b45a', q(0, 0.8)));
  });
  const plume = ([x, y, a]) => {
    let hairs = '';
    for (let i = 0; i < 210; i++) {
      const t = q();
      const side = q() > 0.5 ? 1 : -1;
      const l = (5 + 10 * Math.sin(Math.PI * Math.min(1, t * 0.8 + 0.16))) * q(0.6, 1);
      const c = side < 0 ? mix('#ffffff', '#fff3dc', q()) : mix('#efe6d6', '#cdbfae', q());
      hairs += `<path d="M0 ${n(-t * 48)}q${n(side * l * 0.3)} ${n(-l * 0.7)} ${n(side * l * 0.7)} ${n(-l)}" stroke="${c}" stroke-width="${n(q(0.4, 0.8))}" fill="none" stroke-linecap="round" opacity="0.9"/>`;
    }
    return at(x, y, `<path d="M0 8Q2 -20 0 -50" stroke="#d8cbb0" stroke-width="0.9" fill="none"/>${hairs}`, { a });
  };
  return blades + stalks.map(([x, y]) => stem([x * 0.14, 0], [x * 0.35, y * 0.6], [x, y + 6], 2.1, 1.1, '#8f9c58')).join('') + stalks.map(plume).join('');
};

const claw = (c, q) =>
  // A palash flower: a curved keel, a raised standard, two wings, a dark cup.
  at(0, 0, petal({ l: 17, w: 10, c, ruffle: 0.02 }), { a: q(18, 30) }) +
  at(0, 0, petal({ l: 14, w: 7, c: shade(c, 0.08) }), { a: 62 }) +
  at(0, 0, petal({ l: 13, w: 6.5, c: lit(c, 0.1) }), { a: -14 }) +
  `<path d="M-1 1Q-9 -4 -10 -14Q-3 -12 1.5 -2Z" fill="${linear([[0, lit(c, 0.35)], [1, shade(c, 0.12)]])}"/>` +
  '<ellipse cx="0" cy="1.5" rx="3.6" ry="4" fill="#4a2a2a"/><ellipse cx="-1" cy="0.5" rx="1.6" ry="1.9" fill="#7c4b41"/>';

/** A branch reaching in from the top right, 210 × 130. */
export const branch = (kind) => {
  const q = rng(17);
  const wood = '#8d6f58';
  const limbs =
    stem([212, 4], [140, 4], [84, 34], 8, 4.6, wood) + stem([86, 33], [54, 48], [16, 42], 4.8, 1.8, wood) +
    stem([146, 11], [128, 40], [98, 72], 4.4, 1.6, wood) + stem([178, 5], [176, 40], [158, 66], 4, 1.4, wood) + stem([110, 20], [90, 10], [60, 14], 3.2, 1.2, wood);
  if (kind === 'palash') {
    const spots = [[18, 41], [30, 45], [44, 46], [58, 44], [62, 14], [74, 14], [72, 39], [88, 31], [98, 71], [104, 62], [112, 52], [120, 42], [124, 16], [136, 26], [158, 65], [163, 53], [170, 38], [152, 8], [176, 20], [190, 8]];
    return limbs + spots.map(([x, y], i) =>
      times(3, () => at(x + q(-4, 4), y + q(-4, 4), claw(mix('#ff6a1f', i % 3 ? '#f2421d' : '#ff9a3c', q(0, 0.8)), q), { a: q(-150, 40), s: q(0.62, 0.95) })) +
      at(x + q(-6, 6), y + q(2, 6), '<ellipse rx="2.2" ry="3.6" fill="#5a3432"/>', { a: q(-60, 60) })).join('');
  }
  const tuft = (x, y, a, count) => times(count, (i) =>
    at(x, y, leaf({ l: q(28, 40), w: q(8.5, 11), c: mix('#2f7a45', i === 0 ? '#a8b850' : '#5fa04a', q(0, 0.6)), shape: 'spear', curl: q(-0.12, 0.12), veins: 8 }), { a: a + (i - (count - 1) / 2) * (150 / count) + q(-8, 8) }));
  const mango = (x, y, s) => {
    const d = 'M-1 0C11 -3 16 9 13.5 21C11 33 -1 36 -8 29C-16 20 -13 3 -1 0Z';
    return (
      `<path d="M${x} ${y - 20}Q${x + 2} ${y - 10} ${x} ${y}" stroke="#7a9048" stroke-width="1.6" fill="none"/>` +
      at(x, y, `<path d="${d}" fill="${radial([[0, '#ffe88c'], [0.4, '#fbb834'], [0.75, '#ec8a2c'], [1, '#a9742c']], [0.34, 0.3, 0.82])}"/><path d="${d}" fill="${linear([[0, '#e2432f', 0], [0.55, '#e2432f', 0], [1, '#d63a2c', 0.6]], [0, 0.8, 1, 0.2])}"/><path d="${d}" fill="${linear([[0, '#7fa040', 0.6], [0.28, '#7fa040', 0]], [0, 0, 0, 1])}"/>` +
        times(24, () => `<circle cx="${n(q(-9, 10))}" cy="${n(q(5, 29))}" r="0.4" fill="#fff0b0" opacity="0.7"/>`) + '<path d="M-7 9Q-10 16 -7 23" stroke="#fffbe0" stroke-width="2.4" stroke-linecap="round" fill="none" opacity="0.55"/>', { s })
    );
  };
  return (
    limbs + tuft(60, 14, -90, 5) + tuft(124, 14, 170, 4) + tuft(16, 42, -100, 7) + tuft(158, 66, 190, 6) +
    mango(52, 64, 0.86) + mango(66, 58, 0.7) + mango(112, 78, 0.92) + mango(172, 66, 0.8) +
    tuft(98, 71, -150, 6) + tuft(72, 40, 160, 6) + tuft(176, 22, 160, 6) + tuft(140, 10, -165, 5) + tuft(194, 6, 180, 5)
  );
};

/** Small things that fall, each within ±12. */
export const FALLERS = {
  palash: () => at(0, 8, petal({ l: 17, w: 11, c: '#fb6a26', ruffle: 0.03 }), { a: 12 }),
  pink: () => at(0, 8, petal({ l: 16, w: 12, c: '#f78fb4', notch: 0.1 }), { a: -10 }),
  shiuli: () => times(6, (i) => at(0, 0, petal({ l: 10.5, w: 7, c: '#fdfbf4', base: '#f6b26c', rim: '#ffffff', notch: 0.16, streaks: 2 }), { a: i * 60 })) + `<circle r="2.6" fill="${radial([[0, '#ffb45c'], [1, '#e8641c']])}"/>`,
  amber: () => at(0, 11, leaf({ l: 21, w: 13, c: '#e59a2f', curl: 0.14, veins: 6 })),
  rust: () => at(0, 11, leaf({ l: 21, w: 11, c: '#c65a2c', curl: -0.16, veins: 6 })),
  olive: () => at(0, 11, leaf({ l: 20, w: 12, c: '#b0a044', curl: 0.1, veins: 6 })),
};

/** Mist, 520 × 60. */
export const mist = () => {
  const q = rng(3);
  return blur(times(22, () => `<ellipse cx="${n(q(40, 480))}" cy="${n(q(24, 42))}" rx="${n(q(30, 80))}" ry="${n(q(4, 10))}" fill="#fffaf2" opacity="${n(q(0.2, 0.45))}"/>`), 5);
};
