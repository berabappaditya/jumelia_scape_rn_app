/**
 * The drawing kit: every painted picture in the app is built from these.
 *
 * One look, everywhere: botanical gouache, no outlines, light from the top left.
 * Each form carries three tones (a lit edge, its body, a cool shade), petals and
 * leaves are drawn one by one, and nothing is a single flat fill.
 *
 * Functions return SVG strings. `render` turns a string into a WebP layer; the
 * app stacks the layers and moves them. Randomness is seeded, so running the
 * scripts again gives the same pictures.
 */
import { mkdirSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Resvg } from '@resvg/resvg-js';
import sharp from 'sharp';

export const ASSETS = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'assets');

/* ---------------------------------------------------------------- basics ---- */

/** A seeded random source: `r()` is 0–1, `r(a, b)` is a–b. */
export const rng = (seed) => {
  let a = seed * 2654435761;
  return (lo = 0, hi = 1) => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return lo + (((t ^ (t >>> 14)) >>> 0) / 4294967296) * (hi - lo);
  };
};

export const n = (v) => +v.toFixed(2);
export const times = (count, fn) => Array.from({ length: count }, (_, i) => fn(i)).join('');

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
/** `t` of the way from one colour to another. */
export const mix = (a, b, t) => {
  const [x, y] = [rgb(a), rgb(b)];
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('');
};
export const lit = (c, t = 0.3) => mix(c, '#fff3cf', t);
export const shade = (c, t = 0.3) => mix(c, '#1f2350', t);

export const at = (x, y, body, { a = 0, s = 1, sx = 1 } = {}) =>
  `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(a)}) scale(${n(s * sx)} ${n(s)})">${body}</g>`;

/* ----------------------------------------------------------- definitions ---- */

