/**
 * What goes into a compost, and what must stay out. Each thing is centred on the
 * origin and fits within ±46. The same picture is shown large in the list of
 * ingredients and small as it falls into the pot.
 */
import { across, at, contact, grain, leaf, linear, lit, n, radial, rng, shade, times } from './kit.mjs';

const ground = (rx = 34, y = 36) => contact(0, y, rx, 5, 0.32);
const ball = (c, [cx, cy, r] = [0.36, 0.28, 0.85]) => radial([[0, lit(c, 0.55)], [0.5, c], [1, shade(c, 0.38)]], [cx, cy, r]);
const side = (c, x0, x1) => across([[0, shade(c, 0.08)], [0.2, lit(c, 0.5)], [0.5, c], [1, shade(c, 0.38)]], [x0, 0, x1, 0]);

/** A heap of crumbs, lit from the top left. */
const heap = (c, { seed = 1, count = 260, bits = [], w = 40, h = 44, grit = 3 } = {}) => {
  const q = rng(seed);
  let out = ground(w + 2, 32) + `<path d="M${-w} 32Q${-w * 0.7} ${32 - h * 0.8} ${-w * 0.1} ${32 - h}Q${w * 0.6} ${32 - h * 0.85} ${w} 32Q0 40 ${-w} 32Z" fill="${radial([[0, lit(c, 0.25)], [0.6, c], [1, shade(c, 0.4)]], [0.38, 0.2, 0.8])}"/>`;
  for (let i = 0; i < count; i++) {
    const a = q(-1, 1);
    const t = q();
    const x = a * w * 0.96;
    const y = 33 - h * 0.97 * (1 - Math.abs(a) ** 1.5) * t + q(-1, 1.5);
    const light = 0.5 - a * 0.4 + t * 0.25 + q(-0.28, 0.28);
    const k = light > 0.5 ? lit(c, (light - 0.5) * 0.9) : shade(c, (0.5 - light) * 0.9);
    const r = q(0.6, 1) * grit;
    out += `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(r)}" ry="${n(r * q(0.55, 0.9))}" fill="${bits.length && q() > 0.86 ? bits[Math.floor(q(0, bits.length))] : k}" transform="rotate(${n(q(-50, 50))} ${n(x)} ${n(y)})"/>`;
  }
  return out;
};

/** A clay bowl holding something; `top` is drawn in its mouth. */
const bowl = (top, c = '#c4673f') =>
  ground(32, 36) +
  `<path d="M-38 -2C-36 22 -20 36 0 36C20 36 36 22 38 -2Z" fill="${side(c, -38, 38)}"/>` + grain('M-38 -2C-36 22 -20 36 0 36C20 36 36 22 38 -2Z', { opacity: 0.16 }) +
  `<path d="M-35.5 9Q0 21 35.5 9" stroke="#fff2dc" stroke-width="2" fill="none" stroke-dasharray="0.1 5" stroke-linecap="round"/>` +
  `<ellipse cy="-3" rx="39" ry="12" fill="${linear([[0, shade(c, 0.35)], [0.5, c], [1, lit(c, 0.4)]], [0, 0, 0.4, 1])}"/><ellipse cy="-3.5" rx="34.5" ry="9.5" fill="${shade(c, 0.55)}"/>` + top;

