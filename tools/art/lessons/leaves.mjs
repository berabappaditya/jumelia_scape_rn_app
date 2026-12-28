/**
 * One leaf, large, in each plant's own shape and in each state a grower is asked
 * to recognise. Every pattern exaggerates the single feature that separates it
 * from its look-alikes.
 *
 * The origin is where the leaf meets its stalk; the leaf points up, 180 long.
 */
import { across, blur, clip, linear, lit, mix, n, rng, shade, times } from '../kit.mjs';
import { sprite } from './sprite.mjs';

const L = 180;
const hump = (t, a, b) => Math.sin(Math.PI * t ** a) ** b;
const saw = (t, k) => (t * k) % 1;
/** Half-width along the leaf, 0 at the stalk to 1 at the tip. */
const WIDTH = {
  rose: (t) => 58 * hump(t, 0.86, 0.72) * (1 - 0.075 * saw(t, 17)),
  jasmine: (t) => 62 * hump(t, 0.9, 0.62) * (1 + 0.02 * Math.sin(t * 20)),
  bougainvillea: (t) => 66 * hump(t, 0.62, 0.8) * (1 - 0.12 * t),
  adenium: (t) => 46 * hump(t, 1.55, 0.7) + 5 * (1 - t),
  gerbera: (t) => (13 + 40 * hump(t, 1.25, 0.6)) * (0.88 + 0.15 * Math.sin(t * Math.PI * 9 - 0.9)) * Math.min(1, Math.sqrt((1 - t) * 2.6), 0.35 + t * 3),
};
const GREEN = { rose: '#2f8a48', jasmine: '#2a934e', bougainvillea: '#46944a', adenium: '#33894b', gerbera: '#43904a' };

const side = (w, s) => Array.from({ length: 86 }, (_, i) => { const t = i / 85; return [s * w(t), -L * t]; });
const line = (pts) => pts.map(([x, y]) => `${n(x)} ${n(y)}`).join('L');

const PAIRS = 7;
/** Side veins, as one path; `reach` is how close they run to the edge. */
const veins = (w, reach = 0.9) =>
  times(PAIRS, (i) => {
    const t = 0.08 + i * 0.118;
    const out = Math.min(0.97, t + 0.14);
    return [-1, 1].map((s) => `M0 ${n(-L * t)}Q${n(s * w(out) * reach * 0.55)} ${n(-L * (t + 0.03))} ${n(s * w(out) * reach)} ${n(-L * out)}`).join('');
  });

