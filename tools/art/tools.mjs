/**
 * Garden tools, each centred on the origin and within about ±100. They come
 * without a background, so the shop and the lessons can both use them.
 */
import { across, at, contact, grain, linear, lit, mix, n, radial, rng, shade, times } from './kit.mjs';

const STEEL = ['#f7fafb', '#c3ced5', '#8fa0ab', '#5f717d'];

const steel = (x0, x1, y0 = 0, y1 = 0) =>
  across([[0, STEEL[2]], [0.18, STEEL[0]], [0.42, STEEL[1]], [0.7, STEEL[2]], [0.88, STEEL[3]], [1, STEEL[2]]], [x0, y0, x1, y1]);

/** An ash handle, hanging from the origin: turned, waxed, with a brass ferrule. */
const handle = (l, w, c = '#c98e55', seed = 2) => {
  const q = rng(seed);
  const h = w / 2;
  const d = `M${-h * 0.72} 0C${-h * 0.8} ${l * 0.16} ${-h * 1.25} ${l * 0.3} ${-h * 1.05} ${l * 0.52}C${-h * 0.92} ${l * 0.7} ${-h * 1.3} ${l * 0.86} ${-h * 0.95} ${l * 0.97}Q0 ${l * 1.05} ${h * 0.95} ${l * 0.97}C${h * 1.3} ${l * 0.86} ${h * 0.92} ${l * 0.7} ${h * 1.05} ${l * 0.52}C${h * 1.25} ${l * 0.3} ${h * 0.8} ${l * 0.16} ${h * 0.72} 0Z`;
  return (
    `<path d="${d}" fill="${across([[0, shade(c, 0.12)], [0.22, lit(c, 0.5)], [0.5, c], [0.85, shade(c, 0.32)], [1, shade(c, 0.2)]], [-h * 1.2, 0, h * 1.2, 0])}"/>` +
    grain(d, { scale: 0.22, stretch: 0.12, opacity: 0.24, colour: '#5c2f14', seed }) +
    times(9, () => {
      const x = q(-h * 0.75, h * 0.75);
      return `<path d="M${n(x)} ${n(l * q(0.05, 0.3))}q${n(q(-1.5, 1.5))} ${n(l * 0.2)} ${n(q(-0.8, 0.8))} ${n(l * q(0.3, 0.6))}" stroke="${shade(c, 0.4)}" stroke-width="${n(q(0.3, 0.8))}" fill="none" opacity="0.4"/>`;
    }) +
    `<path d="M${-h * 0.5} ${l * 0.1}Q${-h * 0.75} ${l * 0.34} ${-h * 0.62} ${l * 0.86}" stroke="#fff6dc" stroke-width="${n(w * 0.09)}" stroke-linecap="round" fill="none" opacity="0.6"/>` +
    // Leather loop through the end.
    `<path d="M-2 ${l * 0.93}C-18 ${l * 1.08} -12 ${l * 1.24} 1 ${l * 1.22}C13 ${l * 1.2} 14 ${l * 1.05} 2 ${l * 0.93}" stroke="#7a4326" stroke-width="3" fill="none"/><path d="M-2 ${l * 0.93}C-17 ${l * 1.08} -11 ${l * 1.23} 1 ${l * 1.21}" stroke="#b9764a" stroke-width="1" fill="none"/><circle cy="${l * 0.93}" r="3" fill="#4b2817"/>` +
    `<rect x="${-h * 0.82}" y="-13" width="${w * 0.82}" height="17" rx="1.5" fill="${across([[0, '#8a5f1d'], [0.25, '#ffe7a0'], [0.5, '#d9a441'], [1, '#7c5215']], [-h * 0.82, 0, h * 0.82, 0])}"/>` +
    `<path d="M${-h * 0.82} -8.500H${h * 0.82}M${-h * 0.82} -0.5H${h * 0.82}" stroke="#6b4511" stroke-width="0.8" opacity="0.6"/>`
  );
};

const dirt = (seed, count, place) => {
  const q = rng(seed);
  return times(count, () => {
    const [x, y] = place(q);
    return `<circle cx="${n(x)}" cy="${n(y)}" r="${n(q(0.5, 2.4))}" fill="${mix('#4a3020', '#8a6040', q())}" opacity="${n(q(0.6, 1))}"/>`;
  });
};

