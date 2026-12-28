/** Backdrops, sky and water. */
import { across, at, blur, clip, contact, leaf, linear, lit, mix, n, radial, rng, shade, times } from '../kit.mjs';
import { sprite } from './sprite.mjs';

const W = 320;
const H = 220;
const FLOOR = 184;
const full = [0, 0, W, H];

/** Terrace tiles running away from the reader, with a low wall behind. */
const terrace = (wall, tile, { rail = true } = {}) => {
  const q = rng(4);
  const vanish = 160;
  return (
    (rail
      ? `<path d="M0 146H320V${FLOOR}H0Z" fill="${across([[0, lit(wall, 0.25)], [1, shade(wall, 0.12)]], [0, 146, 0, FLOOR])}"/>` +
        `<path d="M0 139H320V148H0Z" fill="${across([[0, lit(wall, 0.6)], [1, wall]], [0, 139, 0, 148])}"/><path d="M0 148H320V152H0Z" fill="${shade(wall, 0.4)}" opacity="0.25"/>` +
        times(22, () => `<ellipse cx="${n(q(0, W))}" cy="${n(q(154, 180))}" rx="${n(q(6, 26))}" ry="${n(q(2, 6))}" fill="${q() > 0.5 ? lit(wall, 0.4) : shade(wall, 0.2)}" opacity="0.22"/>`)
      : '') +
    `<path d="M0 ${FLOOR}H${W}V${H}H0Z" fill="${across([[0, shade(tile, 0.12)], [0.3, tile], [1, lit(tile, 0.18)]], [0, FLOOR, 0, H])}"/>` +
    `<g stroke="${shade(tile, 0.3)}" stroke-width="0.9" opacity="0.4">` +
    times(15, (i) => { const x = -160 + i * 46; return `<path d="M${n(vanish + (x - vanish) * 0.62)} ${FLOOR}L${x} ${H}"/>`; }) +
    `<path d="M0 194H320M0 207H320"/></g>` +
    `<path d="M0 ${FLOOR}H${W}V${FLOOR + 5}H0Z" fill="${shade(tile, 0.45)}" opacity="0.25"/>`
  );
};

/** Far foliage, out of focus. */
const haze = (seed, colour, y, size, count = 18) => {
  const q = rng(seed);
  return blur(times(count, () => `<ellipse cx="${n(q(-10, W + 10))}" cy="${n(y + q(-12, 14))}" rx="${n(size * q(0.7, 1.4))}" ry="${n(size * q(0.5, 1))}" fill="${mix(colour, q() > 0.5 ? '#ffffff' : '#1f4a3a', q(0, 0.22))}"/>`), 5);
};
const sky = (top, bottom) => `<path d="M0 0H${W}V${H}H0Z" fill="${across([[0, top], [1, bottom]], [0, 0, 0, 160])}"/>`;
const bg = (name, draw, quality = 68) => sprite(`bg-${name}`, full, 2.4, draw, { quality, trim: false });

const wash = (seed, colour) => {
  const q = rng(seed);
  return blur(times(10, () => `<ellipse cx="${n(q(0, W))}" cy="${n(q(0, 130))}" rx="${n(q(30, 80))}" ry="${n(q(12, 30))}" fill="${colour}" opacity="${n(q(0.12, 0.35))}"/>`), 9);
};

bg('day', () => sky('#bfe3ef', '#eef7e6') + wash(3, '#ffffff') + haze(5, '#9cc99a', 140, 26) + terrace('#efd9bd', '#d9a985'));
bg('warm', () => sky('#ffe3b0', '#fff4dc') + wash(8, '#ffffff') + haze(6, '#b9cf96', 142, 26) + terrace('#f2d8b4', '#d9a37c'));
bg('morning', () => sky('#f9cfc0', '#fff1d6') + wash(5, '#fff3d0') + haze(9, '#b6c9a4', 142, 24) + terrace('#efd2bd', '#d8a48a'));
bg('rain', () => sky('#8fa9b6', '#cfdcdc') + wash(12, '#6f8c9b') + haze(5, '#7fa38f', 140, 26) + terrace('#c9c2b2', '#a98c7c') +
  `<g fill="#dcebf0" opacity="0.5"><ellipse cx="60" cy="204" rx="38" ry="5"/><ellipse cx="262" cy="210" rx="46" ry="5"/></g>`);