/** A glass jar with a filling and a lid. */
const jar = ({ fill, level, lid, w = 28, label = '' }) =>
  ground(w + 4, 40) +
  `<path d="M${-w * 0.62} -26V-20Q${-w} -14 ${-w} -4V32Q${-w} 40 ${-w + 8} 40H${w - 8}Q${w} 40 ${w} 32V-4Q${w} -14 ${w * 0.62} -20V-26Z" fill="${across([[0, '#c5dcd8', 0.95], [0.2, '#ffffff', 0.92], [0.6, '#e4f1ee', 0.88], [1, '#9dbdb7', 0.95]], [-w, 0, w, 0])}"/>` +
  `<path d="M${-w + 2.5} ${level}Q0 ${level + 4} ${w - 2.5} ${level}V31Q${w - 2.5} 37.5 ${w - 9} 37.500H${-w + 9}Q${-w + 2.5} 37.5 ${-w + 2.5} 31Z" fill="${side(fill, -w, w)}"/><ellipse cy="${level + 0.6}" rx="${w - 2.5}" ry="3" fill="${lit(fill, 0.55)}"/>` + label +
  `<path d="M${-w + 6} -8V28" stroke="#fff" stroke-width="3.6" stroke-linecap="round" opacity="0.75"/><path d="M${w - 5} -4V30" stroke="#fff" stroke-width="1.3" stroke-linecap="round" opacity="0.6"/>` +
  `<rect x="${-w * 0.72}" y="-38" width="${w * 1.44}" height="13" rx="3" fill="${side(lid, -w * 0.72, w * 0.72)}"/><path d="M${-w * 0.72} -29.500H${w * 0.72}" stroke="${shade(lid, 0.4)}" stroke-width="1" opacity="0.6"/>`;

const tag = (x, y, w, h, body) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${linear([[0, '#fffaf0'], [1, '#eadcc0']])}"/>` + body;

const brown = (c, seed, a, s = 1) =>
  at(0, 0, leaf({ l: 78, w: 46, c, curl: 0.13, veins: 8, gloss: 0.18 }) +
    (() => { const q = rng(seed); return times(16, () => `<circle cx="${n(q(-13, 14))}" cy="${n(-q(14, 60))}" r="${n(q(0.6, 1.9))}" fill="${shade(c, 0.4)}" opacity="0.55"/>`); })() +
    `<path d="M0 0Q-1 7 -5 11" stroke="${shade(c, 0.25)}" stroke-width="2.6" stroke-linecap="round" fill="none"/>`, { a, s });

