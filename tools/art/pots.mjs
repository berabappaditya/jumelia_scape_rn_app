/**
 * Pots, seen from slightly above so the soil shows. The origin is the centre of
 * the soil, where a plant's own origin goes; a pot is about 72 wide and 56 deep.
 */
import { across, clip, contact, grain, linear, n, rng, times } from './kit.mjs';

/** Loose potting mix, in crumbs, filling an ellipse. */
export const soil = (rx, ry, seed = 3) => {
  const q = rng(seed);
  const tones = ['#7a583d', '#4a3121', '#94714f', '#382317', '#b99a6e'];
  return (
    `<ellipse rx="${rx}" ry="${ry}" fill="${linear([[0, '#3a2519'], [0.5, '#5d412c'], [1, '#6f4f36']], [0, 0, 0.4, 1])}"/>` +
    times(Math.round(rx * 3.2), (i) => {
      const a = q(0, Math.PI * 2);
      const d = Math.sqrt(q()) * 0.93;
      return `<ellipse cx="${n(Math.cos(a) * d * rx)}" cy="${n(Math.sin(a) * d * ry)}" rx="${n(q(0.5, 1.5))}" ry="${n(q(0.35, 0.9))}" fill="${tones[i % 5]}"/>`;
    })
  );
};

/** Rim, thickness, soil and the shadow the lip throws on it. */
const mouth = (rx, ry, lip, [light, body, dark]) =>
  `<ellipse rx="${rx}" ry="${ry}" fill="${across([[0, light], [0.5, body], [1, dark]], [-rx, 0, rx, 0])}"/>` +
  `<ellipse rx="${rx - lip}" ry="${n(ry - lip * 0.42)}" fill="${dark}"/>` +
  `<g transform="translate(0 1.4)">${soil(rx - lip - 0.8, n(ry - lip * 0.42 - 0.9))}</g>` +
  `<path d="M${-(rx - lip)} 0A${rx - lip} ${n(ry - lip * 0.42)} 0 0 1 ${rx - lip} 0A${rx - lip} ${n(ry - lip * 0.42 - 2.6)} 0 0 0 ${-(rx - lip)} 0Z" fill="#1d1010" opacity="0.45"/>`;

/** Follows the curve of a round pot at height `y`, between two half-widths. */
const bow = (hw, y, dip) => `M${-hw} ${y}Q0 ${n(y + dip * 2)} ${hw} ${y}`;

export const terracotta = ({ floor = true } = {}) => {
  const body = 'M-31 8L-23 50Q-22 56 0 57Q22 56 23 50L31 8Q0 20 -31 8Z';
  const rim = 'M-36 0A36 9 0 0 0 36 0L34.5 10Q0 24 -34.5 10Z';
  const zig = times(13, (i) => {
    const t = i / 12;
    const x = -27.5 + 55 * t;
    const y = 27 + 7.6 * (1 - (2 * t - 1) ** 2) + (i % 2 ? -4.4 : 0);
    return `${i ? 'L' : 'M'}${n(x)} ${n(y)}`;
  });
  return (
    (floor ? contact(3, 55, 34, 7, 0.5) : '') +
    `<path d="${body}" fill="${across([[0, '#c9653f'], [0.2, '#ec8f63'], [0.5, '#cf6a43'], [0.82, '#98432a'], [1, '#7c3426']], [-31, 0, 31, 0])}"/>` +
    grain(body, { scale: 0.35, opacity: 0.17, colour: '#5c1f10', seed: 2 }) +
    `<g clip-path="${clip(body)}">` +
    `<path d="M-32 14Q0 28 32 14L31 19Q0 34 -31 19Z" fill="#4a160c" opacity="0.32"/>` +
    `<path d="${zig}" stroke="#fff2dc" stroke-width="1.7" fill="none" stroke-linejoin="round" stroke-linecap="round" opacity="0.92"/>` +
    `<path d="${bow(27, 32, 4.4)}" stroke="#fff2dc" stroke-width="1.5" fill="none" stroke-dasharray="0.1 3.6" stroke-linecap="round" opacity="0.92"/>` +
    `<path d="${bow(28.5, 20.5, 5)}" stroke="#fff2dc" stroke-width="1.1" fill="none" opacity="0.85"/>` +
    `<path d="M-23 14L-17 52" stroke="#ffe3c4" stroke-width="4" opacity="0.24" stroke-linecap="round"/></g>` +
    `<path d="${rim}" fill="${across([[0, '#d9764d'], [0.22, '#f7ab80'], [0.55, '#dc7a50'], [0.85, '#a54d30'], [1, '#873a27']], [-36, 0, 36, 0])}"/>` +
    grain(rim, { scale: 0.35, opacity: 0.12, colour: '#5c1f10', seed: 5 }) +
    mouth(36, 9, 3.4, ['#f3a57b', '#e58a60', '#a2492d'])
  );
};

