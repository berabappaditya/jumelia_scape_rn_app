/**
 * Sprites for the picture lessons.
 *
 * A lesson scene is put together in the app from separate painted pieces, so that
 * each can move. `sprite` paints one piece, trims the empty edge off it, and
 * records where the piece's own origin sits, so the app can place it by the point
 * that matters: the stem at the soil line, the tip of a finger, the pivot of the
 * secateurs.
 */
import { mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Resvg } from '@resvg/resvg-js';
import sharp from 'sharp';
import { ASSETS, n, svg } from '../kit.mjs';

const DIR = join(ASSETS, 'lessons');
const queue = [];

/** `scale` is pixels per scene unit. A scene is 320 units wide and fills a phone, so 3 is sharp. */
export const sprite = (name, box, scale, draw, { quality = 80, trim = true } = {}) =>
  queue.push({ name, box, scale, draw, quality, trim });

/** The drawn area of an RGBA image, in pixels. */
const bounds = (data, w, h) => {
  let [x0, y0, x1, y1] = [w, h, -1, -1];
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (data[(y * w + x) * 4 + 3] < 4) continue;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
  }
  return [x0, y0, x1 - x0 + 1, y1 - y0 + 1];
};

/** Paints everything queued, or only the names that start with `only`. */
export const paint = async (only) => {
  mkdirSync(DIR, { recursive: true });
  const made = [];
  let bytes = 0;
  for (const { name, box, scale, draw, quality, trim } of queue) {
    if (only && !name.startsWith(only)) continue;
    const img = new Resvg(svg(draw(), box), { fitTo: { mode: 'width', value: Math.round(box[2] * scale) } }).render();
    const [w, h] = [img.width, img.height];
    const px = trim ? bounds(img.pixels, w, h) : [0, 0, w, h];
    const file = join(DIR, `${name}.webp`);
    // `asPng` undoes resvg's premultiplied alpha; its raw pixels would fringe dark.
    await sharp(img.asPng())
      .extract({ left: px[0], top: px[1], width: px[2], height: px[3] })
      .webp({ quality, alphaQuality: 85, effort: 6 })
      .toFile(file);
    bytes += statSync(file).size;
    made.push([name, [box[0] + px[0] / scale, box[1] + px[1] / scale, px[2] / scale, px[3] / scale].map(n)]);
  }
  console.log(`${made.length} sprites, ${Math.round(bytes / 1024)} KB`);
  if (only) return;

  const keep = new Set(made.map(([name]) => `${name}.webp`));
  for (const f of readdirSync(DIR)) if (!keep.has(f)) rmSync(join(DIR, f));
  writeFileSync(
    join(ASSETS, '..', 'src', 'illustrations', 'sprites.ts'),
    `/* Written by tools/art/lessons/build.mjs. Change the drawing there, not this file. */\n\n` +
      `/** Each painted piece and the box it fills, in scene units, measured from the piece's own origin. */\n` +
      `export const SPRITES = {\n` +
      made.map(([name, box]) => `  '${name}': { src: require('../../assets/lessons/${name}.webp') as number, box: [${box.join(', ')}] },`).join('\n') +
      `\n} as const;\n\nexport type SpriteName = keyof typeof SPRITES;\n`
  );
};