export const trowel = () =>
  at(2, 8, (() => {
    const blade = 'M-6 -26C-20 -32 -24 -48 -23 -66C-22 -88 -10 -104 0 -112C10 -104 22 -88 23 -66C24 -48 20 -32 6 -26Z';
    return (
      `<path d="M-4 -30Q-6 -14 -3.5 0H3.500Q6 -14 4 -30Z" fill="${steel(-6, 6)}"/>` +
      `<path d="${blade}" fill="${steel(-26, 26, -10, 10)}"/>` +
      `<path d="M0 -112C10 -104 22 -88 23 -66C24 -48 20 -32 6 -26L0 -30Q6 -64 0 -112Z" fill="#40525e" opacity="0.32"/>` +
      '<path d="M0 -104Q4 -62 0 -30" stroke="#fff" stroke-width="1.6" fill="none" opacity="0.7"/><path d="M-17 -48Q-20 -76 -6 -98" stroke="#fff" stroke-width="2.4" stroke-linecap="round" fill="none" opacity="0.75"/>' +
      times(4, (i) => `<path d="M10 ${-44 - i * 9}h${i % 2 ? 4 : 7}" stroke="#4a5c68" stroke-width="1"/>`) +
      dirt(3, 46, (q) => { const t = q(); return [q(-1, 1) * (2 + 20 * t), -110 + 32 * t + q(-2, 5)]; }) +
      handle(84, 23)
    );
  })(), { a: 38 });

export const handFork = () =>
  at(2, 8, (() => {
    const tine = (x, bend) => {
      const d = `M${x * 0.45 - 4} -34C${x - 5 + bend} -48 ${x - 4.5} -60 ${x - 3.6} -84L${x} -110L${x + 3.6} -84C${x + 4.5} -60 ${x + 5 + bend} -48 ${x * 0.45 + 4} -34Z`;
      return `<path d="${d}" fill="${steel(x - 5, x + 5)}"/><path d="M${x - 1.5} -62L${x - 0.8} -98" stroke="#fff" stroke-width="1.2" opacity="0.8"/>`;
    };
    return (
      `<path d="M-4 -36Q-6 -14 -3.5 0H3.500Q6 -14 4 -36Z" fill="${steel(-6, 6)}"/>` +
      tine(-17, -2) + tine(17, 2) + tine(0, 0) +
      `<path d="M-11 -34Q0 -46 11 -34Q8 -26 0 -26Q-8 -26 -11 -34Z" fill="${steel(-11, 11)}"/>` +
      dirt(5, 40, (q) => [[-17, 0, 17][Math.floor(q(0, 3))] + q(-3, 3), q(-106, -80)]) +
      handle(84, 23, '#c07f4a', 6)
    );
  })(), { a: -36 });

/**
 * In two halves, which open about the pivot at (0, 6). The first half is the one
 * behind. `secateurs` puts them together.
 */
export const secateurHalves = () => {
  const grip = (s, c) => {
    const d = `M${s * 3} 4C${s * 10} 16 ${s * 27} 36 ${s * 29} 62C${s * 30} 80 ${s * 24} 96 ${s * 16} 101C${s * 9} 101 ${s * 9} 93 ${s * 12} 84C${s * 17} 66 ${s * 11} 46 ${s * -4} 20Z`;
    return (
      `<path d="${d}" fill="${across([[0, s < 0 ? lit(c, 0.35) : c], [0.4, s < 0 ? c : lit(c, 0.28)], [1, shade(c, 0.36)]], [Math.min(0, s * 30), 0, Math.max(0, s * 30), 0])}"/>` +
      `<path d="M${s * 20} 36Q${s * 27} 56 ${s * 24} 78" stroke="#ffe3d6" stroke-width="2.6" stroke-linecap="round" fill="none" opacity="0.65"/>` +
      times(7, (i) => `<path d="M${s * (16 + i * 0.4)} ${52 + i * 5.6}l${s * 6} ${-1.6}" stroke="${shade(c, 0.45)}" stroke-width="1.3" stroke-linecap="round" opacity="0.65"/>`)
    );
  };
  return {
    behind:
    grip(1, '#d8402f') +
    // The hooked anvil blade, behind.
    `<path d="M-9 8C-17 -8 -28 -22 -29 -44C-29 -56 -23 -66 -14 -71C-19 -58 -18 -46 -9 -34C-3 -26 6 -14 8 2Z" fill="${across([[0, '#6d7f8a'], [0.4, '#aab8c0'], [1, '#56676f']], [-30, 0, 8, 0])}"/>`,
    front:
    grip(-1, '#e24a35') +
    // The cutting blade: a dark bevel under a bright edge.
    `<path d="M10 9C17 -6 22 -30 13 -57C8 -72 -3 -86 -13 -95C-16 -74 -14 -44 -5 -18C-3 -8 -4 0 -7 6Z" fill="${across([[0, '#e9eff2'], [0.3, '#b4c1c9'], [0.62, '#f4f8fa'], [1, '#7e909b']], [-14, -40, 20, -30])}"/>` +
    '<path d="M-13 -95C-16 -74 -14 -44 -5 -18L-1 -20C-9 -44 -11 -72 -13 -95Z" fill="#fff"/><path d="M12 -8C17 -26 16 -42 10 -57" stroke="#fff" stroke-width="1.8" fill="none" opacity="0.7" stroke-linecap="round"/>' +
    `<circle r="12" cy="6" fill="${radial([[0, '#f4f7f8'], [0.6, '#a5b3bb'], [1, '#566770']], [0.35, 0.3, 0.8])}"/><circle r="6.5" cy="6" fill="${radial([[0, '#ffe9a8'], [0.6, '#d5a03c'], [1, '#855c18']], [0.35, 0.3, 0.8])}"/><path d="M-3.5 8.5L3.5 3.5" stroke="#5f400e" stroke-width="1.6"/>`,
    spring:
    // Volute spring between the grips.
    times(6, (i) => `<ellipse cx="0" cy="${31 + i * 4.4}" rx="${7.5 - i * 0.5}" ry="2.5" fill="none" stroke="${i % 2 ? '#8a9aa4' : '#dbe3e7'}" stroke-width="1.8"/>`) +
    '<path d="M12 74Q0 84 -12 74" stroke="#3b2a28" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M12 73Q0 82.5 -12 73" stroke="#8a6a60" stroke-width="0.9" fill="none"/>',
  };
};

