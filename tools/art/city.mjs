/**
 * The view from the terrace: sky, an Indian roofline and trees, in the light of
 * each ritu. Drawn on a 480 × 260 canvas with the bottom edge at the horizon wall.
 */
import { across, at, blur, linear, lit, mix, n, radial, rng, shade, stem, times } from './kit.mjs';

export const VIEW = [0, 0, 480, 260];

/** Sky top, sky at the horizon, haze over distance, sunlight, foliage. */
export const LIGHT = {
  vasant: { top: '#8fd0ea', low: '#fff0cf', haze: '#f3ecd2', sun: '#ffe9a8', tree: '#5fa64a' },
  grishma: { top: '#ffc766', low: '#fff0c4', haze: '#ffe2a6', sun: '#ffd069', tree: '#7f9d3f' },
  varsha: { top: '#a4bcc8', low: '#dbe7e4', haze: '#bfd0d2', sun: '#e4eee6', tree: '#2f8052' },
  sharad: { top: '#5fb9ea', low: '#e6f6f3', haze: '#d5ebea', sun: '#fff1bd', tree: '#3f9850' },
  hemant: { top: '#f7b98c', low: '#fff0d2', haze: '#fbdcb6', sun: '#ffd893', tree: '#86974a' },
  shishir: { top: '#a9cdea', low: '#fdeee6', haze: '#e6e6ea', sun: '#fff0cc', tree: '#5a8f66' },
};

const PAINT = ['#f0b48a', '#f4d391', '#a8d3c4', '#e9a39a', '#b7cbe6', '#f1e3c6', '#d9b7cf', '#c9d79a'];

/** A black plastic water tank, on every roof in the country. */
const tank = (x, y, s, tone) =>
  at(x, y,
    `<path d="M-7 0L-7 -12Q-7 -14 -5 -14.5L-2 -16.5H2L5 -14.5Q7 -14 7 -12L7 0Z" fill="${across([[0, tone(mix('#3b434d', '#ffffff', 0.25))], [0.35, tone('#3b434d')], [1, tone('#1c222b')]], [-7, 0, 7, 0])}"/>` +
    `<path d="M-7 -4H7M-7 -8H7M-7 -11.5H7" stroke="${tone('#59636f')}" stroke-width="0.7"/><rect x="-6.5" y="0" width="2" height="3" fill="${tone('#8b6a55')}"/><rect x="4.5" y="0" width="2" height="3" fill="${tone('#8b6a55')}"/>`,
    { s });

const washing = (x, y, w, q, tone) => {
  const cloths = ['#d9345f', '#f2a63a', '#3d8fb8', '#fff6ea', '#6a9c55', '#8a4a9c'];
  let cx = x + 3;
  let out = `<path d="M${x} ${y}Q${x + w / 2} ${y + 3} ${x + w} ${y}" stroke="${tone('#5b4a48')}" stroke-width="0.5" fill="none"/><path d="M${x} ${y - 2}V${y + 13}M${x + w} ${y - 2}V${y + 13}" stroke="${tone('#6d5a50')}" stroke-width="1"/>`;
  while (cx < x + w - 7) {
    const cw = q(4, 8);
    const c = tone(cloths[Math.floor(q(0, 6))]);
    const h = q(6, 11);
    out += `<path d="M${n(cx)} ${n(y + 1.6)}H${n(cx + cw)}L${n(cx + cw + 0.8)} ${n(y + h)}Q${n(cx + cw * 0.5)} ${n(y + h + 1.4)} ${n(cx + 0.4)} ${n(y + h - 0.4)}Z" fill="${linear([[0, lit(c, 0.25)], [0.5, c], [1, shade(c, 0.15)]], [0, 0, 1, 0.3])}"/>`;
    cx += cw + q(1, 2.5);
  }
  return out;
};

