/** Flowers, each centred on the origin and about `r` across to its edge. */
import { at, blur, dropShadow, linear, lit, mix, n, petal, radial, ring, rng, shade, times } from './kit.mjs';

export const COLOUR = {
  rose: '#e0455f',
  roseDeep: '#a81c3e',
  adenium: '#f0568c',
  adeniumDeep: '#c01d5c',
  magenta: '#dc3591',
  magentaDeep: '#a3166a',
  gerbera: '#f4682f',
  gerberaDeep: '#cf3d15',
};

/**
 * A high-centred garden rose: broad outer petals that reflex, then ranks closing
 * into the spiral bud at the heart.
 */
export const rose = (r, seed = 1, c = COLOUR.rose) => {
  const q = rng(seed);
  const deep = COLOUR.roseDeep;
  const rank = (count, l, w, t, turn, out = 0) =>
    ring(count, q, { l: l * r, w: w * r, c: mix(c, deep, t), base: mix(deep, '#4c0a22', 0.35 + t * 0.4), rim: lit(c, 0.55 - t * 0.35), ruffle: 0.035, streaks: 3, waist: 0.6 },
      { turn, out: out * r, wobble: 6 });
  // The heart is a few crescent petal edges wound round each other.
  const swirl = [[0.34, 0, 0], [0.27, 130, 0.25], [0.2, 250, 0.45], [0.13, 20, 0.6]]
    .map(([s, a, t]) => at(0, 0,
      `<path d="M${n(-s * r)} ${n(s * r * 0.35)}C${n(-s * r * 1.25)} ${n(-s * r * 0.9)} ${n(s * r * 0.5)} ${n(-s * r * 1.5)} ${n(s * r * 1.05)} ${n(-s * r * 0.2)}C${n(s * r * 0.9)} ${n(s * r * 0.8)} ${n(-s * r * 0.5)} ${n(s * r * 0.95)} ${n(-s * r)} ${n(s * r * 0.35)}Z" fill="${linear([[0, lit(c, 0.5 - t * 0.4)], [0.35, mix(c, deep, t * 0.6)], [1, mix(deep, '#4c0a22', 0.3 + t * 0.5)]], [0.1, 0, 0.8, 1])}"/>`,
      { a: a + q(-10, 10) }))
    .join('');
  return (
    dropShadow(rank(6, 1, 0.98, 0.12, q(0, 60)), { dy: r * 0.06, amount: r * 0.07, opacity: 0.3 }) +
    dropShadow(rank(5, 0.8, 0.86, 0.04, q(0, 72)), { dy: r * 0.04, amount: r * 0.05, opacity: 0.35, colour: '#5a0a26' }) +
    dropShadow(rank(5, 0.6, 0.7, 0.2, q(0, 72)), { dy: r * 0.03, amount: r * 0.04, opacity: 0.4, colour: '#5a0a26' }) +
    dropShadow(swirl, { dy: r * 0.02, amount: r * 0.03, opacity: 0.45, colour: '#5a0a26' })
  );
};

/** A rosebud, stalk at the origin, pointing up. */
export const roseBud = (r, c = COLOUR.rose) =>
  at(0, -r * 0.5, petal({ l: r * 1.5, w: r * 1.05, c: mix(c, COLOUR.roseDeep, 0.4), waist: 0.7 }), { a: 8 }) +
  at(0, -r * 0.5, petal({ l: r * 1.45, w: r * 0.85, c, waist: 0.8 }), { a: -9 }) +
  [-34, 0, 34].map((a) => at(0, 0, `<path d="M${n(-r * 0.3)} ${n(-r * 0.2)}Q${n(-r * 0.34)} ${n(-r * 0.9)} 0 ${n(-r * 1.35)}Q${n(r * 0.34)} ${n(-r * 0.9)} ${n(r * 0.3)} ${n(-r * 0.2)}Q0 ${n(r * 0.25)} ${n(-r * 0.3)} ${n(-r * 0.2)}Z" fill="${linear([[0, '#a9cf74'], [1, '#3f7a3c']], [0.2, 0, 0.8, 1])}"/>`, { a })).join('');