export const secateurs = () => {
  const { behind, front, spring } = secateurHalves();
  return at(0, 6, behind + spring + front, { a: 24 });
};

/** Origin at the middle of the body; the spout points left. */
export const wateringCan = ({ shadow = true, c = '#2f8f86' } = {}) => {
  const q = rng(8);
  const body = 'M-30 -30L-36 52Q-36 62 4 62Q44 62 44 52L38 -30Q38 -39 4 -39Q-30 -39 -30 -30Z';
  return (
    (shadow ? contact(4, 62, 58, 7, 0.4) : '') +
    // Back handle, then the arch over the top.
    `<path d="M40 -20C84 -28 90 34 43 40" stroke="${shade(c, 0.28)}" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M41 -21.500C80 -28 86 28 44 37" stroke="${lit(c, 0.3)}" stroke-width="2" fill="none" stroke-linecap="round"/>` +
    // Spout and brace.
    `<path d="M-32 42L-31 22L-80 -46L-90 -40Z" fill="${across([[0, lit(c, 0.42)], [0.5, c], [1, shade(c, 0.36)]], [-72, -6, -56, -16])}"/>` +
    `<path d="M-31 -18L-67 -28" stroke="${shade(c, 0.22)}" stroke-width="4"/><path d="M-31 -19.200L-67 -29.2" stroke="${lit(c, 0.4)}" stroke-width="1"/>` +
    // Brass rose.
    at(-86, -45, `<path d="M-6 3L-17 -13Q0 -21 17 -13L6 3Z" fill="${across([[0, '#ffe9a6'], [0.45, '#d9a441'], [1, '#7c5215']], [-17, 0, 17, 0])}"/><ellipse cy="-13" rx="17" ry="5" fill="${linear([[0, '#fff1bf'], [1, '#c08a2c']])}"/>${times(15, (i) => `<circle cx="${n(-12 + (i % 5) * 6 + (Math.floor(i / 5) === 1 ? 0 : 1))}" cy="${n(-15.4 + Math.floor(i / 5) * 2.4)}" r="0.8" fill="#5f400e"/>`)}`, { a: -36 }) +
    `<path d="${body}" fill="${across([[0, shade(c, 0.12)], [0.16, lit(c, 0.55)], [0.34, lit(c, 0.12)], [0.62, c], [1, shade(c, 0.45)]], [-36, 0, 44, 0])}"/>` +
    grain(body, { scale: 0.3, opacity: 0.1, colour: '#0c3a36', seed: 5 }) +
    `<path d="M-32.5 0Q4 9 40.5 0M-34.5 28Q4 37 42.5 28" stroke="${shade(c, 0.35)}" stroke-width="2" fill="none"/><path d="M-32.5 -1.6Q4 7.4 40.5 -1.6M-34.5 26.400Q4 35.4 42.5 26.4" stroke="${lit(c, 0.5)}" stroke-width="1" fill="none"/>` +
    // A hand-painted marigold sprig.
    at(4, 17, times(7, (i) => at(0, 0, '<ellipse cy="-5.5" rx="2.8" ry="4" fill="#f7b52c"/>', { a: i * 51.4 })) + '<circle r="3" fill="#d9601f"/>' + [[-14, 3, -70], [14, 3, 70]].map(([x, y, a]) => at(x, y, '<path d="M0 6Q-5 0 0 -7Q5 0 0 6Z" fill="#d6ecc0"/>', { a })).join('')) +
    `<ellipse cx="4" cy="-31" rx="34" ry="8" fill="${shade(c, 0.6)}"/><path d="M-30 -31Q-30 -39 4 -39Q38 -39 38 -31" stroke="${lit(c, 0.5)}" stroke-width="2.4" fill="none"/><path d="M-26 -28Q4 -21 34 -28Q30 -24.5 4 -24Q-22 -24.5 -26 -28Z" fill="#8fd0e2"/>` +
    `<path d="M-24 -33C-18 -78 32 -78 34 -33" stroke="${shade(c, 0.15)}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M-22.5 -35C-16 -74 28 -76 32 -40" stroke="${lit(c, 0.45)}" stroke-width="1.8" fill="none" stroke-linecap="round"/>` +
    times(6, () => `<circle cx="${n(q(-26, 32))}" cy="${n(q(38, 54))}" r="${n(q(0.8, 2))}" fill="#dff4f4" opacity="0.8"/>`)
  );
};