/** One house: a lit front, a shaded side, windows with ledges, and its roof life. */
const house = (x, base, w, h, colour, q, tone, { detail = 1 } = {}) => {
  const c = tone(colour);
  const side = w * 0.2;
  const front = w - side;
  const top = base - h;
  const window = (wx, wy, ww, wh) => {
    const glow = q() > 0.82;
    return (
      `<rect x="${n(wx - 0.7)}" y="${n(wy - 0.7)}" width="${n(ww + 1.4)}" height="${n(wh + 1.4)}" fill="${lit(c, 0.45)}"/>` +
      `<rect x="${n(wx)}" y="${n(wy)}" width="${n(ww)}" height="${n(wh)}" fill="${tone(glow ? '#ffd98a' : '#4a6474')}"/>` +
      (detail
        ? `<path d="M${n(wx + ww / 2)} ${n(wy)}V${n(wy + wh)}M${n(wx)} ${n(wy + wh * 0.45)}H${n(wx + ww)}" stroke="${lit(c, 0.3)}" stroke-width="0.5"/>` +
          `<path d="M${n(wx - 1.6)} ${n(wy - 1.2)}H${n(wx + ww + 1.6)}V${n(wy - 2.6)}H${n(wx - 1.6)}Z" fill="${shade(c, 0.1)}"/><path d="M${n(wx - 1)} ${n(wy - 1.2)}H${n(wx + ww + 1)}V${n(wy + 0.4)}H${n(wx - 1)}Z" fill="${shade(c, 0.4)}" opacity="0.45"/>`
        : '')
    );
  };
  const storey = 17;
  const cols = Math.max(1, Math.floor(front / 13));
  const gap = front / cols;
  const rows = Math.floor(h / storey);
  let out =
    `<rect x="${n(x)}" y="${n(top)}" width="${n(front)}" height="${n(h)}" fill="${linear([[0, lit(c, 0.3)], [0.6, c], [1, mix(c, tone('#b98f76'), 0.25)]], [0, 0, 0.6, 1])}"/>` +
    `<path d="M${n(x + front)} ${n(top)}H${n(x + w)}V${n(base)}H${n(x + front)}Z" fill="${linear([[0, shade(c, 0.24)], [1, shade(c, 0.36)]], [0, 0, 0, 1])}"/>`;
  // Rain stains under the parapet: no old wall is clean.
  out += times(Math.round(front / 7), () => {
    const sx = x + q(1, front - 2);
    return `<rect x="${n(sx)}" y="${n(top + 2)}" width="${n(q(0.8, 2.2))}" height="${n(q(4, 15))}" fill="${shade(c, 0.3)}" opacity="0.13"/>`;
  });
  for (let r = 0; r < rows; r++) {
    const wy = top + 7 + r * storey;
    if (wy + 9 > base) break;
    for (let k = 0; k < cols; k++) {
      if (q() > 0.88) continue;
      const wx = x + k * gap + gap / 2 - 3;
      if (detail && q() > 0.72) {
        // A balcony, with its grille and a pot or two.
        out += window(wx - 0.5, wy - 1, 7, 10);
        out += `<rect x="${n(wx - 3)}" y="${n(wy + 8)}" width="13" height="1.6" fill="${lit(c, 0.4)}"/><path d="${times(7, (i) => `M${n(wx - 2.4 + i * 2)} ${n(wy + 8)}V${n(wy + 3.6)}`)}M${n(wx - 3)} ${n(wy + 3.6)}H${n(wx + 10)}" stroke="${tone('#5f5148')}" stroke-width="0.5"/>`;
        out += times(3, (i) => `<circle cx="${n(wx - 0.5 + i * 3.6)}" cy="${n(wy + 2.8)}" r="${n(q(1.3, 2.1))}" fill="${tone(i % 2 ? '#4f9a4e' : '#76b45a')}"/>`);
        if (q() > 0.4) out += times(4, () => `<circle cx="${n(wx + q(-1, 8))}" cy="${n(wy + q(1.4, 3.4))}" r="0.6" fill="${tone('#ee4f86')}"/>`);
      } else out += window(wx, wy, 6, 8);
    }
  }
  // Roof slab, parapet and stair room.
  out += `<rect x="${n(x - 1.5)}" y="${n(top - 1)}" width="${n(front + 1.5)}" height="3" fill="${lit(c, 0.5)}"/><rect x="${n(x + front)}" y="${n(top - 1)}" width="${n(side + 1.5)}" height="3" fill="${shade(c, 0.12)}"/>`;
  if (detail) {
    const room = x + q(0.1, 0.4) * w;
    out +=
      `<rect x="${n(room)}" y="${n(top - 13)}" width="14" height="12.5" fill="${linear([[0, lit(c, 0.35)], [1, c]])}"/><rect x="${n(room + 14)}" y="${n(top - 13)}" width="4.5" height="12.5" fill="${shade(c, 0.28)}"/>` +
      `<rect x="${n(room - 1)}" y="${n(top - 14.5)}" width="20.5" height="2" fill="${lit(c, 0.5)}"/><rect x="${n(room + 4)}" y="${n(top - 9)}" width="5" height="8" fill="${tone('#7a5747')}"/>`;
    out += tank(room + 9, top - 17.5, 0.85, tone);
    if (w > 46) out += washing(x + w * 0.52, top - 12, w * 0.4, q, tone);
  } else if (q() > 0.4) out += tank(x + w * 0.4, top - 3, 0.7, tone);
  return out;
};

