/**
 * Hands. Each finger is a rounded tube lit from the top left, so a hand reads as
 * a solid thing doing something and not as a cursor.
 *
 * Origins: `hand-point` at the fingertip, `hand-pinch` where finger and thumb
 * meet, `hand-grip` where the fingers close on the side of a pot.
 */
import { across, dropShadow, linear, lit, n, shade, times } from '../kit.mjs';
import { sprite } from './sprite.mjs';

const SKIN = '#b87950';

/** A rounded limb along a path: shade, body, then light, each narrower and nearer the sun. */
const tube = (d, w, c = SKIN) => {
  const line = (colour, width, dx, dy, o = 1) =>
    `<path d="${d}" transform="translate(${n(dx)} ${n(dy)})" stroke="${colour}" stroke-width="${n(width)}" stroke-linecap="round" stroke-linejoin="round" fill="none" opacity="${o}"/>`;
  return line(shade(c, 0.32), w, 0, 0) + line(shade(c, 0.12), w * 0.86, -w * 0.05, -w * 0.05) + line(c, w * 0.68, -w * 0.1, -w * 0.09) +
    line(lit(c, 0.2), w * 0.44, -w * 0.15, -w * 0.13, 0.9) + line(lit(c, 0.42), w * 0.18, -w * 0.2, -w * 0.18, 0.75);
};
const nail = (x, y, a, w, h) =>
  `<g transform="translate(${x} ${y}) rotate(${a})"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="${w * 0.45}" fill="${linear([[0, '#f6d3bd'], [1, '#dda588']])}"/><path d="M${n(-w * 0.3)} ${n(h * 0.34)}Q0 ${n(h * 0.52)} ${n(w * 0.3)} ${n(h * 0.34)}" stroke="#fff3e6" stroke-width="1" fill="none"/></g>`;
const crease = (d) => `<path d="${d}" stroke="${shade(SKIN, 0.45)}" stroke-width="0.9" fill="none" stroke-linecap="round" opacity="0.55"/>`;
/** A cotton sleeve with a turned cuff and a block-printed border. */
const cuff = (x, y, w, h, vertical) => {
  const dots = times(5, (i) => (vertical
    ? `<circle cx="${n(x + (w * (i + 0.5)) / 5)}" cy="${n(y + h - 6)}" r="1.5" fill="#fff4d8"/>`
    : `<circle cx="${n(x + 6)}" cy="${n(y + (h * (i + 0.5)) / 5)}" r="1.5" fill="#fff4d8"/>`));
  const line = vertical ? [0, 0, 1, 0.1] : [0, 0, 0.1, 1];
  const fold = vertical ? `M${x + w * 0.3} ${y}q3 ${h * 0.4} 0 ${h * 0.7}M${x + w * 0.65} ${y}q-3 ${h * 0.4} 1 ${h * 0.66}` : `M${x + 12} ${y + h * 0.35}q${w * 0.4} -3 ${w - 12} 0M${x + 12} ${y + h * 0.7}q${w * 0.4} 3 ${w - 12} -1`;
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${linear([[0, '#f6cd6d'], [0.45, '#e2a53a'], [1, '#a96c1c']], line)}"/>` +
    `<path d="${fold}" stroke="#93590f" stroke-width="1.4" fill="none" opacity="0.4" stroke-linecap="round"/>${dots}`;
};

sprite('hand-point', [-40, -140, 110, 146], 2.6, () =>
  dropShadow(
    // Thumb behind, then the forearm and the back of the hand.
    tube('M-6 -78Q-20 -66 -17 -50Q-15 -42 -7 -38', 13, shade(SKIN, 0.1)) +
    tube('M16 -116L14 -92', 33) +
    `<path d="M-9 -88C-14 -76 -10 -58 -5 -50L10 -46L40 -50C47 -62 44 -82 34 -96L0 -98Z" fill="${linear([[0, lit(SKIN, 0.32)], [0.45, SKIN], [1, shade(SKIN, 0.34)]], [0.05, 0, 1, 0.8])}"/>` +
    // Folded fingers, far to near.
    tube('M37 -60Q41 -46 37 -39Q33 -35 31 -41', 11, shade(SKIN, 0.1)) + tube('M28 -58Q32 -40 27 -33Q22 -29 21 -37', 12, shade(SKIN, 0.04)) + tube('M17 -58Q21 -37 16 -29Q11 -25 10 -33', 12.5) +
    // The finger that does the testing.
    tube('M4 -64Q3 -34 0 -7', 13.5) + nail(-1.2, -7, 3, 7, 9) +
    crease('M-3 -36q5 2.4 10 0M-3.4 -33.5q5 2.2 9.6 0M-4.4 -19q4.6 2 9 0') + crease('M12 -66q4 3 8 1M23 -66q4 3 8 1') +
    cuff(-4, -138, 40, 28, true), { dy: 2, amount: 2, opacity: 0.3 }), { quality: 78 });

sprite('hand-pinch', [-12, -48, 146, 100], 2.6, () =>
  dropShadow(
    // Three fingers folded behind.
    tube('M66 14Q46 34 28 30', 12, shade(SKIN, 0.16)) + tube('M66 6Q48 26 30 20', 12, shade(SKIN, 0.08)) +
    tube('M100 -2L72 0', 33) +
    `<path d="M88 -20C74 -24 56 -21 48 -12L46 10C54 22 72 22 88 18Z" fill="${linear([[0, lit(SKIN, 0.3)], [0.5, SKIN], [1, shade(SKIN, 0.32)]], [0.1, 0, 0.7, 1])}"/>` +
    tube('M62 12Q38 22 20 13Q10 9 4 4', 13.5) + nail(7.5, 6.5, 118, 6.4, 8) +
    tube('M58 -10Q40 -30 21 -20Q10 -13 3 -4', 13) + nail(7, -9.5, 44, 6.4, 8.4) +
    crease('M34 -28q1 5 4 8M20 -23q2 4 5 6M26 11q3 4 1 8') + cuff(94, -22, 34, 42, false),
    { dy: 2, amount: 2, opacity: 0.3 }), { quality: 78 });

/** The near hand holding the left side of a pot. Mirror it for the other. */
sprite('hand-grip', [-74, -44, 100, 90], 2.6, () =>
  dropShadow(
    tube('M-52 34L-26 10', 26) +
    `<path d="M-38 -6C-28 -20 -14 -22 -4 -14L2 18C-6 28 -22 30 -34 22Z" fill="${linear([[0, lit(SKIN, 0.3)], [0.5, SKIN], [1, shade(SKIN, 0.34)]], [0, 0, 0.8, 1])}"/>` +
    tube('M-14 -14Q-10 -28 -2 -33', 12.5) + nail(-1.6, -33, 40, 6, 8) +
    [[-10, 19], [1, 21], [11.5, 19], [21, 14]].map(([y, reach], i) => tube(`M-12 ${y + 1}Q4 ${y - 3} ${reach} ${y}`, 10.4, shade(SKIN, i * 0.05)) + nail(reach + 1, y - 0.6, 90, 5.4, 6.6)).join('') +
    `<g transform="rotate(41 -52 34)">${cuff(-70, 18, 30, 34, false).replace(/<circle[^>]*>/g, '')}</g>`,
    { dy: 2, amount: 2, opacity: 0.3 }), { quality: 78 });