export const sprayer = ({ shadow = true } = {}) => {
  const c = '#6cbf6a';
  const body = 'M-22 -14C-40 -4 -42 12 -41 30L-38 78Q-37 88 0 88Q37 88 38 78L41 30C42 12 40 -4 22 -14L15 -30H-15Z';
  const water = 'M-40.5 26Q-20 31 0 26T40.5 26L38 78Q37 86 0 86Q-37 86 -38 78Z';
  return (
    (shadow ? contact(0, 88, 48, 6, 0.38) : '') +
    `<path d="${body}" fill="${across([[0, '#a9cdb8', 0.95], [0.18, '#f4fff5', 0.95], [0.5, '#cfe9d6', 0.9], [1, '#7fae95', 0.95]], [-41, 0, 41, 0])}"/>` +
    `<path d="${water}" fill="${across([[0, '#5aa8b8'], [0.22, '#c4ecf0'], [0.55, '#7cc6d0'], [1, '#3c8798']], [-41, 0, 41, 0])}" opacity="0.92"/>` +
    '<path d="M-40.5 26Q-20 31 0 26T40.5 26Q20 21.5 0 25T-40.5 26Z" fill="#e6fafb"/>' +
    '<path d="M3 -28Q7 30 -4 80" stroke="#f6fbf7" stroke-width="3" fill="none" opacity="0.85"/><path d="M4.5 -28Q8.5 30 -2.5 80" stroke="#76a79a" stroke-width="0.8" fill="none"/>' +
    `<path d="M-15 40H22Q24 40 24 42V66Q24 68 22 68H-15Q-17 68 -17 66V42Q-17 40 -15 40Z" fill="#fff8e8"/>${at(3.5, 61, '<path d="M0 4C-12 -2 -9 -14 0 -18C9 -14 12 -2 0 4Z" fill="#5fae5c"/><path d="M0 4V-15M0 -3l-5 -4M0 -3l5 -4" stroke="#dff2cf" stroke-width="1" fill="none"/>')}` +
    '<path d="M-31 -2Q-36 14 -33 62" stroke="#fff" stroke-width="4.4" stroke-linecap="round" fill="none" opacity="0.75"/><path d="M33 8Q36 30 33 66" stroke="#fff" stroke-width="1.5" stroke-linecap="round" fill="none" opacity="0.5"/>' +
    times(8, (i) => `<circle cx="${[-24, 14, 28, -10, 20, -28, 6, 30][i]}" cy="${[34, 34, 46, 74, 76, 58, 80, 60][i]}" r="${1 + (i % 3) * 0.6}" fill="#eafcff" opacity="0.8"/>`) +
    // Collar, pump head, trigger.
    `<rect x="-19" y="-42" width="38" height="15" rx="3" fill="${across([[0, shade(c, 0.1)], [0.25, lit(c, 0.5)], [0.6, c], [1, shade(c, 0.42)]], [-19, 0, 19, 0])}"/>${times(9, (i) => `<path d="M${-15 + i * 3.75} -41V-28" stroke="${shade(c, 0.4)}" stroke-width="0.9" opacity="0.6"/>`)}` +
    `<path d="M-9 -42V-56H11V-42Z" fill="${across([[0, '#eef2ee'], [1, '#9fb0a6']], [-9, 0, 11, 0])}"/>` +
    `<path d="M-46 -76Q-46 -82 -38 -82L18 -88Q36 -89 41 -74Q43 -62 34 -55H-12Q-24 -56 -28 -66L-46 -68Z" fill="${linear([[0, lit(c, 0.5)], [0.45, c], [1, shade(c, 0.34)]], [0.2, 0, 0.5, 1])}"/>` +
    `<path d="M-20 -58C-32 -50 -32 -34 -38 -25Q-34 -21 -30 -25C-24 -36 -22 -46 -8 -55Z" fill="${across([[0, '#ffb35c'], [1, '#c9601c']], [-38, 0, -10, 0])}"/>` +
    `<rect x="-54" y="-80" width="10" height="14" rx="2" fill="${linear([[0, '#ffc277'], [1, '#c9601c']], [0, 0, 0, 1])}"/><circle cx="-54" cy="-73" r="1.7" fill="#5a2b10"/>` +
    '<path d="M-34 -78L16 -84" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity="0.6"/>' +
    // Mist, finer as it spreads.
    (() => { const q = rng(4); return times(54, () => { const t = q(); return `<circle cx="${n(-60 - t * 40)}" cy="${n(-73 + q(-1, 1) * (3 + t * 20))}" r="${n(q(0.6, 1.8))}" fill="#dff5fb" opacity="${n(0.95 - t * 0.5)}"/>`; }); })()
  );
};

