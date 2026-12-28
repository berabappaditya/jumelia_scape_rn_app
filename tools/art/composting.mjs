/**
 * The compost stage, drawn at 320 × 200: vessels cut away to show what happens
 * inside, the materials that fill them, tools, covers and sky.
 *
 * A vessel is two layers. Materials are stacked between them, so any recipe can
 * be shown without a new drawing. The opening is `WINDOW`; the front layer hides
 * the corners where a square block of material meets its tapering sides.
 */
import { across, at, blur, contact, dropShadow, grain, leaf, linear, lit, mix, n, radial, rng, shade, times } from './kit.mjs';
import { LARDER } from './larder.mjs';

export const WINDOW = { x: 98, y: 72, w: 124, h: 102 };
const HOLE = 'M98 72H222L217 166Q216 174 208 174H112Q104 174 103 166Z';
const SHELL = 'M88 66H232L225 176Q224 186 213 186H107Q96 186 95 176Z';

/** Soft light on a wall, leaf shadows across it, and a tiled terrace floor. */
export const stage = () => {
  const q = rng(14);
  return (
    `<circle cx="150" cy="92" r="128" fill="${radial([[0, '#fff', 0.85], [0.55, '#fff', 0.45], [1, '#fff', 0]])}"/>` +
    blur(times(17, () => at(q(214, 330), q(-10, 74), leaf({ l: q(28, 44), w: q(10, 17), c: '#4c6a4a', veins: 0, gloss: 0 }), { a: q(120, 250) })), 3.4).replace('<g ', '<g opacity="0.13" ') +
    `<path d="M0 172H320V200H0Z" fill="${linear([[0, '#e2b48c'], [1, '#cc9368']], [0, 0, 0, 1])}"/>` +
    times(17, (i) => `<path d="M${n(160 + (i - 8) * 26)} 172L${n(160 + (i - 8) * 40)} 200" stroke="#a8704c" stroke-width="1" opacity="0.5"/>`) + '<path d="M0 183H320" stroke="#a8704c" stroke-width="1" opacity="0.5"/>' +
    grain('M0 172H320V200H0Z', { opacity: 0.14 }) +
    `<path d="M0 171H320V175H0Z" fill="${linear([[0, '#7a4a30', 0.35], [1, '#7a4a30', 0]], [0, 0, 0, 1])}"/>`
  );
};

/* --------------------------------------------------------------- vessels ---- */

const bricks = () => [[106, 184], [182, 184]].map(([x, y]) =>
  `<rect x="${x}" y="${y}" width="32" height="10" rx="1.4" fill="${linear([[0, '#d9795a'], [1, '#9b4429']], [0, 0, 0.3, 1])}"/>` + grain(`M${x} ${y}h32v10h-32Z`, { opacity: 0.26 })).join('');

export const VESSEL = {
  bin: { c: '#4d8f6b', inner: '#dfeadf' },
  crate: { c: '#b9743f', inner: '#f1e2cb' },
  drum: { c: '#3f7fa8', inner: '#dfeaf0' },
};

export const vesselBack = (kind) => {
  const { inner } = VESSEL[kind];
  return (
    contact(160, 193, 88, 8, 0.42) + (kind === 'drum' ? '' : bricks()) +
    `<path d="${SHELL}" fill="${shade(VESSEL[kind].c, 0.35)}"/>` +
    `<path d="${HOLE}" fill="${across([[0, shade(inner, 0.32)], [0.16, shade(inner, 0.08)], [0.55, inner], [1, shade(inner, 0.22)]], [98, 0, 222, 0])}"/>` +
    `<path d="${HOLE}" fill="${linear([[0, '#1d2a2a', 0.4], [0.3, '#1d2a2a', 0]], [0, 0, 0, 1])}"/>` +
    (kind === 'crate' ? times(3, (i) => `<rect x="98" y="${88 + i * 27}" width="124" height="15" fill="#c99561" opacity="0.55"/>`) : '')
  );
};