export const glazed = ({ floor = true } = {}) => {
  const body = 'M-30 6C-42 24 -34 46 -22 55Q0 60 22 55C34 46 42 24 30 6Q0 20 -30 6Z';
  const petals = times(9, (i) => {
    const t = (i + 0.5) / 9;
    const x = -34 + 68 * t;
    const squash = Math.cos((t - 0.5) * 2.5);
    return `<g transform="translate(${n(x)} ${n(27 + 7 * (1 - (2 * t - 1) ** 2))}) scale(${n(squash)} 1)">${times(5, (k) => `<ellipse cy="-2.7" rx="1.3" ry="2.3" transform="rotate(${k * 72})" fill="#f4fbff"/>`)}<circle r="1.1" fill="#f3b63a"/></g>`;
  });
  return (
    (floor ? contact(3, 55, 34, 7, 0.5) : '') +
    `<path d="${body}" fill="${across([[0, '#2f86a6'], [0.2, '#64c0d8'], [0.5, '#2a81a3'], [0.82, '#17506f'], [1, '#103c57']], [-36, 0, 36, 0])}"/>` +
    grain(body, { scale: 0.05, opacity: 0.16, colour: '#0c3350', seed: 9 }) +
    `<g clip-path="${clip(body)}"><path d="M-40 10Q0 25 40 10L40 15Q0 31 -40 15Z" fill="#062236" opacity="0.35"/>` +
    `<path d="${bow(38, 20, 6)}M-37 38Q0 52 37 38" stroke="#f4fbff" stroke-width="1.2" fill="none" opacity="0.9"/>${petals}` +
    `<path d="M-28 14Q-34 30 -25 44" stroke="#fff" stroke-width="4.6" opacity="0.5" fill="none" stroke-linecap="round"/>` +
    `<ellipse cx="-19" cy="17" rx="3" ry="1.7" fill="#fff" opacity="0.7" transform="rotate(-30 -19 17)"/></g>` +
    `<path d="M-34 0A34 8.5 0 0 0 34 0L31 8Q0 21 -31 8Z" fill="${across([[0, '#3d9abb'], [0.22, '#8ad6e6'], [0.55, '#3590b2'], [1, '#164b68']], [-34, 0, 34, 0])}"/>` +
    mouth(34, 8.5, 3, ['#86d3e4', '#4aa5c4', '#1c5b7a'])
  );
};

/** The wide, shallow cement bowl. */
export const bowl = ({ floor = true } = {}) => {
  const body = 'M-41 6C-39 30 -30 46 -17 48Q0 51 17 48C30 46 39 30 41 6Q0 22 -41 6Z';
  return (
    (floor ? contact(3, 48, 34, 7, 0.5) : '') +
    `<path d="${body}" fill="${across([[0, '#cfc6b6'], [0.22, '#f1ebdf'], [0.55, '#c9bfae'], [0.84, '#8f8678'], [1, '#766d62']], [-41, 0, 41, 0])}"/>` +
    grain(body, { scale: 0.5, opacity: 0.2, colour: '#4d463c', seed: 6 }) +
    `<g clip-path="${clip(body)}"><path d="M-42 10Q0 27 42 10L42 15Q0 33 -42 15Z" fill="#2b241c" opacity="0.28"/>` +
    `<path d="M-41 21Q0 40 41 21L39.5 27Q0 46 -39.5 27Z" fill="${across([[0, '#c4583a'], [0.25, '#ea8a60'], [0.6, '#bd5337'], [1, '#7a3022']], [-41, 0, 41, 0])}"/>` +
    `<path d="M-40 24Q0 43 40 24" stroke="#fff2dc" stroke-width="1.6" stroke-dasharray="0.1 4" stroke-linecap="round" fill="none"/>` +
    `<path d="M-33 14Q-31 32 -21 43" stroke="#fffdf5" stroke-width="4" opacity="0.4" fill="none" stroke-linecap="round"/></g>` +
    `<path d="M-44 0A44 10 0 0 0 44 0L42 8Q0 25 -42 8Z" fill="${across([[0, '#d9d1c2'], [0.22, '#fbf7ee'], [0.55, '#d6cdbd'], [1, '#8a8174']], [-44, 0, 44, 0])}"/>` +
    mouth(44, 10, 3.6, ['#f5f0e5', '#ddd5c6', '#978d7e'])
  );
};

export const POT = {
  rosa: terracotta,
  'jasminum-sambac': glazed,
  'bougainvillea-glabra': bowl,
  'gerbera-jamesonii': terracotta,
  'adenium-obesum': bowl,
  generic: terracotta,
};