/** A pair of cotton gloves with dipped palms. */
export const gloves = () => {
  const one = (c, dip, seed) => {
    const q = rng(seed);
    const hand = 'M-22 62C-24 40 -30 26 -30 6C-31 -14 -30 -34 -27 -50C-25 -58 -16 -58 -15 -50L-14 -22L-13 -64C-12 -73 -2 -73 -1 -64L0 -24L3 -60C4 -68 14 -67 13 -58L12 -20L17 -42C19 -50 28 -47 26 -39C23 -20 23 -8 25 0L38 -16C43 -22 52 -16 47 -8C40 6 34 24 24 40L22 62Z';
    return (
      `<path d="${hand}" fill="${across([[0, lit(c, 0.45)], [0.5, c], [1, shade(c, 0.3)]], [-30, -20, 44, 10])}"/>` +
      `<path d="M-30 -4C-31 -20 -30 -36 -27 -50C-25 -58 -16 -58 -15 -50L-14 -22L-13 -64C-12 -73 -2 -73 -1 -64L0 -24L3 -60C4 -68 14 -67 13 -58L12 -20L17 -42C19 -50 28 -47 26 -39C23 -20 23 -8 25 0L38 -16C43 -22 52 -16 47 -8C44 -1 41 6 37 14Q22 4 12 14Q-2 24 -14 12Q-24 4 -30 8Z" fill="${across([[0, lit(dip, 0.4)], [0.5, dip], [1, shade(dip, 0.32)]], [-30, -30, 44, 10])}"/>` +
      '<path d="M-25 -46V-8M-10 -60L-9 -18M6 -56L5 -18M21 -38L18 -10" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity="0.35" fill="none"/>' +
      `<path d="M-14 -22L-13 -8M0 -24V-8M12 -20L11 -6M25 0L22 10" stroke="${shade(dip, 0.45)}" stroke-width="1.6" stroke-linecap="round" fill="none"/>` +
      // Knitted cuff.
      `<path d="M-24 58Q0 64 24 58L26 90Q0 97 -26 90Z" fill="${across([[0, lit('#f2dfc0', 0.4)], [0.5, '#ecd3a8'], [1, '#b99a6c']], [-26, 0, 26, 0])}"/>` +
      times(12, (i) => `<path d="M${-22 + i * 4} ${60 + Math.sin((i / 11) * Math.PI) * 3}l${n((i - 5.5) * 0.16)} 31" stroke="#a5845a" stroke-width="1" opacity="0.7"/>`) +
      `<path d="M-25 66Q0 72 25 66M-25.5 71Q0 77 25.5 71" stroke="#d2503a" stroke-width="2" fill="none"/>` +
      times(60, () => `<path d="M${n(q(-20, 20))} ${n(q(22, 56))}v2.2" stroke="${shade(c, 0.3)}" stroke-width="0.7" opacity="0.4"/>`)
    );
  };
  return at(24, 2, one('#f3cf72', '#3f8f63', 3), { a: 16, sx: -1, s: 0.92 }) + at(-22, 4, one('#ffdc83', '#4aa370', 4), { a: -12, s: 0.96 });
};

export const TOOLS = { secateurs, trowel, 'hand-fork': handFork, 'watering-can': wateringCan, sprayer, gloves };