export const vesselFront = (kind) => {
  const { c } = VESSEL[kind];
  const q = rng(6);
  const skin = `${SHELL}${HOLE}`;
  const body =
    `<path fill-rule="evenodd" d="${skin}" fill="${across([[0, shade(c, 0.18)], [0.05, lit(c, 0.45)], [0.09, c], [0.9, c], [0.94, shade(c, 0.12)], [1, shade(c, 0.45)]], [88, 0, 232, 0])}"/>` +
    // The cut edge: bright where it faces the light, dark inside the lip.
    `<path d="${HOLE}" fill="none" stroke="${lit(c, 0.55)}" stroke-width="1.6"/>` +
    `<path d="M99.5 74L104.5 166Q105.5 172.5 112 172.5" fill="none" stroke="#10201c" stroke-width="3" opacity="0.28"/>`;
  const rim = (h, y) =>
    `<rect x="82" y="${y}" width="156" height="${h}" rx="${h / 2}" fill="${linear([[0, lit(c, 0.5)], [0.4, c], [1, shade(c, 0.4)]], [0, 0, 0, 1])}"/><path d="M90 ${y + 2.4}H216" stroke="#fff" stroke-width="1.2" stroke-linecap="round" opacity="0.55"/><path d="M94 ${y + h}H226V${y + h + 5}H94Z" fill="${linear([[0, '#0e1c1c', 0.4], [1, '#0e1c1c', 0]], [0, 0, 0, 1])}"/>`;
  if (kind === 'crate') {
    const plank = (y, h, seed) => {
      const d = `M${90 + (y - 66) * 0.06} ${y}H${230 - (y - 66) * 0.06}V${y + h}H${90 + (y + h - 66) * 0.06}Z`;
      const k = mix(c, seed % 2 ? '#d2955a' : '#9c5d30', 0.35);
      return `<path d="${d}" fill="${linear([[0, lit(k, 0.35)], [0.3, k], [1, shade(k, 0.22)]], [0, 0, 0, 1])}"/>` + grain(d, { scale: 0.05, stretch: 9, opacity: 0.32, colour: '#4d2810', seed }) +
        [96, 224].map((x) => `<circle cx="${x}" cy="${y + h / 2}" r="1.6" fill="#5c5048"/><circle cx="${x - 0.4}" cy="${y + h / 2 - 0.4}" r="0.6" fill="#e8e0d4"/>`).join('');
    };
    // Slats, open to the air on every side.
    return body + plank(98, 6, 2) + plank(124, 6, 3) + plank(150, 6, 4) + plank(174, 13, 5) + plank(60, 13, 1) +
      `<path d="M90 73H230V79H90Z" fill="${linear([[0, '#2a1408', 0.4], [1, '#2a1408', 0]], [0, 0, 0, 1])}"/>`;
  }
  const holes = kind === 'bin'
    ? times(5, (i) => [[93.6 + i * 0.7, 86 + i * 19], [226.4 - i * 0.7, 86 + i * 19]].map(([x, y]) => `<circle cx="${n(x)}" cy="${y}" r="2.3" fill="#1c3a2c"/><path d="M${n(x - 1.8)} ${y + 1.2}A2.3 2.3 0 0 0 ${n(x + 1.8)} ${y + 1.2}" stroke="${lit(c, 0.6)}" stroke-width="0.8" fill="none"/>`).join(''))
    : [88, 158].map((y) => `<path d="M${n(89 + (y - 66) * 0.06)} ${y}h9M${n(231 - (y - 66) * 0.06)} ${y}h-9" stroke="${shade(c, 0.4)}" stroke-width="2.4"/>`).join('') +
      `<path d="M83 74C66 82 70 104 91 100" stroke="#6b7d86" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M83 73C67 81 70 102 91 98.5" stroke="#e4ecef" stroke-width="0.9" fill="none"/>`;
  return body + times(12, () => `<path d="M${n(q(110, 212))} ${n(q(177, 183))}h${n(q(3, 10))}" stroke="${lit(c, 0.35)}" stroke-width="0.7" opacity="0.5"/>`) + holes + rim(12, 61) +
    // A reflection across the window, so it reads as glass.
    `<path d="M108 78L122 78L117 168L111 168Z" fill="#fff" opacity="0.14"/><path d="M127 78L131 78L126 170L122.5 170Z" fill="#fff" opacity="0.12"/>`;
};

/* ------------------------------------------------------------- materials ---- */