/** A single gerbera: three ranks of ray florets round a dark, beaded disc. */
export const gerbera = (r, seed = 1, c = COLOUR.gerbera) => {
  const q = rng(seed);
  const deep = COLOUR.gerberaDeep;
  const rays = (count, l, w, tone, turn) =>
    ring(count, q, { l: l * r, w: w * r, c: tone, base: mix(deep, '#6e1606', 0.35), rim: lit(tone, 0.5), notch: 0.04, streaks: 2, waist: 0.45 }, { turn, wobble: 2.5 });
  const beads = (count, radius, size, tone) =>
    times(count, (i) => {
      const a = (i / count) * Math.PI * 2 + radius;
      return `<circle cx="${n(Math.cos(a) * radius * r)}" cy="${n(Math.sin(a) * radius * r)}" r="${n(size * r)}" fill="${i % 3 ? tone : lit(tone, 0.35)}"/>`;
    });
  return (
    dropShadow(rays(24, 1, 0.19, mix(c, deep, 0.6), 7), { dy: r * 0.05, amount: r * 0.06, opacity: 0.28 }) +
    dropShadow(rays(24, 0.93, 0.2, c, 0), { dy: r * 0.03, amount: r * 0.03, opacity: 0.3, colour: '#5e1405' }) +
    dropShadow(rays(18, 0.52, 0.13, lit(c, 0.16), 4), { dy: r * 0.02, amount: r * 0.03, opacity: 0.4, colour: '#5e1405' }) +
    `<circle r="${n(r * 0.29)}" fill="${radial([[0, '#6d4a1d'], [0.7, '#3d2413'], [1, '#24130c']], [0.4, 0.35, 0.65])}"/>` +
    beads(26, 0.265, 0.026, '#f2b233') + beads(20, 0.205, 0.022, '#b8792a') + beads(12, 0.135, 0.02, '#8a5a24') + beads(6, 0.06, 0.02, '#c98f38')
  );
};

/** Adenium obesum: five broad lobes, deep at the rim, fading to a pale throat. */
export const adenium = (r, seed = 1, c = COLOUR.adenium) => {
  const q = rng(seed);
  return (
    dropShadow(ring(5, q, { l: r, w: r * 0.98, c, base: '#ffe9ee', rim: COLOUR.adeniumDeep, ruffle: 0.05, streaks: 3, waist: 0.4 }, { turn: q(0, 72), wobble: 4 }),
      { dy: r * 0.05, amount: r * 0.06, opacity: 0.3 }) +
    `<circle r="${n(r * 0.36)}" fill="${radial([[0, '#ffd24d'], [0.35, '#fff0c4'], [1, '#fff0f3', 0]])}"/>` +
    times(5, (i) => at(0, 0, `<path d="M0 ${n(-r * 0.06)}Q${n(r * 0.05)} ${n(-r * 0.24)} 0 ${n(-r * 0.42)}" stroke="#c01d5c" stroke-width="${n(r * 0.03)}" fill="none" stroke-linecap="round" opacity="0.7"/>`, { a: i * 72 + 36 })) +
    `<circle r="${n(r * 0.09)}" fill="${radial([[0, '#c98a1a'], [1, '#8a4a12']])}"/>`
  );
};

/** Arabian jasmine: a double bloom, waxy white with green in its shadows. */
export const jasmine = (r, seed = 1) => {
  const q = rng(seed);
  const rank = (count, l, w, turn, c, shadow) =>
    dropShadow(ring(count, q, { l: l * r, w: w * r, c, base: '#c9d9a8', rim: '#ffffff', streaks: 1, waist: 0.4 }, { turn, wobble: 5 }),
      { dy: r * 0.04, amount: r * 0.05, opacity: shadow, colour: '#1e4a34' });
  return (
    rank(8, 1, 0.52, 0, '#f3f3e6', 0.4) + rank(7, 0.76, 0.44, 24, '#fbfaf0', 0.32) + rank(5, 0.48, 0.34, 10, '#ffffff', 0.3) +
    `<circle r="${n(r * 0.13)}" fill="${radial([[0, '#fff3b0'], [1, '#d7c566']])}"/>`
  );
};