/** A leafy crown built from several hundred leaves, lit from the top left. */
export const crown = (rx, ry, colour, q, { size = 5, count = 420, blossom } = {}) => {
  const lumps = Array.from({ length: 9 }, () => {
    const a = q(0, Math.PI * 2);
    return [Math.cos(a) * rx * q(0.2, 0.68), Math.sin(a) * ry * q(0.2, 0.62), q(0.34, 0.52)];
  });
  let out = lumps.map(([x, y, s]) => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx * s)}" ry="${n(ry * s * 1.1)}" fill="${shade(colour, 0.34)}"/>`).join('');
  for (let i = 0; i < count; i++) {
    const [lx, ly, ls] = lumps[i % 9];
    const a = q(0, Math.PI * 2);
    const d = Math.sqrt(q()) * 1.1;
    const x = lx + Math.cos(a) * d * rx * ls;
    const y = ly + Math.sin(a) * d * ry * ls * 1.1;
    // Facing the light is up and to the left, of the lump and of the whole tree.
    const light = 0.5 - (Math.cos(a) * d * 0.3 + Math.sin(a) * d * 0.5) * 0.7 - (y / ry) * 0.25 - (x / rx) * 0.12;
    const t = Math.max(0, Math.min(1, light + q(-0.18, 0.18))) * (0.35 + 0.65 * (i / count));
    const c = t > 0.5 ? lit(colour, (t - 0.5) * 1.1) : shade(colour, (0.5 - t) * 0.75);
    const isBlossom = blossom && q() > 0.72;
    out += `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(size * q(0.5, 0.8))}" ry="${n(size * q(0.24, 0.4))}" transform="rotate(${n(q(-70, 70))} ${n(x)} ${n(y)})" fill="${isBlossom ? mix(blossom, c, q(0, 0.35)) : c}"/>`;
  }
  return out;
};