bg('heat', () => sky('#ffc163', '#ffeab8') + wash(4, '#ffdf8a') + haze(7, '#d8bf7a', 142, 22) + terrace('#f4cf9a', '#dd9c68'));
bg('night', () => sky('#1f3352', '#5d6f8f') + wash(4, '#33507a') +
  times(26, (i) => { const q = rng(i + 40); return `<circle cx="${n(q(8, 312))}" cy="${n(q(6, 110))}" r="${n(q(0.5, 1.3))}" fill="#fff6d8" opacity="${n(q(0.5, 1))}"/>`; }) +
  haze(5, '#35544f', 142, 24) + terrace('#8a8296', '#6b5f72'));
/** For close work: a garden thrown right out of focus. */
bg('close', () => `<path d="M0 0H${W}V${H}H0Z" fill="${linear([[0, '#f3f2d8'], [0.5, '#dbe9cb'], [1, '#b9d5ae']], [0, 0, 1, 1])}"/>` +
  (() => { const q = rng(17); return blur(times(20, () => `<circle cx="${n(q(0, W))}" cy="${n(q(0, H))}" r="${n(q(14, 42))}" fill="${['#ffffff', '#fff3c4', '#9cc78f', '#c8dfb4'][Math.floor(q(0, 4))]}" opacity="${n(q(0.2, 0.5))}"/>`), 7); })());
bg('pale', () => `<path d="M0 0H${W}V${H}H0Z" fill="${linear([[0, '#fdf6e6'], [1, '#f1e2cb']], [0, 0, 1, 1])}"/>` +
  (() => { const q = rng(27); return blur(times(14, () => `<circle cx="${n(q(0, W))}" cy="${n(q(0, H))}" r="${n(q(20, 46))}" fill="${['#ffffff', '#ffe9c4', '#f7d8c4', '#e4ead0'][Math.floor(q(0, 4))]}" opacity="${n(q(0.25, 0.5))}"/>`), 9); })());
/** Do this on the left, not this on the right. */
bg('split', () => {
  const half = (x, top, bottom, wall, tile) => {
    const d = `M${x} 0h160v${H}h-160Z`;
    return `<g clip-path="${clip(d)}">` + sky(top, bottom) + wash(x + 3, '#ffffff') + haze(x + 5, mix(wall, '#8fbf8a', x ? 0.1 : 0.8), 142, 24) + terrace(wall, tile) + '</g>';
  };
  return half(0, '#c9ead6', '#f0f8e4', '#dfe3bd', '#c4b487') + half(160, '#f6cdbb', '#fdebdc', '#eec7ae', '#d1907a') +
    `<path d="M158.6 0h2.8v${H}h-2.8Z" fill="#fffaf0"/>`;
});
/** Looking straight down into a pot. */
sprite('pot-above', [-110, -110, 220, 220], 2.4, () => {
  const q = rng(6);
  return contact(4, 6, 106, 104, 0.6) +
    `<circle r="96" fill="${linear([[0, '#f3a57b'], [0.5, '#cf6a43'], [1, '#8a3b28']])}"/><circle r="86" fill="#6b2c1d"/><circle cy="1" r="84" fill="${radial([[0, '#7a583d'], [0.75, '#5a3e2a'], [1, '#2f1e15']])}"/>` +
    times(420, (i) => { const a = q(0, 6.283); const d = Math.sqrt(q()) * 80; return `<ellipse cx="${n(Math.cos(a) * d)}" cy="${n(Math.sin(a) * d)}" rx="${n(q(0.8, 2.6))}" ry="${n(q(0.6, 1.9))}" fill="${['#8a6244', '#38241a', '#a98660', '#573a27'][i % 4]}"/>`; });
}, { quality: 68 });

