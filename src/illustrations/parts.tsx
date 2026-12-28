import React from 'react';
import { Platform } from 'react-native';
import { Circle, G, Line, Path, Rect, Text as SvgText } from 'react-native-svg';
import { useLang } from '../i18n';
import { num } from '../i18n/num';
import { ink } from './palette';

/**
 * The line work laid over the painted pieces: labels, ticks, arrows, cut lines.
 * All coordinates are in the 320 × 220 scene grid.
 */

export const SCENE_W = 320;
export const SCENE_H = 220;

export const Mark = ({ x, y, good, r = 13 }: { x: number; y: number; good?: boolean; r?: number }) => (
  <G transform={`translate(${x} ${y}) scale(${r / 13})`}>
    <Circle r={13} fill={good ? ink.good : ink.bad} />
    <Path
      d={good ? 'M-6 0.5 L-2 5 L6.5 -5' : 'M-5 -5 L5 5 M5 -5 L-5 5'}
      stroke="#fff"
      strokeWidth={3}
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
  </G>
);

/** Browsers give SVG text a serif face unless told otherwise. Native uses the system font. */
const TAG_FONT = Platform.OS === 'web' ? 'system-ui, sans-serif' : undefined;

/** `50 g` as the reader would write it: ৫০ গ্রাম. Scenes are authored in metric shorthand. */
function useMeasure(text: string): string {
  const { t, lang } = useLang();
  const units: Record<string, string> = t.picUnit;
  return num(text.replace(/[A-Za-z]+/g, (u) => units[u] ?? u), lang);
}

/** Rough advance width in ems. SVG text cannot be measured before it is drawn. */
const inkWidth = (text: string) =>
  [...text].reduce((w, c) => {
    if (/[\u0901-\u0902\u093C\u0941-\u094D\u0981\u09BC\u09C1-\u09C4\u09CD]/.test(c)) return w; // marks above or below
    if (/[\u0903\u093E-\u0940\u0982-\u0983\u09BE-\u09C0\u09C7-\u09CC]/.test(c)) return w + 0.4; // vowel signs beside
    return w + (c > '\u08FF' && c < '\u0A00' ? 0.68 : 0.6);
  }, 0);

/** A number or measurement. Only ever numerals and units, localised here. */
export const Tag = ({ x, y, children, size = 13 }: { x: number; y: number; children: string; size?: number }) => {
  const label = useMeasure(children);
  const w = inkWidth(label) * size + 16;
  // A unit spelled out in full is wider than its abbreviation, so stay on the page.
  const cx = Math.min(SCENE_W - w / 2 - 6, Math.max(w / 2 + 6, x));
  return (
    <G>
      <Rect x={cx - w / 2} y={y - size * 0.85} width={w} height={size * 1.7} rx={size * 0.85} fill={ink.outline} />
      <SvgText x={cx} y={y + size * 0.36} fontSize={size} fontWeight="700" fontFamily={TAG_FONT} fill="#fff" textAnchor="middle">
        {label}
      </SvgText>
    </G>
  );
};

export const Arrow = ({
  d,
  tip,
  angle,
  color = ink.outline,
}: {
  d: string;
  tip: [number, number];
  /** Direction the head points, degrees clockwise from right. */
  angle: number;
  color?: string;
}) => (
  <G>
    <Path d={d} stroke={color} strokeWidth={3.5} strokeLinecap="round" fill="none" />
    <G transform={`translate(${tip[0]} ${tip[1]}) rotate(${angle})`}>
      <Path d="M-9 -7 L1 0 L-9 7" stroke={color} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </G>
  </G>
);

/** A dashed guide: where to cut, how deep to plant. */
export const Dash = ({ d, color = ink.bad, w = 3 }: { d: string; color?: string; w?: number }) => (
  <G fill="none" strokeLinecap="round" strokeDasharray="7 6">
    <Path d={d} stroke="#fff" strokeWidth={w + 2.4} opacity={0.75} />
    <Path d={d} stroke={color} strokeWidth={w} />
  </G>
);

/** A tear-off calendar page. */
export const CalendarPage = ({ x, y, children, s = 1 }: { x: number; y: number; children: string; s?: number }) => {
  const label = useMeasure(children);
  return (
  <G transform={`translate(${x} ${y}) scale(${s})`}>
    <Rect x={-27} y={-25} width={54} height={52} rx={7} fill={ink.paper} stroke={ink.outline} strokeWidth={2.5} />
    <Path d="M-27 -12 L27 -12 L27 -18 Q27 -25 20 -25 L-20 -25 Q-27 -25 -27 -18 Z" fill={ink.bad} />
    <Line x1={-13} y1={-30} x2={-13} y2={-20} stroke={ink.outline} strokeWidth={3} strokeLinecap="round" />
    <Line x1={13} y1={-30} x2={13} y2={-20} stroke={ink.outline} strokeWidth={3} strokeLinecap="round" />
    <SvgText x={0} y={15} fontSize={label.length > 3 ? 16 : 22} fontWeight="700" fontFamily={TAG_FONT} fill={ink.outline} textAnchor="middle">
      {label}
    </SvgText>
  </G>
  );
};

export const Sparkle = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <Path transform={`translate(${x} ${y}) scale(${s})`} d="M0 -9 C1 -2 2 -1 9 0 C2 1 1 2 0 9 C-1 2 -2 1 -9 0 C-2 -1 -1 -2 0 -9 Z" fill={ink.sun} />
);