export const bigLeaf = (kind, state = 'healthy', seed = 3) => {
  const q = rng(seed);
  const w = WIDTH[kind];
  const green = GREEN[kind];
  const body = { healthy: green, new: '#eadf8c', old: '#e3c64f', edge: green, spots: green, mildew: mix(green, '#7f9c7c', 0.3), stipple: '#93a862', chewed: green, under: '#a3c08b' }[state];
  const [left, right] = [side(w, -1), side(w, 1)];
  const outline = `M${line(left)}L${line([...right].reverse())}Z`;
  const vein = veins(w);
  const rib = `M0 0L0 ${-L * 0.97}`;
  const spot = () => { const t = q(0.1, 0.9); return [q(-0.86, 0.86) * w(t), -L * t]; };
  let bites = '';
  if (state === 'chewed') {
    bites = [[0.42, 1, 20], [0.62, 1, 15], [0.35, -1, 14], [0.72, -1, 21], [0.95, 0.4, 15]].map(([t, s, r]) => {
      const x = s * w(t) * 1.02;
      return times(5, (i) => `<circle cx="${n(x - s * i * 2.6 + q(-2, 2))}" cy="${n(-L * t + (i - 2) * r * 0.5)}" r="${n(r * q(0.45, 0.62))}"/>`);
    }).join('') + '<ellipse cx="15" cy="-52" rx="8" ry="11"/><ellipse cx="-20" cy="-92" rx="7" ry="9"/>';
  }
  const mask = bites && `<mask id="bites" maskUnits="userSpaceOnUse" x="-100" y="-200" width="200" height="220"><rect x="-100" y="-200" width="200" height="220" fill="#fff"/><g fill="#000">${bites}</g></mask>`;

  const pattern = {
    // Young leaf short of iron: pale all over, every vein still a crisp green.
    new: () => blur(`<path d="${vein}${rib}" stroke="#58a04c" stroke-width="7" fill="none" opacity="0.75"/>`, 1.6),
    // Old leaf short of magnesium: a green wedge at the base, yellow from the edges in.
    old: () => blur(`<path d="M0 6L-34 -26L-20 -84L0 -150L20 -84L34 -26Z" fill="#3f8f45" opacity="0.92"/><path d="${veins(w, 0.62)}${rib}" stroke="#3f8f45" stroke-width="9" fill="none" opacity="0.85"/>`, 4.5),
    edge: () =>
      blur(`<path d="${outline}" stroke="#e8cf5a" stroke-width="40" fill="none"/>`, 4) + blur(`<path d="${outline}" stroke="#b5793a" stroke-width="22" fill="none"/>`, 1.8) +
      `<path d="${outline}" stroke="#7a4522" stroke-width="9" fill="none" stroke-dasharray="17 3 9 2"/>` + blur(`<path d="M-60 ${-L}H60V${-L * 0.84}Q0 ${-L * 0.74} -60 ${-L * 0.84}Z" fill="#9a5f2d"/>`, 2.4),
    spots: () => times(16, (i) => {
      // Placed in rows, or chance would pile them on the midrib.
      const t = 0.14 + 0.045 * i;
      const [x, y] = [((i * 0.62) % 1.6 - 0.8) * w(t), -L * t];
      const r = q(3.4, 10) * (i > 9 ? 0.5 : 1);
      return blur(`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r * 1.75)}" fill="#ecd352" opacity="0.95"/>`, 1.6) +
        `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(r)}" ry="${n(r * q(0.8, 1))}" fill="${linear([[0, '#8d5a35'], [1, '#43230f']])}"/><circle cx="${n(x)}" cy="${n(y)}" r="${n(r * 0.42)}" fill="#c9a27a" opacity="0.8"/>`;
    }),
    mildew: () => blur(times(26, () => { const [x, y] = spot(); return `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(q(7, 19))}" ry="${n(q(6, 14))}" fill="#fbfbf4" opacity="${n(q(0.5, 0.85))}"/>`; }), 2.6) +
      times(170, () => { const [x, y] = spot(); return `<circle cx="${n(x)}" cy="${n(y)}" r="${n(q(0.5, 1.7))}" fill="#fff" opacity="0.9"/>`; }),
    stipple: () => blur(`<path d="M0 0V${-L}" stroke="#c39b52" stroke-width="46" opacity="0.5"/>`, 10) +
      times(520, () => { const [x, y] = spot(); return `<circle cx="${n(x)}" cy="${n(y)}" r="${n(q(0.5, 1.35))}" fill="${q() > 0.3 ? '#f8f0c0' : '#c98a4a'}"/>`; }),
  }[state];

  const strong = state === 'new' ? '#3d8a3e' : state === 'old' ? '#4c8f42' : lit(body, 0.55);
  const fine = times(150, () => { const [x, y] = spot(); return `M${n(x)} ${n(y)}l${n(q(-5, 5))} ${n(q(-5, 2))}l${n(q(-4, 4))} ${n(q(-4, 2))}`; });
  const leafBody =
    `<path d="M${line(left)}L0 0Z" fill="${linear([[0, lit(body, 0.4)], [0.5, lit(body, 0.14)], [1, body]], [0, 0, 1, 0.9])}"/>` +
    `<path d="M${line(right)}L0 0Z" fill="${linear([[0, lit(body, 0.05)], [0.55, shade(body, 0.12)], [1, shade(body, 0.3)]], [0, 0, 1, 0.9])}"/>` +
    `<g clip-path="${clip(outline)}">${pattern?.() ?? ''}` +
    `<path d="${fine}" stroke="${shade(body, 0.3)}" stroke-width="0.6" fill="none" opacity="0.28"/>` +
    // Each vein is a groove: a shadow with its lit edge just above.
    `<path d="${vein}${rib}" stroke="${shade(state === 'new' || state === 'old' ? green : body, 0.45)}" stroke-width="2.6" fill="none" opacity="0.32" transform="translate(0.9 1.4)"/>` +
    `<path d="${vein}" stroke="${strong}" stroke-width="${state === 'new' ? 2.6 : 1.7}" fill="none" stroke-linecap="round" opacity="0.92"/><path d="${rib}" stroke="${strong}" stroke-width="3.8" fill="none"/>` +
    (state === 'mildew' || state === 'under' ? '' : blur(`<path d="M${n(-w(0.4) * 0.62)} ${-L * 0.24}Q${n(-w(0.5) * 0.86)} ${-L * 0.5} ${n(-w(0.72) * 0.55)} ${-L * 0.76}" stroke="#fffde6" stroke-width="9" fill="none" stroke-linecap="round" opacity="0.4"/>`, 2)) + '</g>';
  return (
    (mask ? '' : blur(`<path d="${outline}" transform="translate(4 7)" fill="#1c2a3a" opacity="0.24"/>`, 4)) +
    `<path d="M0 32Q-3 14 0 -4" stroke="${shade(green, 0.15)}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M-1.4 32Q-4.4 14 -1.4 -4" stroke="${lit(green, 0.4)}" stroke-width="2" fill="none" stroke-linecap="round"/>` +
    (mask ? `<defs>${mask}</defs><g mask="url(#bites)">${leafBody}</g>` + `<g fill="none" stroke="#a5753c" stroke-width="1.4" opacity="0.7" clip-path="${clip(outline)}">${bites.match(/<ellipse[^>]*>/g).join('')}</g>` : leafBody)
  );
};

const want = {
  rose: ['new', 'edge', 'stipple'],
  gerbera: ['healthy', 'new', 'mildew', 'stipple', 'under'],
  jasmine: ['new', 'spots', 'stipple'],
  adenium: ['spots', 'stipple', 'chewed'],
  bougainvillea: ['healthy', 'new', 'old', 'edge', 'spots', 'stipple', 'chewed'],
};
for (const [kind, states] of Object.entries(want))
  for (const state of states) sprite(`leaf-${kind}-${state}`, [-90, -200, 180, 246], 2.1, () => bigLeaf(kind, state), { quality: 68 });