const crumbs = (q, count, base, bits, lo, hi) =>
  times(count, (i) => {
    const y = 6 + (i / count) * 102;
    const r = q(lo, hi);
    const c = q() > 0.8 ? bits[Math.floor(q(0, bits.length))] : q() > 0.5 ? lit(base, q(0, 0.3)) : shade(base, q(0, 0.35));
    const x = q(-2, 126);
    return `<ellipse cx="${n(x)}" cy="${n(y + q(-3, 3))}" rx="${n(r)}" ry="${n(r * q(0.5, 0.85))}" fill="${c}" transform="rotate(${n(q(-60, 60))} ${n(x)} ${n(y)})"/>`;
  });
const block = (c) => `<path d="M0 8Q16 3 32 7T64 6T96 8T124 6V110H0Z" fill="${linear([[0, c], [1, shade(c, 0.25)]], [0, 0, 0, 1])}"/>`;
const litter = (q, count, cs, lo, hi) =>
  times(count, (i) => {
    // A third of them make the surface, where bare ground would read as soil.
    const top = i < count / 3;
    const y = top ? 8 + (i / count) * 60 : 12 + (i / count) * 98;
    const c = cs[Math.floor(q(0, cs.length))];
    const l = q(lo, hi);
    return at(q(-10, 134), y + (top ? q(0, 3) : q(-3, 3)), leaf({ l, w: l * q(0.4, 0.62), c, curl: q(-0.2, 0.2), veins: 4, gloss: 0.12 }),
      // Those on top lie flat, or the edge of the picture would slice them off.
      { a: y < 28 ? (q() > 0.5 ? 1 : -1) * q(82, 112) : q(-130, 130) });
  });