/** Gradients are named by what is in them, so each is written out only once. */
let defs = new Map();
const define = (key, build) => {
  if (!defs.has(key)) defs.set(key, [`d${defs.size}`, build]);
  return `url(#${defs.get(key)[0]})`;
};
const stops = (list) =>
  list.map(([o, c, alpha = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${alpha}"/>`).join('');

/** Linear, in the shape's own box: `x1 y1 x2 y2` from 0 to 1. */
export const linear = (list, [x1, y1, x2, y2] = [0, 0, 1, 1]) =>
  define(`l${JSON.stringify([list, x1, y1, x2, y2])}`, (id) =>
    `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops(list)}</linearGradient>`);
/** Linear, in the drawing's units. */
export const across = (list, [x1, y1, x2, y2]) =>
  define(`a${JSON.stringify([list, x1, y1, x2, y2])}`, (id) =>
    `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops(list)}</linearGradient>`);
export const radial = (list, [cx, cy, r] = [0.5, 0.5, 0.5]) =>
  define(`r${JSON.stringify([list, cx, cy, r])}`, (id) =>
    `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops(list)}</radialGradient>`);
export const clip = (d) => define(`c${d}`, (id) => `<clipPath id="${id}"><path d="${d}"/></clipPath>`);

export const blur = (body, amount) => {
  const ref = define(`b${amount}`, (id) =>
    `<filter id="${id}" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="${amount}"/></filter>`);
  return `<g filter="${ref}">${body}</g>`;
};
/** Lifts a form off whatever is behind it. */
export const dropShadow = (body, { dy = 1.6, amount = 1.6, opacity = 0.28, colour = '#1c2a3a' } = {}) => {
  const ref = define(`s${dy},${amount},${opacity},${colour}`, (id) =>
    `<filter id="${id}" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="${n(dy * 0.5)}" dy="${dy}" stdDeviation="${amount}" flood-color="${colour}" flood-opacity="${opacity}"/></filter>`);
  return `<g filter="${ref}">${body}</g>`;
};
/** A mottled, hand-painted surface over a shape. */
export const grain = (d, { scale = 0.5, opacity = 0.2, colour = '#3a1c10', seed = 1, stretch = 1 } = {}) => {
  const [r, g, b] = rgb(colour).map((v) => n(v / 255));
  const ref = define(`g${scale},${opacity},${colour},${seed},${stretch}`, (id) =>
    `<filter id="${id}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="${scale} ${n(scale * stretch)}" numOctaves="3" seed="${seed}"/><feColorMatrix values="0 0 0 0 ${r} 0 0 0 0 ${g} 0 0 0 0 ${b} 0 0 0 ${n(opacity * 9)} ${n(-opacity * 4.2)}"/><feComposite in2="SourceGraphic" operator="in"/></filter>`);
  return `<path d="${d}" fill="#000" filter="${ref}"/>`;
};

export const contact = (cx, cy, rx, ry, opacity = 0.35) =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${radial([[0, '#24142e', opacity], [0.6, '#24142e', opacity * 0.5], [1, '#24142e', 0]])}"/>`;

/* --------------------------------------------------------------- foliage ---- */

const LEAF_SHAPES = {
  // Half-width at points along the leaf, base to tip.
  oval: { c1: [0.62, 0.18], c2: [0.56, 0.72] },
  spear: { c1: [0.6, 0.12], c2: [0.3, 0.7] },
  spoon: { c1: [0.2, 0.3], c2: [0.86, 0.86] },
  heart: { c1: [0.92, 0.06], c2: [0.42, 0.62] },
};

/**
 * One leaf, base at the origin, pointing up. Its left half faces the light. `curl`
 * bends it sideways, `teeth` cuts a serrated edge, as on a rose leaflet.
 */
export const leaf = ({ l, w, c = '#3f8f4a', shape = 'oval', curl = 0, veins = 5, teeth = 0, gloss = 0.35 }) => {
  // On a small leaf full-strength veins blend into grey, so they fade with size.
  const fine = Math.min(1, w / 22);
  const { c1, c2 } = LEAF_SHAPES[shape];
  const bend = curl * l;
  const side = (s) => {
    const p0 = [0, 0];
    const p1 = [s * w * c1[0] + bend * 0.1, -l * c1[1]];
    const p2 = [s * w * c2[0] + bend * 0.55, -l * c2[1]];
    const p3 = [bend, -l];
    if (!teeth) return `C${n(p1[0])} ${n(p1[1])} ${n(p2[0])} ${n(p2[1])} ${n(p3[0])} ${n(p3[1])}`;
    const curve = (t) => [0, 1].map((k) =>
      (1 - t) ** 3 * p0[k] + 3 * (1 - t) ** 2 * t * p1[k] + 3 * (1 - t) * t * t * p2[k] + t ** 3 * p3[k]);
    return times(teeth, (i) => {
      const a = curve((i + 0.75) / teeth);
      const b = curve((i + 1) / teeth);
      const bite = Math.sin(Math.PI * ((i + 0.75) / teeth)) ** 0.7;
      const out = [a[0] + s * w * 0.06 * bite, a[1] - l * 0.03 * bite];
      return `L${n(out[0])} ${n(out[1])}L${n(b[0])} ${n(b[1])}`;
    });
  };
  const mid = `C${n(bend * 0.05)} ${n(-l * 0.3)} ${n(bend * 0.35)} ${n(-l * 0.7)} ${n(bend * 0.97)} ${n(-l * 0.97)}`;
  const half = (s) => `M0 0${side(s)}L${n(bend)} ${n(-l)}` + `C${n(bend * 0.35)} ${n(-l * 0.7)} ${n(bend * 0.05)} ${n(-l * 0.3)} 0 0Z`;
  const outline = `M0 0${side(-1)}` + (teeth ? `L0 0Z M0 0${side(1)}L0 0Z` : `M0 0${side(1)}`);
  const veinPath = times(veins, (i) => {
    const t = 0.16 + (0.62 * i) / Math.max(veins - 1, 1);
    const x = bend * t * t;
    const reach = w * 0.4 * Math.sin(Math.PI * (0.22 + t * 0.72));
    return `M${n(x)} ${n(-l * t)}q${n(-reach * 0.5)} ${n(-l * 0.05)} ${n(-reach)} ${n(-l * 0.13)}M${n(x)} ${n(-l * t)}q${n(reach * 0.5)} ${n(-l * 0.05)} ${n(reach)} ${n(-l * 0.13)}`;
  });
  return (
    `<path d="${half(-1)}" fill="${linear([[0, lit(c, 0.42)], [0.55, lit(c, 0.12)], [1, c]], [0.1, 0, 0.9, 1])}"/>` +
    `<path d="${half(1)}" fill="${linear([[0, c], [0.6, shade(c, 0.2)], [1, shade(c, 0.36)]], [0.2, 0, 0.8, 1])}"/>` +
    `<path d="${veinPath}" stroke="${lit(c, 0.55)}" stroke-width="${n(Math.max(w * 0.022, 0.25))}" fill="none" opacity="${n(0.2 + fine * 0.42)}" stroke-linecap="round" clip-path="${clip(outline)}"/>` +
    `<path d="M0 0${mid}" stroke="${lit(c, 0.62)}" stroke-width="${n(Math.max(w * 0.045, 0.45))}" fill="none" stroke-linecap="round" opacity="${n(0.4 + fine * 0.45)}"/>` +
    (gloss
      ? `<path d="M${n(-w * 0.2)} ${n(-l * 0.32)}Q${n(-w * 0.32 + bend * 0.3)} ${n(-l * 0.55)} ${n(-w * 0.12 + bend * 0.6)} ${n(-l * 0.78)}" stroke="#fffbe0" stroke-width="${n(w * 0.09)}" fill="none" stroke-linecap="round" opacity="${gloss}"/>`
      : '')
  );
};

/** A stem or branch: a tapering ribbon along a quadratic, lit on its left. */
export const stem = ([x0, y0], [qx, qy], [x1, y1], w0, w1, c = '#5d8a45') => {
  const steps = 14;
  const left = [];
  const right = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * qx + t * t * x1;
    const y = (1 - t) ** 2 * y0 + 2 * (1 - t) * t * qy + t * t * y1;
    const dx = 2 * (1 - t) * (qx - x0) + 2 * t * (x1 - qx);
    const dy = 2 * (1 - t) * (qy - y0) + 2 * t * (y1 - qy);
    const len = Math.hypot(dx, dy) || 1;
    const w = (w0 + (w1 - w0) * t) / 2;
    left.push([x + (dy / len) * w, y - (dx / len) * w]);
    right.push([x - (dy / len) * w, y + (dx / len) * w]);
  }
  const line = (pts) => pts.map(([x, y]) => `${n(x)} ${n(y)}`).join('L');
  const centre = left.map(([x, y], i) => [(x * 3 + right[i][0]) / 4, (y * 3 + right[i][1]) / 4]);
  return (
    `<path d="M${line(left)}L${line([...right].reverse())}Z" fill="${shade(c, 0.12)}"/>` +
    `<path d="M${line(centre)}" stroke="${lit(c, 0.4)}" stroke-width="${n(Math.min(w0, w1) * 0.36 + 0.2)}" fill="none" stroke-linecap="round" opacity="0.8"/>`
  );
};

/* ---------------------------------------------------------------- petals ---- */

/**
 * One petal, base at the origin, pointing up. `notch` dents the tip, `ruffle`
 * waves it. The base is deeper and the rim is lit, which is what gives a flower
 * its depth once petals overlap.
 */
export const petal = ({ l, w, c, base = shade(c, 0.35), rim = lit(c, 0.45), notch = 0, ruffle = 0, streaks = 3, waist = 0.18 }) => {
  const tip = -l * (1 - notch);
  const d =
    `M${n(-w * waist * 0.5)} 0C${n(-w * 0.32)} ${n(-l * 0.2)} ${n(-w * 0.66)} ${n(-l * 0.62)} ${n(-w * 0.36)} ${n(-l * 0.9)}` +
    `C${n(-w * 0.24)} ${n(-l * (1.03 + ruffle))} ${n(-w * 0.08)} ${n(-l * (1.0 - ruffle))} 0 ${n(tip)}` +
    `C${n(w * 0.08)} ${n(-l * (1.02 + ruffle))} ${n(w * 0.26)} ${n(-l * (1.01 - ruffle))} ${n(w * 0.38)} ${n(-l * 0.88)}` +
    `C${n(w * 0.66)} ${n(-l * 0.6)} ${n(w * 0.3)} ${n(-l * 0.2)} ${n(w * waist * 0.5)} 0Z`;
  return (
    `<path d="${d}" fill="${linear([[0, rim], [0.18, lit(c, 0.12)], [0.6, c], [1, base]], [0.35, 0, 0.6, 1])}"/>` +
    `<path d="${times(streaks, (i) => {
      const f = streaks === 1 ? 0 : (i / (streaks - 1) - 0.5) * 2;
      return `M${n(f * w * 0.05)} ${n(-l * 0.08)}Q${n(f * w * 0.26)} ${n(-l * 0.4)} ${n(f * w * 0.24)} ${n(-l * (0.74 - Math.abs(f) * 0.08))}`;
    })}" stroke="${base}" stroke-width="${n(w * 0.028)}" fill="none" stroke-linecap="round" opacity="0.4"/>`
  );
};

/** `count` petals around a point, with small seeded differences between them. */
export const ring = (count, r, spec, { turn = 0, out = 0, wobble = 5 } = {}) =>
  times(count, (i) => {
    const size = r(0.92, 1.06);
    return at(0, 0, `<g transform="translate(0 ${n(-out)})">${petal({ ...spec, l: spec.l * size, w: spec.w * r(0.93, 1.06) })}</g>`,
      { a: turn + (360 * i) / count + r(-wobble, wobble) });
  });

/* ---------------------------------------------------------------- output ---- */

/** Wraps a drawing as a complete SVG document and clears the shared definitions. */
export const svg = (body, [x, y, w, h]) => {
  const inner = [...defs.values()].map(([id, build]) => build(id)).join('');
  defs = new Map();
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}" width="${w}" height="${h}"><defs>${inner}</defs>${body}</svg>`;
};

/**
 * Writes one layer. `box` is the drawing's own coordinates; `width` is the size of
 * the file in pixels, normally three times the largest size it is shown at. `crop`
 * keeps part of the box, still in the drawing's coordinates; `width` is then the
 * width of that part. resvg fails on a blur that is mostly off its canvas, so a
 * detail of a big picture has to be drawn whole and cropped.
 */
export const render = async (file, body, box, width, { quality = 84, crop } = {}) => {
  const out = join(ASSETS, file);
  mkdirSync(dirname(out), { recursive: true });
  const k = width / (crop ?? box)[2];
  const png = new Resvg(svg(body, box), { fitTo: { mode: 'width', value: Math.round(box[2] * k) } }).render().asPng();
  let image = sharp(png);
  if (crop) {
    const [left, top, w, h] = [crop[0] - box[0], crop[1] - box[1], crop[2], crop[3]].map((v) => Math.round(v * k));
    image = image.extract({ left, top, width: w, height: h });
  }
  await image.webp({ quality, alphaQuality: 90, effort: 6 }).toFile(out);
  console.log(`  ${file}  ${Math.round(statSync(out).size / 1024)} KB`);
};