/** A jasmine bud on its green stalk, as it is picked. */
export const jasmineBud = (r) =>
  `<path d="M0 0Q${n(-r * 0.62)} ${n(-r * 0.8)} 0 ${n(-r * 1.9)}Q${n(r * 0.62)} ${n(-r * 0.8)} 0 0Z" fill="${linear([[0, '#ffffff'], [0.6, '#eef0da'], [1, '#b9cf94']], [0.1, 0, 0.8, 1])}"/>` +
  `<path d="M0 ${n(-r * 0.3)}Q${n(r * 0.22)} ${n(-r)} 0 ${n(-r * 1.75)}" stroke="#c3d0a4" stroke-width="${n(r * 0.07)}" fill="none"/>` +
  `<path d="M${n(-r * 0.3)} ${n(-r * 0.5)}L${n(-r * 0.16)} ${n(-r * 0.12)}L0 ${n(-r * 0.6)}L${n(r * 0.16)} ${n(-r * 0.12)}L${n(r * 0.3)} ${n(-r * 0.5)}Q${n(r * 0.24)} ${n(r * 0.14)} 0 ${n(r * 0.12)}Q${n(-r * 0.24)} ${n(r * 0.14)} ${n(-r * 0.3)} ${n(-r * 0.5)}Z" fill="#5c9a48"/>`;

/**
 * Bougainvillea: three papery bracts, veined like leaves, each carrying one small
 * cream flower. The colour is bract, never petal.
 */
export const bracts = (r, seed = 1, c = COLOUR.magenta) => {
  const q = rng(seed);
  const tone = mix(c, q() > 0.5 ? '#f268b4' : COLOUR.magentaDeep, q(0, 0.4));
  const one = (i) => {
    const l = r * q(0.95, 1.08);
    const w = r * q(0.82, 0.95);
    const k = mix(tone, COLOUR.magentaDeep, i === 1 ? 0.35 : i * 0.08);
    const d = `M0 0C${n(-w * 0.62)} ${n(-l * 0.16)} ${n(-w * 0.56)} ${n(-l * 0.7)} 0 ${n(-l)}C${n(w * 0.56)} ${n(-l * 0.7)} ${n(w * 0.62)} ${n(-l * 0.16)} 0 0Z`;
    return (
      `<path d="${d}" fill="${linear([[0, lit(k, 0.42)], [0.4, k], [1, shade(k, 0.28)]], [0.15, 0, 0.85, 1])}"/>` +
      `<path d="M0 0V${n(-l * 0.9)}${times(4, (j) => {
        const y = -l * (0.16 + j * 0.17);
        const x = w * 0.34 * Math.sin(Math.PI * (0.32 + j * 0.17));
        return `M0 ${n(y)}Q${n(-x * 0.6)} ${n(y - l * 0.04)} ${n(-x)} ${n(y - l * 0.13)}M0 ${n(y)}Q${n(x * 0.6)} ${n(y - l * 0.04)} ${n(x)} ${n(y - l * 0.13)}`;
      })}" stroke="${shade(k, 0.38)}" stroke-width="${n(r * 0.026)}" fill="none" opacity="0.55" stroke-linecap="round"/>`
    );
  };
  const flower = (a) =>
    at(0, 0,
      `<path d="M0 0L0 ${n(-r * 0.3)}" stroke="#d98bb0" stroke-width="${n(r * 0.09)}" stroke-linecap="round"/>` +
      times(5, (i) => at(0, -r * 0.33, `<ellipse cy="${n(-r * 0.06)}" rx="${n(r * 0.045)}" ry="${n(r * 0.07)}" fill="#fffbe6"/>`, { a: i * 72 })) +
      `<circle cy="${n(-r * 0.33)}" r="${n(r * 0.035)}" fill="#e6c34e"/>`, { a });
  return (
    dropShadow([0, 1, 2].map((i) => at(0, 0, one(i), { a: i * 120 + q(-9, 9) })).join(''), { dy: r * 0.06, amount: r * 0.07, opacity: 0.32, colour: '#43062f' }) +
    [0, 120, 240].map((a) => flower(a + q(-14, 14))).join('')
  );
};

/** The soft light a flower throws on what is around it. */
export const glow = (r, c) => blur(`<circle r="${n(r)}" fill="${c}" opacity="0.25"/>`, r * 0.3);