export const LARDER = {
  dryLeaf: () => at(16, 34, brown('#a8662c', 3, -48, 0.86)) + at(-26, 32, brown('#cf8b3a', 1, 38)),
  greenLeaf: () => at(14, 36, leaf({ l: 70, w: 40, c: '#3f8748', curl: -0.12, veins: 7 }), { a: -46 }) + at(-28, 32, leaf({ l: 80, w: 44, c: '#62a94c', curl: 0.12, veins: 8 }) + '<path d="M0 0Q-1 7 -5 10" stroke="#5a8a3c" stroke-width="2.6" stroke-linecap="round" fill="none"/>', { a: 38 }),
  sickLeaf: () => {
    const q = rng(6);
    return at(-26, 34, leaf({ l: 84, w: 50, c: '#a9ab4c', curl: 0.12, veins: 8, gloss: 0.12 }) +
      [[-9, -24, 5.4], [8, -34, 6.2], [-6, -48, 4.4], [12, -56, 4.6], [2, -18, 3.2], [3, -66, 3]].map(([x, y, r]) =>
        `<circle cx="${x}" cy="${y}" r="${r * 1.5}" fill="#e6cf4e" opacity="0.75"/><circle cx="${x}" cy="${y}" r="${r}" fill="${radial([[0, '#8a6844'], [0.5, '#4a2f1c'], [1, '#2f1d14']])}"/><circle cx="${x}" cy="${y}" r="${r * 0.4}" fill="#b89a74"/>`).join('') +
      times(26, () => `<circle cx="${n(q(-14, 16))}" cy="${n(-q(10, 68))}" r="${n(q(0.5, 1.3))}" fill="#4a2f1c" opacity="0.7"/>`), { a: 36 });
  },
  peel: () => {
    const flap = (a, l, c = '#f5c93d') => at(0, -12, `<path d="M-7 0C-13 ${l * 0.4} -11 ${l * 0.8} 2 ${l}C11 ${l * 0.75} 12 ${l * 0.35} 7 0Z" fill="${across([[0, lit(c, 0.45)], [0.5, c], [1, shade(c, 0.25)]], [-12, 0, 12, 0])}"/><path d="M-1 4Q-4 ${l * 0.5} 1 ${l * 0.86}" stroke="${shade(c, 0.28)}" stroke-width="1.2" fill="none" opacity="0.6"/>${times(6, (i) => `<ellipse cx="${n(Math.sin(i * 5) * 5)}" cy="${n(l * (0.2 + i * 0.11))}" rx="1.3" ry="${1 + (i % 3)}" fill="#7a4d1c" opacity="0.7"/>`)}`, { a });
    return ground(36, 30) + flap(74, 44, '#e6b52f') + flap(-72, 46, '#fbe7a2') + flap(38, 50, '#fdf0bd') + flap(-30, 50, '#f8d352') + flap(4, 48, '#ffd94f') +
      `<path d="M-8 -11C-8 -26 -6 -33 -3 -40L4 -39C5 -31 8 -24 8 -11Q0 -5 -8 -11Z" fill="${across([[0, '#ffe88a'], [0.6, '#f0bf36'], [1, '#c98f22']], [-8, 0, 8, 0])}"/><path d="M-3.6 -38L-3 -44L4 -43L4.5 -37Z" fill="#6b4a22"/>`;
  },
  eggshell: () => {
    const shell = (c, seed) => {
      const q = rng(seed);
      const edge = 'M-24 0L-19 -7L-13 -1L-8 -9L-2 -2L4 -9L9 -1L15 -7L19 -2L24 -5';
      return `<path d="${edge}C27 18 15 31 0 31C-15 31 -27 18 -24 0Z" fill="${radial([[0, '#fffaf2'], [0.5, c], [1, shade(c, 0.3)]], [0.34, 0.3, 0.8])}"/><path d="${edge}L20 3Q0 10 -21 5Z" fill="#b99a80" opacity="0.7"/>` +
        times(18, () => `<circle cx="${n(q(-18, 18))}" cy="${n(q(9, 26))}" r="0.7" fill="#b98f6e" opacity="0.5"/>`);
    };
    return ground(38, 32) + at(16, 4, shell('#e2b996', 2), { a: 24, s: 0.88 }) + at(-14, 4, shell('#f6e7d4', 3), { a: -10 }) +
      [[30, 32, 20], [-36, 32, -30], [8, 36, 70]].map(([x, y, a]) => at(x, y, '<path d="M-5 2L-1 -4L6 -2L4 3Z" fill="#fbf0e2"/>', { a })).join('');
  },
  paper: () => {
    const sheet = (c) => {
      const d = 'M-26 -34L-14 -36L-4 -33L10 -36L25 -33L26 30L14 33L2 30L-10 34L-25 31Z';
      return `<path d="${d}" fill="${linear([[0, lit(c, 0.5)], [1, shade(c, 0.12)]])}"/>` +
        times(11, (i) => `<path d="M-20 ${-20 + i * 4.4}H${[-3, 20, 20, 12, 20, -2, 20, 20, 16, 20, 4][i]}" stroke="#8d877c" stroke-width="1.3" opacity="0.6"/>`) +
        '<rect x="-20" y="-29" width="30" height="5" fill="#5d5850" opacity="0.75"/><rect x="2" y="-20" width="18" height="14" fill="#a7b3ac"/><path d="M2 -6L9 -14L14 -9L20 -14V-6Z" fill="#6d8276"/>' +
        `<path d="M-26 6L26 -2" stroke="#fff" stroke-width="1.6" opacity="0.6"/><path d="M-26 7.500L26 -0.5" stroke="#6b6354" stroke-width="0.8" opacity="0.4"/>`;
    };
    return ground(34, 36) + at(7, 0, sheet('#d9d1c0'), { a: 14 }) + at(-5, 0, sheet('#ebe5d6'), { a: -7 });
  },
  cocopeat: () => {
    const q = rng(3);
    return heap('#a5693a', { seed: 4, grit: 2.4, bits: ['#d9a670'] }) + times(48, () => `<path d="M${n(q(-32, 28))} ${n(q(2, 32))}q${n(q(-5, 7))} ${n(q(-6, 3))} ${n(q(4, 11))} ${n(q(-4, 4))}" stroke="${q() > 0.4 ? '#dcab76' : '#6e401f'}" stroke-width="0.9" fill="none" stroke-linecap="round"/>`);
  },
  soil: () => heap('#74502f', { seed: 7, bits: ['#b08a60', '#c9b194', '#3b2616'], grit: 3.4 }),
  compost: () =>
    heap('#46301f', { seed: 9, bits: ['#8a6238', '#2a1a10', '#6f7a3c'], grit: 3 }) +
    at(2, -10, `<path d="M0 0Q-1 -10 0 -18" stroke="#8fc063" stroke-width="2.6" fill="none" stroke-linecap="round"/>` + at(0, -17, leaf({ l: 20, w: 13, c: '#6db352', veins: 4 }), { a: -56 }) + at(0, -17, leaf({ l: 20, w: 13, c: '#58a045', veins: 4 }), { a: 50 })),
  dung: () => {
    const q = rng(5);
    const c = '#7c6136';
    return ground(38, 32) + [[0, 24, 36, 13], [-1, 11, 27, 11.5], [1, -1, 18, 9.5], [0, -11, 9, 6.5]].map(([x, y, rx, ry]) =>
      `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${ball(c)}"/><path d="M${x - rx * 0.8} ${y + ry * 0.35}Q${x} ${y + ry * 1.05} ${x + rx * 0.82} ${y + ry * 0.3}" stroke="#4a371c" stroke-width="1.4" fill="none" opacity="0.45"/>`).join('') +
      times(44, () => `<path d="M${n(q(-28, 26))} ${n(q(2, 32))}l${n(q(3, 7))} ${n(q(-2.5, 2.5))}" stroke="${q() > 0.5 ? '#c5ab6c' : '#5a4522'}" stroke-width="1" stroke-linecap="round" opacity="0.8"/>`);
  },
  urine: () => jar({ fill: '#e3b033', level: 2, lid: '#4f8d5a' }),
  ghee: () => jar({ fill: '#f6c640', level: -12, lid: '#a94a2a', w: 32, label: `<path d="M-27 6C-16 -2 -8 12 2 4S18 10 27 3" stroke="#fff0b4" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.8"/>${times(12, (i) => `<circle cx="${-22 + ((i * 17) % 44)}" cy="${14 + ((i * 7) % 20)}" r="1.2" fill="#fff3c4"/>`)}` }),
  milk: () =>
    ground(30, 40) + `<path d="M-15 -30V-20Q-27 -10 -27 2V32Q-27 40 -19 40H19Q27 40 27 32V2Q27 -10 15 -20V-30Z" fill="${side('#dfe6ea', -27, 27)}"/>` +
    `<path d="M-24.5 0Q0 4 24.5 0V31Q24.5 37.5 18 37.500H-18Q-24.5 37.5 -24.5 31Z" fill="${across([[0, '#eef2f4'], [0.25, '#ffffff'], [0.65, '#fbfaf5'], [1, '#c9d3da']], [-25, 0, 25, 0])}"/><ellipse cy="0.6" rx="24.5" ry="3" fill="#fff"/>` +
    `<path d="M-19 -8Q-22 2 -20 28" stroke="#fff" stroke-width="3.4" stroke-linecap="round" fill="none"/><ellipse cy="-31" rx="17" ry="4.5" fill="${linear([[0, '#dbe9f2'], [1, '#6f9dbf']])}"/><path d="M-17 -31V-25Q0 -20 17 -25V-31Q0 -26 -17 -31Z" fill="${side('#7fabc9', -17, 17)}"/>` +
    at(0, 20, `<path d="M0 -13C7 -3 9 1 9 5A9 9 0 0 1 -9 5C-9 1 -7 -3 0 -13Z" fill="${ball('#8fb8d2')}"/>`),
  curd: () => bowl(`<ellipse cy="-4" rx="33.5" ry="9" fill="${radial([[0, '#ffffff'], [0.7, '#fbf6e8'], [1, '#e2d6bb']], [0.4, 0.3, 0.75])}"/><path d="M-20 -4C-14 -10 -8 1 -1 -5S12 -9 20 -3" stroke="#dccfae" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M-20 -5.500C-14 -11.5 -8 -0.5 -1 -6.500S12 -10.5 20 -4.5" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round"/>`),
  coconut: () => {
    const c = '#74a83f';
    return ground(34, 38) + `<path d="M0 -26C26 -26 41 -10 40 9C39 29 21 39 0 39C-21 39 -39 29 -40 9C-41 -10 -26 -26 0 -26Z" fill="${ball(c)}"/>` +
      times(9, (i) => `<path d="M${-28 + i * 7} ${-14 - Math.sin((i / 8) * Math.PI) * 6}Q${-36 + i * 9} 8 ${-20 + i * 5} 34" stroke="${i % 2 ? lit(c, 0.35) : shade(c, 0.25)}" stroke-width="1.2" fill="none" opacity="0.5"/>`) +
      `<ellipse cy="-19" rx="24" ry="9" fill="#e9dfc0"/><ellipse cy="-19.5" rx="20" ry="7" fill="${radial([[0, '#ffffff'], [1, '#f3ecd6']])}"/><ellipse cy="-18.5" rx="14" ry="4.4" fill="${linear([[0, '#a9c4c6'], [1, '#e8f6f6']], [0, 0, 0, 1])}"/>` +
      `<path d="M6 -18L15 -46" stroke="#e2574c" stroke-width="4" stroke-linecap="round"/><path d="M6 -18L15 -46" stroke="#fff" stroke-width="4" stroke-dasharray="3 5"/><path d="M-28 0Q-30 14 -20 27" stroke="#dff0b8" stroke-width="3.4" stroke-linecap="round" fill="none" opacity="0.7"/>`;
  },
  jaggery: () => {
    const c = '#c07a24';
    const lump = 'M-33 30L-27 -12L-10 -27L14 -25L29 -10L35 30Q0 40 -33 30Z';
    return ground(40, 33) + `<path d="${lump}" fill="${side(c, -34, 36)}"/><path d="M-27 -12L-10 -27L14 -25L29 -10L8 -4Z" fill="${linear([[0, '#f7cf80'], [1, '#d3943a']])}"/><path d="M8 -4L29 -10L35 30L14 34Z" fill="${shade(c, 0.26)}" opacity="0.65"/><path d="M-27 -12L8 -4L14 34" stroke="#f3c878" stroke-width="1.2" fill="none" opacity="0.7"/>` +
      grain(lump, { opacity: 0.3, scale: 0.18, colour: '#5c3208' }) + at(-30, 30, '<path d="M-7 4L-4 -5L5 -4L8 4Z" fill="#d6953c"/>') + at(30, 33, '<path d="M-6 3L-1 -5L6 -1L6 4Z" fill="#a9661c"/>');
  },
  banana: () => {
    const one = (c) => `<path d="M-6 -40C-10 -10 6 22 40 26L41 31C4 40 -26 10 -13 -39Z" fill="${across([[0, shade(c, 0.12)], [0.35, lit(c, 0.35)], [1, shade(c, 0.22)]], [-18, 10, 22, -8])}"/><path d="M-10 -36C-16 -2 6 27 38 28" stroke="${shade(c, 0.3)}" stroke-width="1.4" fill="none" opacity="0.6"/><path d="M-13 -38L-6 -39L-6 -47L-11 -47Z" fill="#7a6a2e"/><path d="M39 25L44 27L43 32L40 32Z" fill="#4a3a1c"/>`;
    const q = rng(8);
    return ground(34, 34) + at(8, -3, one('#e9b92c'), { a: -14 }) + at(-4, 2, one('#f9d548')) +
      times(15, (i) => { const t = 0.12 + i * 0.055; return `<ellipse cx="${n(-16 + t * t * 58 + q(-2, 3))}" cy="${n(-32 + t * 70 - t * t * 8 + q(-3, 3))}" rx="${n(q(0.8, 2.2))}" ry="${n(q(0.8, 1.6))}" fill="#7a4d1c" opacity="0.75"/>`; });
  },
  besan: () => bowl(at(0, -26, `<path d="M-32 23Q-22 2 -4 -6Q14 -4 32 23Q0 33 -32 23Z" fill="${radial([[0, '#fff3b8'], [0.55, '#f3d36c'], [1, '#c79b34']], [0.36, 0.2, 0.85])}"/>` + (() => { const q = rng(2); return times(80, () => { const x = q(-24, 24); return `<circle cx="${n(x)}" cy="${n(q(2 + Math.abs(x) * 0.7, 25))}" r="${n(q(0.5, 1.3))}" fill="${q() > 0.5 ? '#fff6cc' : '#d3a53e'}"/>`; }); })()), '#8ea5b1'),
  khali: () => {
    const cake = (c) => `<path d="M-34 0V9L2 24L34 6V-3L0 14Z" fill="${shade(c, 0.32)}"/><path d="M-34 0L0 -15L34 -3L0 14Z" fill="${linear([[0, lit(c, 0.35)], [1, c]])}"/>` + grain('M-34 0L0 -15L34 -3V6L2 24L-34 9Z', { opacity: 0.42, scale: 0.4, colour: '#3f2c08' }) + times(14, (i) => `<circle cx="${-22 + ((i * 13) % 42)}" cy="${n(-6 + ((i * 5) % 11))}" r="1.2" fill="${i % 2 ? '#5b4210' : '#e4cd86'}"/>`);
    return ground(40, 34) + at(-3, 14, cake('#a88a3a')) + at(5, -7, cake('#b99a46'), { a: 9, s: 0.9 });
  },
  feed: () => jar({ fill: '#b27a2c', level: -10, lid: '#a94a2a', label: tag(-21, 4, 42, 24, at(-7, 24, leaf({ l: 21, w: 14, c: '#5fa54c', veins: 5 }), { a: 38 })) }),
  water: () =>
    `<path d="M0 -44C19 -18 31 -3 31 12A31 30 0 0 1 -31 12C-31 -3 -19 -18 0 -44Z" fill="${radial([[0, '#e3f7fd'], [0.45, '#7cc6e2'], [0.85, '#3a90ba'], [1, '#6fc0dd']], [0.38, 0.32, 0.8])}"/><path d="M-20 10C-20 23 -11 31 0 32" stroke="#fff" stroke-width="4.6" stroke-linecap="round" fill="none" opacity="0.8"/><ellipse cx="-9" cy="-12" rx="4" ry="8" transform="rotate(24 -9 -12)" fill="#fff" opacity="0.8"/><circle cx="14" cy="24" r="2.6" fill="#fff" opacity="0.5"/>`,
  worm: () => {
    const pts = Array.from({ length: 46 }, (_, i) => { const t = i / 45; return [-37 + t * 74, 8 + Math.sin(t * 8.4) * (17 - t * 4), (4 + Math.sin(Math.PI * Math.min(1, t * 1.05 + 0.02)) * 4.2) * (t > 0.95 ? 0.86 : 1), t]; });
    return pts.map(([x, y, r, t]) => {
      const c = t > 0.66 && t < 0.78 ? '#eeb09c' : '#c4616a';
      return `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(r)}" ry="${n(r * 1.04)}" fill="${radial([[0, lit(c, 0.55)], [0.55, c], [1, shade(c, 0.34)]], [0.35, 0.22, 0.85])}"/>`;
    }).join('') + pts.filter((_, i) => i % 2).map(([x, y, r]) => `<path d="M${n(x - 0.6)} ${n(y - r * 0.8)}Q${n(x + 1.8)} ${n(y)} ${n(x - 0.6)} ${n(y + r * 0.8)}" stroke="#8b3440" stroke-width="0.7" fill="none" opacity="0.4"/>`).join('');
  },
  meat: () => {
    const c = '#8fadbd';
    return ground(36, 26) + `<path d="M22 0L42 -19Q36 0 43 20L22 6Z" fill="${linear([[0, lit(c, 0.3)], [1, shade(c, 0.3)]])}"/><path d="M-6 -17Q6 -32 18 -13Z" fill="${shade(c, 0.2)}"/>` +
      `<path d="M-42 4C-28 -20 6 -24 28 2C8 25 -28 25 -42 4Z" fill="${linear([[0, '#6f8f9f'], [0.45, '#b9ced8'], [1, '#f4f6f2']], [0, 0, 0.1, 1])}"/>` +
      times(26, (i) => { const x = -14 + (i % 7) * 5.4 + (Math.floor(i / 7) % 2) * 2.7; const y = -8 + Math.floor(i / 7) * 5.6; return `<path d="M${n(x)} ${n(y)}q3.4 2.6 0 5.2" stroke="#56788a" stroke-width="0.9" fill="none" opacity="0.6"/>`; }) +
      '<path d="M-20 -13Q-13 2 -21 16" stroke="#4e6f80" stroke-width="1.8" fill="none"/><path d="M-8 4Q0 1 5 8Q-2 11 -8 4Z" fill="#7996a5"/><circle cx="-29" cy="-1" r="3.8" fill="#fdf7dc"/><circle cx="-29" cy="-1" r="2.2" fill="#14212a"/><circle cx="-29.8" cy="-1.8" r="0.7" fill="#fff"/><path d="M-41 5Q-36 8 -33 8" stroke="#4e6f80" stroke-width="1.3" fill="none"/>';
  },
  oil: () =>
    ground(28, 42) + `<path d="M-9 -32V-20Q-25 -12 -25 2V33Q-25 42 -17 42H17Q25 42 25 33V2Q25 -12 9 -20V-32Z" fill="${across([[0, '#c9831a'], [0.2, '#ffe08a'], [0.5, '#f0ab2a'], [1, '#a9640f']], [-25, 0, 25, 0])}"/>` +
    tag(-25, 6, 50, 22, at(0, 19, `<path d="M0 -11C6 -2 7 1 7 4A7 7 0 0 1 -7 4C-7 1 -6 -2 0 -11Z" fill="${ball('#efab2c')}"/>`)) + '<path d="M-18 -6V2M-18 31V36" stroke="#fff" stroke-width="3.4" stroke-linecap="round" opacity="0.7"/>' + `<rect x="-12" y="-43" width="24" height="13" rx="3" fill="${side('#b04a2c', -12, 12)}"/>`,
  citrus: () => {
    const cut = `<circle r="27" fill="${ball('#f29a2a')}"/><circle r="24" fill="#fff2d4"/>` + times(9, (i) => at(0, 0, `<path d="M0 -2.500L-6.6 -18.500Q0 -24.5 6.6 -18.500Z" fill="${linear([[0, '#ffcf6b'], [1, '#f2962c']], [0, 0, 0, 1])}"/><path d="M-1 -7L-3.5 -17M1.5 -8L3 -18" stroke="#fff0c4" stroke-width="0.9" opacity="0.8"/>`, { a: i * 40 })) + '<circle r="2.6" fill="#fff6e0"/>';
    return ground(38, 32) + at(15, -4, `<circle r="26" fill="${ball('#f0932a')}"/>${times(40, (i) => `<circle cx="${n(Math.cos(i * 2.4) * Math.sqrt(i) * 3.8)}" cy="${n(Math.sin(i * 2.4) * Math.sqrt(i) * 3.8)}" r="0.7" fill="#b8600f" opacity="0.5"/>`)}`) + at(24, -28, leaf({ l: 22, w: 12, c: '#4d9a48', veins: 4 }), { a: 58 }) + at(-14, 6, cut);
  },
  plastic: () => {
    const d = 'M-26 -12Q0 -6 26 -12L33 34Q16 40 0 36Q-16 40 -33 34Z';
    return ground(38, 38) + `<path d="M-16 -10C-19 -46 19 -46 16 -10" stroke="#8fb2bd" stroke-width="5.4" fill="none"/><path d="M-15 -14C-15 -42 13 -43 14 -16" stroke="#eef8fa" stroke-width="1.5" fill="none"/>` +
      `<path d="${d}" fill="${across([[0, '#a9cbd5', 0.95], [0.25, '#f2fafc', 0.92], [0.55, '#c4dfe6', 0.92], [1, '#7fa7b4', 0.95]], [-33, 0, 33, 0])}"/><path d="M-20 -6L-25 30M-9 -4Q-13 14 -8 33M6 -5Q12 12 7 34M18 -7L25 31M-26 8Q-8 14 4 6" stroke="#fff" stroke-width="1.8" fill="none" opacity="0.8" stroke-linecap="round"/><path d="M-15 -6L-19 32M12 -6Q17 14 14 34M-2 -4L1 34" stroke="#6f97a5" stroke-width="1" fill="none" opacity="0.6"/>`;
  },
};