/* --------------------------------------------------------------- weather ---- */

sprite('sun', [-50, -50, 100, 100], 2.4, () =>
  `<circle r="48" fill="${radial([[0, '#ffe08a', 0.9], [0.45, '#ffd061', 0.45], [1, '#ffd061', 0]])}"/>` +
  times(12, (i) => at(0, 0, `<path d="M-3.4 -24Q0 ${i % 2 ? -34 : -39} 3.4 -24Z" fill="${linear([[0, '#ffdf7a'], [1, '#f6a821']])}"/>`, { a: i * 30 })) +
  `<circle r="20" fill="${radial([[0, '#fff6cf'], [0.55, '#ffd35c'], [1, '#f39a1e']], [0.38, 0.34, 0.68])}"/>`);
sprite('moon', [-30, -30, 60, 60], 2.4, () =>
  `<circle r="28" fill="${radial([[0, '#fff3c8', 0.5], [1, '#fff3c8', 0]])}"/><path d="M4 -15A16 16 0 1 0 15 7A13 13 0 0 1 4 -15Z" fill="${linear([[0, '#fffbe6'], [1, '#e9cf86']])}"/>`);
const cloud = (light, body, dark) =>
  `<path d="M-40 14C-52 12 -50 -4 -37 -4C-36 -17 -18 -21 -11 -12C-5 -26 18 -24 20 -9C33 -15 48 -4 43 7C41 13 35 14 29 14Z" fill="${linear([[0, light], [0.6, body], [1, dark]], [0.2, 0, 0.5, 1])}"/>` +
  `<path d="M-32 0C-28 -11 -18 -13 -12 -6M-6 -8C0 -20 14 -18 16 -6" stroke="${light}" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.7"/>`;
sprite('cloud', [-54, -28, 102, 46], 2.4, () => cloud('#ffffff', '#f3f8f8', '#c6dbe2'), { quality: 70 });
sprite('raincloud', [-54, -28, 102, 46], 2.4, () => cloud('#c5d3d8', '#8ba2ad', '#58707e'), { quality: 70 });

/* ----------------------------------------------------------------- water ---- */

sprite('drop', [-8, -12, 16, 22], 5, () =>
  `<path d="M0 -10C4.6 -3.4 6.4 0 6.4 3.4A6.4 6.4 0 0 1 -6.4 3.4C-6.4 0 -4.6 -3.4 0 -10Z" fill="${linear([[0, '#d9f2fa'], [0.5, '#63b6d6'], [1, '#2b7ea8']], [0.2, 0, 0.8, 1])}"/><path d="M-3.4 1.5Q-3.4 5.6 0 6.6" stroke="#fff" stroke-width="1.4" fill="none" stroke-linecap="round" opacity="0.85"/>`);
sprite('puddle', [-60, -12, 120, 24], 2.4, () =>
  `<path d="M-52 1C-46 -8 -22 -5 -6 -8C16 -11 48 -7 53 0C48 9 20 6 4 8C-18 11 -48 9 -52 1Z" fill="${linear([[0, '#d8eff5'], [0.6, '#8ec8dc'], [1, '#5aa5c2']], [0, 0, 0.4, 1])}" opacity="0.92"/><path d="M-34 -1Q-14 -4 4 -3M12 3Q26 4 36 1" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" opacity="0.8"/>`);
sprite('leaves-shade', [0, 0, 150, 90], 2.2, () => {
  const q = rng(14);
  return times(44, () => { const x = q(0, 140); return at(x, q(-8, 46 - x * 0.12), leaf({ l: q(20, 32), w: q(11, 17), c: mix('#2f7d46', '#6fb35c', q()), gloss: 0.3 }), { a: q(120, 240) }); });
});