/** A coconut palm's crown, origin where the fronds meet. Kept apart so it can sway. */
export const palmCrown = (colour) => {
  const q = rng(21);
  const frond = (a, l, droop, c) => {
    const side = Math.sign(a) || 1;
    const p = (t) => {
      const r = (a * Math.PI) / 180;
      return [Math.sin(r) * l * t + side * droop * 0.12 * t * t, -Math.cos(r) * l * t + droop * t * t];
    };
    let out = '';
    for (let i = 2; i <= 26; i++) {
      const t = i / 26;
      const [x, y] = p(t);
      const [x2, y2] = p(t - 0.03);
      const dir = (Math.atan2(y - y2, x - x2) * 180) / Math.PI;
      const len = 17 * Math.sin(Math.PI * (0.12 + t * 0.82));
      for (const s of [-1, 1]) {
        const k = s * side < 0 ? lit(c, 0.28 + q(0, 0.12)) : shade(c, 0.14 + q(0, 0.1));
        out += `<path d="M0 0Q${n(len * 0.5)} ${n(-1.3)} ${n(len)} ${n(1.6)}Q${n(len * 0.4)} ${n(1.5)} 0 0Z" transform="translate(${n(x)} ${n(y)}) rotate(${n(dir + s * 52 + q(-5, 5))})" fill="${k}"/>`;
      }
    }
    const [mx, my] = p(0.5);
    const [ex, ey] = p(1);
    return out + `<path d="M0 0Q${n(mx * 2 - ex / 2)} ${n(my * 2 - ey / 2)} ${n(ex)} ${n(ey)}" stroke="${lit(c, 0.4)}" stroke-width="1.1" fill="none"/>`;
  };
  return (
    [[-112, 40, 34], [108, 42, 34], [-24, 46, 14], [26, 48, 16]].map(([a, l, d]) => frond(a, l, d, shade(colour, 0.22))).join('') +
    [[-84, 52, 36], [82, 54, 36], [-52, 56, 26], [54, 56, 28], [2, 44, 6]].map(([a, l, d]) => frond(a, l, d, colour)).join('') +
    [[-5, 5], [4, 6], [0, 9]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.2" fill="${radial([[0, '#c9d06a'], [0.6, '#8f9a3c'], [1, '#5d6a28']], [0.35, 0.3, 0.75])}"/>`).join('')
  );
};

export const palmTrunk = (h, tone) => {
  const c = tone('#a88a68');
  return stem([4, 0], [-7, -h * 0.5], [0, -h], 8, 5, c) +
    `<path d="${times(13, (i) => {
      const t = (i + 0.5) / 13;
      const x = (1 - t) ** 2 * 4 + 2 * (1 - t) * t * -7;
      const w = 3.9 - t * 1.4;
      return `M${n(x - w)} ${n(-h * t)}Q${n(x)} ${n(-h * t + 2)} ${n(x + w)} ${n(-h * t)}`;
    })}" stroke="${shade(c, 0.35)}" stroke-width="0.8" fill="none" opacity="0.6"/>`;
};

/** Where the palm stands in the view, so the app can hang its crown there. */
export const PALM = { x: 424, y: 116 };

/** The sky alone, so sun and clouds can pass between it and the city. */
export const sky = (ritu) => {
  const L = LIGHT[ritu];
  const q = rng(11);
  return (
    `<rect width="480" height="260" fill="${linear([[0, L.top], [0.72, L.low], [1, L.low]], [0, 0, 0, 1])}"/>` +
    // Thin, brushed high cloud.
    blur(times(16, () => `<ellipse cx="${n(q(0, 480))}" cy="${n(q(8, 120))}" rx="${n(q(30, 90))}" ry="${n(q(1.4, 5))}" fill="#fff" opacity="${n(q(0.1, 0.3))}"/>`), 3) +
    `<rect y="70" width="480" height="190" fill="${linear([[0, L.sun, 0], [0.55, L.sun, 0.65], [1, L.sun, 0]], [0, 0, 0, 1])}"/>`
  );
};

export const city = (ritu) => {
  const L = LIGHT[ritu];
  const q = rng(11);
  const hazy = (t) => (c) => mix(c, L.haze, t);
  const row = (base, from, to, lo, hi, wlo, whi, tone, detail) => {
    let x = from;
    let out = '';
    let i = 0;
    while (x < to) {
      const w = q(wlo, whi);
      out += house(x, base, w, q(lo, hi), PAINT[(i * 3 + Math.floor(q(0, 3))) % PAINT.length], q, tone, { detail });
      x += w + q(-2, 5);
      i++;
    }
    return out;
  };
  const trees = (y, count, size, tone, opts) =>
    times(count, (i) => at((480 / count) * (i + 0.5) + q(-26, 26), y + q(-3, 5), crown(size * q(0.85, 1.25), size * q(0.55, 0.75), tone(mix(L.tree, i % 2 ? '#2f7a4a' : '#8fb04a', q(0, 0.3))), q, opts)));
  return (
    row(232, -20, 500, 58, 108, 26, 46, hazy(0.66), 0) +
    trees(196, 8, 26, hazy(0.5), { size: 4.5, count: 160 }) +
    `<rect y="150" width="480" height="110" fill="${linear([[0, L.haze, 0], [1, L.haze, 0.55]], [0, 0, 0, 1])}"/>` +
    row(262, -30, 500, 54, 96, 48, 76, hazy(0.34), 1) +
    at(PALM.x, 262, palmTrunk(262 - PALM.y, hazy(0.12))) +
    `<rect y="190" width="480" height="70" fill="${linear([[0, L.haze, 0], [1, L.haze, 0.35]], [0, 0, 0, 1])}"/>` +
    trees(250, 7, 36, hazy(0.08), { size: 6, count: 380, blossom: ritu === 'grishma' ? '#f2502c' : ritu === 'vasant' ? '#f49ac0' : undefined })
  );
};