/** Each is 124 wide and 110 deep, with its surface at about y = 6. */
export const MATERIAL = {
  dry: () => { const q = rng(21); return block('#7c4a1e') + litter(q, 170, ['#d29a4a', '#b56f2e', '#8d5423', '#e0b266', '#a9582a', '#c98436'], 15, 26); },
  half: () => { const q = rng(22); return block('#4a2f1a') + crumbs(q, 300, '#5f3f24', ['#8a6034', '#2e1c10'], 1.2, 3) + litter(q, 34, ['#8d5a2b', '#6f4523', '#a87338', '#5c3a1e'], 9, 18); },
  scraps: () => {
    const q = rng(23);
    // Nothing here may be on a guide's "keep out" list: no citrus, no cooked food.
    const kinds = ['peel', 'greenLeaf', 'eggshell', 'banana', 'peel', 'greenLeaf'];
    const carrot = '<path d="M-9 -3Q0 -6 10 -1Q12 1 9 2Q0 5 -9 4Z" fill="#ef8234"/><path d="M-6 -3L-5 3M-1 -4L0 4M4 -3L5 3" stroke="#c75f1c" stroke-width="0.8"/>';
    const tomato = '<circle r="6" fill="#dd4a34"/><circle r="4.6" fill="#f38a6a"/><path d="M0 -4V4M-4 0H4" stroke="#dd4a34" stroke-width="1.3"/>';
    return block('#5b4a2a') + litter(q, 110, ['#6fae4e', '#4f9143', '#93c263', '#3f7f3f'], 12, 20) +
      times(64, (i) => { const y = 10 + i * 1.6; const x = q(2, 122); return i % 4 === 3 ? at(x, y, q() > 0.5 ? carrot : tomato, { a: q(0, 180) }) : at(x, y, LARDER[kinds[i % 6]]().replace(/<ellipse[^>]*#24142e[^>]*>/, ''), { a: q(-70, 70), s: q(0.19, 0.27) }); });
  },
  bedding: () => { const q = rng(24); return block('#9a6839') + crumbs(q, 170, '#a9733f', ['#d9ab74'], 1.2, 2.8) + times(260, () => `<path d="M${n(q(-3, 122))} ${n(q(7, 108))}q${n(q(-5, 7))} ${n(q(-6, 6))} ${n(q(5, 14))} ${n(q(-5, 5))}" stroke="${['#dfb585', '#8a5a2e', '#c4925a', '#f0d3a6'][Math.floor(q(0, 4))]}" stroke-width="${n(q(0.7, 1.7))}" fill="none" stroke-linecap="round"/>`); },
  soil: () => { const q = rng(25); return block('#66452a') + crumbs(q, 620, '#74502f', ['#b08a60', '#c4ab88', '#3b2616'], 1.1, 3.2); },
  compost: () => { const q = rng(26); return block('#36241a') + crumbs(q, 680, '#442f20', ['#7a5636', '#22150d', '#5b6a35'], 1, 3); },
  slurry: () => liquid('#7f6338', 31, ['#a98a52', '#5d4623'], 0.5),
  brew: () => liquid('#a3763a', 32, ['#cfa264', '#80562a'], 0.35),
  gold: () => liquid('#cc9330', 33, ['#f2cd77', '#b2781f'], 0.15),
  water: () => liquid('#7dbbd6', 34, ['#dff3fa', '#57a0c2'], 0),
};
const liquid = (c, seed, bits, murk) => {
  const q = rng(seed);
  return (
    `<rect y="5" width="124" height="106" fill="${linear([[0, lit(c, 0.3)], [0.2, c], [1, shade(c, 0.34)]], [0.1, 0, 0.3, 1])}"/>` +
    blur(times(9, () => `<path d="M${n(q(-20, 60))} ${n(q(16, 104))}q${n(q(20, 40))} ${n(q(-14, 14))} ${n(q(50, 90))} ${n(q(-6, 6))}" stroke="${q() > 0.5 ? bits[0] : bits[1]}" stroke-width="${n(q(3, 9))}" fill="none" opacity="${n(0.2 + murk * 0.5)}"/>`), 2.4) +
    times(Math.round(murk * 130), () => `<path d="M${n(q(0, 122))} ${n(q(12, 108))}l${n(q(2, 6))} ${n(q(-2, 2))}" stroke="${mix(bits[0], bits[1], q())}" stroke-width="1" stroke-linecap="round" opacity="0.75"/>`) +
    times(38, () => { const r = q(0.7, 2.7); const [x, y] = [q(3, 121), q(12, 106)]; return `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="#fff" opacity="0.22"/><circle cx="${n(x - r * 0.3)}" cy="${n(y - r * 0.3)}" r="${n(r * 0.35)}" fill="#fff" opacity="0.8"/>`; }) +
    `<ellipse cx="62" cy="5.5" rx="66" ry="4.6" fill="${linear([[0, lit(c, 0.65)], [1, lit(c, 0.2)]], [0, 0, 0, 1])}"/><path d="M8 5Q30 2.6 56 4.400M72 6.500Q92 4.6 112 6.4" stroke="#fff" stroke-width="1.1" fill="none" stroke-linecap="round" opacity="0.75"/>` +
    times(17, () => `<circle cx="${n(q(4, 120))}" cy="${n(q(4, 8))}" r="${n(q(0.8, 2.2))}" fill="${lit(c, 0.75)}" stroke="${shade(c, 0.1)}" stroke-width="0.3" opacity="0.9"/>`)
  );
};

/* ----------------------------------------------------------------- tools ---- */

const wood = (d, x0, x1, c = '#cf9a5f', seed = 1) =>
  `<path d="${d}" fill="${across([[0, shade(c, 0.1)], [0.25, lit(c, 0.5)], [0.55, c], [1, shade(c, 0.36)]], [x0, 0, x1, 0])}"/>` + grain(d, { scale: 0.2, stretch: 0.1, opacity: 0.26, colour: '#5c2f14', seed });

/** 60 × 136. */
export const paddle = () => wood('M27 3Q31 0 35 3L34.5 96C44 100 46 112 43 130Q31 138 19 130C16 112 18 100 27.5 96Z', 18, 44) + '<path d="M29 8V92M23 108Q22 118 24 126" stroke="#fff3d6" stroke-width="1.5" stroke-linecap="round" fill="none" opacity="0.7"/>';
/** 60 × 126. */
export const fork = () =>
  [12, 24, 36, 48].map((x) => `<path d="M${x - 2.2} 82L${x - 2} 112L${x} 124L${x + 2} 112L${x + 2.2} 82Z" fill="${across([[0, '#8fa0ab'], [0.3, '#f7fafb'], [1, '#5f717d']], [x - 2.2, 0, x + 2.2, 0])}"/>`).join('') +
  `<path d="M9.8 88Q9 76 26 74H34Q51 76 50.2 88Q30 80 9.8 88Z" fill="${linear([[0, '#eef3f5'], [1, '#6d7f8a']], [0, 0, 0, 1])}"/>` +
  wood('M26.5 10H33.500V78H26.500Z', 26, 34) + wood('M14 5Q14 1 18 1H42Q46 1 46 5V8Q46 12 42 12H18Q14 12 14 8Z', 14, 46, '#a8662f', 3) + `<rect x="25.5" y="66" width="9" height="12" rx="1" fill="${across([[0, '#8a5f1d'], [0.3, '#ffe7a0'], [1, '#7c5215']], [25, 0, 35, 0])}"/>`;
/** 124 × 44. */
export const sieve = () => {
  const q = rng(41);
  return at(62, 17, `<g transform="scale(1 0.42)">${LARDER.compost().replace(/<g transform="translate\(2 -10\)[\s\S]*$/, '')}</g>`, { s: 1.06 }) +
    `<path d="M8 16H116L108 36Q107 40 102 40H22Q17 40 16 36Z" fill="${across([[0, '#a96a34'], [0.2, '#f0c48c'], [0.6, '#cf9553'], [1, '#8a5226']], [8, 0, 116, 0])}"/>` + grain('M8 16H116L108 36Q107 40 102 40H22Q17 40 16 36Z', { scale: 0.05, stretch: 8, opacity: 0.25 }) +
    `<path d="M20 22H104L99 36H25Z" fill="#6e5a48"/>${times(22, (i) => `<path d="M${22 + i * 3.8} 22L${25 + i * 3.5} 36" stroke="#e6e2d8" stroke-width="0.7"/>`)}${times(4, (i) => `<path d="M${21 + i} ${24.5 + i * 3}H${103 - i}" stroke="#e6e2d8" stroke-width="0.7"/>`)}` +
    '<path d="M9 17H115" stroke="#ffe6c0" stroke-width="1.4" opacity="0.8"/>' + times(6, () => `<circle cx="${n(q(24, 100))}" cy="${n(q(38, 42))}" r="1.1" fill="#442f20"/>`);
};
/** Muslin over the drum's mouth with the brew draining through it: 168 × 60. */
export const strainer = () => {
  const d = 'M4 12Q84 4 164 12Q160 26 150 20Q138 56 84 56Q30 56 18 20Q8 26 4 12Z';
  return dropShadow(`<path d="${d}" fill="${linear([[0, '#fffaf0'], [0.55, '#efe0c0'], [1, '#c9a566']], [0, 0, 0.1, 1])}"/>`, { dy: 2, amount: 1.6 }) +
    `<path d="M22 15Q84 8 146 15Q132 36 84 36Q36 36 22 15Z" fill="${radial([[0, '#f0c75e'], [0.7, '#d29a35'], [1, '#9c6a1c']], [0.4, 0.2, 0.8])}"/>` + times(22, (i) => `<circle cx="${40 + ((i * 29) % 88)}" cy="${15 + ((i * 7) % 15)}" r="${1 + (i % 3) * 0.7}" fill="${i % 2 ? '#7f5c22' : '#f8dd91'}" opacity="0.8"/>`) +
    [[34, 32, 44, 46], [52, 40, 62, 53], [74, 40, 78, 55], [98, 40, 94, 55], [120, 38, 112, 51], [136, 28, 126, 45]].map(([a, b, c, e]) => `<path d="M${a} ${b}Q${(a + c) / 2 - 2} ${(b + e) / 2} ${c} ${e}" stroke="#ab8a54" stroke-width="1.5" fill="none" opacity="0.6"/><path d="M${a - 2} ${b}Q${(a + c) / 2 - 4} ${(b + e) / 2} ${c - 2} ${e}" stroke="#fff" stroke-width="1.1" fill="none" opacity="0.7"/>`).join('');
};
/** A fist wringing a handful of compost, arm from the right: 140 × 74. */
export const squeeze = () => {
  const skin = '#b9774e';
  const finger = (y, l, w) => `<rect x="${44 - l}" y="${y}" width="${l + 16}" height="${w}" rx="${w / 2}" fill="${linear([[0, lit(skin, 0.42)], [0.45, skin], [1, shade(skin, 0.34)]], [0, 0, 0.1, 1])}"/><rect x="${47 - l}" y="${y + w * 0.24}" width="6.5" height="${w * 0.48}" rx="2.4" fill="#efc0a2"/><path d="M${60 - l * 0.55} ${y + 2.4}q1.8 ${w * 0.35} 0 ${w * 0.62}" stroke="${shade(skin, 0.4)}" stroke-width="0.9" fill="none" opacity="0.6"/>`;
  return (
    at(36, 34, LARDER.compost().replace(/<g transform="translate\(2 -10\)[\s\S]*$/, '').replace(/<ellipse[^>]*#24142e[^>]*>/, ''), { s: 0.78, a: -8 }) +
    `<path d="M70 22Q96 16 142 16V56Q100 58 74 54Z" fill="${linear([[0, lit(skin, 0.35)], [0.4, skin], [1, shade(skin, 0.38)]], [0, 0, 0, 1])}"/>` +
    `<path d="M118 11H142V61H118Q113 36 118 11Z" fill="${linear([[0, '#fff3dc'], [0.4, '#4f9168'], [1, '#2c5e42']], [0, 0, 0, 1])}"/><path d="M121 12Q117 36 121 60" stroke="#fff" stroke-width="1.1" stroke-dasharray="2 2" fill="none" opacity="0.8"/>` +
    `<path d="M40 16Q56 4 80 14Q92 30 82 54Q66 66 46 58Q36 36 40 16Z" fill="${radial([[0, lit(skin, 0.4)], [0.6, skin], [1, shade(skin, 0.34)]], [0.4, 0.2, 0.85])}"/>` +
    finger(47, 17, 11.5) + finger(36.5, 21, 12.5) + finger(25, 22, 13) + finger(13.5, 19, 12.5) +
    `<path d="M72 12C58 4 42 2 32 8C26 12 28 20 36 20C48 20 56 22 66 28Z" fill="${linear([[0, lit(skin, 0.45)], [0.6, skin], [1, shade(skin, 0.24)]], [0, 0, 0.1, 1])}"/><path d="M33 9.500Q29 13 32 17Q37 17.5 39 13.500Q38 9 33 9.500Z" fill="#efc0a2"/><path d="M50 9q2 3 1 6" stroke="${shade(skin, 0.4)}" stroke-width="0.9" fill="none" opacity="0.6"/>`
  );
};

/** Loose drops, 40 × 30. */
export const drops = (c) => {
  const q = rng(18);
  return times(9, (i) => at(5 + (i % 3) * 14 + q(-3, 3), 5 + Math.floor(i / 3) * 10 + q(-2, 2), `<path d="M0 -5C2 -1.5 2.8 0 2.8 1.700A2.8 2.8 0 0 1 -2.8 1.700C-2.8 0 -2 -1.5 0 -5Z" fill="${radial([[0, '#fff'], [0.4, lit(c, 0.35)], [1, shade(c, 0.1)]], [0.35, 0.4, 0.7])}"/>`, { s: q(0.6, 1) }));
};
export const spray = () => { const q = rng(19); return times(70, () => { const t = q(); return `<circle cx="${n(38 - t * 34)}" cy="${n(15 + q(-1, 1) * (2 + t * 12))}" r="${n(q(0.5, 1.4))}" fill="#dff4fb" stroke="#8fcbe2" stroke-width="0.250" opacity="${n(1 - t * 0.4)}"/>`; }); };
/** Sieved crumbs, 96 × 34. */
export const sifting = () => { const q = rng(20); return times(70, () => `<circle cx="${n(q(4, 92))}" cy="${n(q(2, 32))}" r="${n(q(0.6, 1.8))}" fill="${mix('#33211a', '#7a5636', q())}"/>`); };
/** Warm vapour, 80 × 60. */
export const steam = () => blur([[16, 0], [40, -6], [62, 2]].map(([x, d]) => `<path d="M${x} ${58 + d}C${x - 16} ${44 + d} ${x + 14} ${34 + d} ${x - 2} ${20 + d}C${x - 8} ${14 + d} ${x + 2} ${10 + d} ${x + 1} ${8 + d}" stroke="#ffffff" stroke-width="7" fill="none" stroke-linecap="round" opacity="0.9"/>`).join(''), 2.6);

/* ------------------------------------------------------- covers and sky ---- */

/** 180 × 44, its rim meeting the vessel's. */
export const lid = () => {
  const c = '#3d7a5b';
  return `<path d="M10 34Q12 12 38 11H142Q168 12 170 34Z" fill="${linear([[0, lit(c, 0.45)], [0.5, c], [1, shade(c, 0.35)]], [0.2, 0, 0.3, 1])}"/><path d="M26 22Q32 16 46 16H110" stroke="#fff" stroke-width="2.4" stroke-linecap="round" fill="none" opacity="0.55"/>` +
    `<rect x="6" y="31" width="168" height="10" rx="5" fill="${linear([[0, lit(c, 0.4)], [1, shade(c, 0.45)]], [0, 0, 0, 1])}"/><path d="M72 12Q72 2 90 2T108 12" stroke="${shade(c, 0.3)}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M74 9Q76 3 90 3" stroke="${lit(c, 0.6)}" stroke-width="1.3" fill="none" stroke-linecap="round"/>` +
    times(5, (i) => `<circle cx="${50 + i * 20}" cy="23" r="1.9" fill="${shade(c, 0.6)}"/>`);
};
/** 180 × 52: a cotton cloth tied with string. */
export const cloth = () => {
  const d = 'M8 14Q90 0 172 14L168 44Q160 50 152 42Q142 52 130 43Q118 53 106 44Q94 54 82 44Q70 53 58 43Q46 52 34 43Q24 51 12 43Z';
  return dropShadow(`<path d="${d}" fill="${linear([[0, '#fffaf0'], [0.5, '#f0e2c6'], [1, '#d2b98c']], [0, 0, 0, 1])}"/>`, { dy: 2, amount: 1.6 }) +
    times(15, (i) => `<path d="M${18 + i * 10.4} 24Q${16 + i * 10.6} 34 ${18 + i * 10.4} 43" stroke="${i % 2 ? '#b2986a' : '#fff'}" stroke-width="1.7" fill="none" opacity="0.6"/>`) +
    '<path d="M10 14.500Q90 1 170 14.5" stroke="#d2503a" stroke-width="1.7" stroke-dasharray="5 3" fill="none" opacity="0.8"/>' +
    '<path d="M9 22.500Q90 10 171 22.5" stroke="#8a5f35" stroke-width="3" fill="none"/><path d="M9 21.800Q90 9.3 171 21.8" stroke="#dcb17c" stroke-width="1.1" stroke-dasharray="3 2" fill="none"/><path d="M118 15C108 2 98 8 118 16C136 6 136 20 118 16L112 32M118 16L128 31" stroke="#8a5f35" stroke-width="2.2" fill="none" stroke-linecap="round"/>';
};
/** A striped awning, 320 × 44. */
export const awning = () =>
  dropShadow(times(10, (i) => { const c = i % 2 ? '#fff3dc' : '#4f9a6c'; return `<path d="M${i * 32} 0H${(i + 1) * 32}V26Q${i * 32 + 16} 44 ${i * 32} 26Z" fill="${linear([[0, shade(c, 0.2)], [0.35, lit(c, 0.2)], [1, shade(c, 0.12)]], [0, 0, 0, 1])}"/>`; }) + '<path d="M0 26H320" stroke="#2f5f45" stroke-width="0.8" opacity="0.4"/>', { dy: 3, amount: 3, opacity: 0.25 });
/** Within ±22. */
export const moon = () => `<circle r="22" fill="${radial([[0, '#dfe6ff', 0.6], [0.7, '#c3cdf0', 0.25], [1, '#c3cdf0', 0]])}"/><path d="M5 -15A15.5 15.5 0 1 0 14 8A13 13 0 0 1 5 -15Z" fill="${radial([[0, '#ffffff'], [0.5, '#e7e9f6'], [1, '#a5afd6']], [0.2, 0.4, 0.9])}"/><circle cx="-7" cy="2" r="1.8" fill="#bcc4e2"/><circle cx="-3" cy="9" r="1.3" fill="#bcc4e2"/>`;
