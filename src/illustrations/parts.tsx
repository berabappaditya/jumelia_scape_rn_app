import React from 'react';
import { Platform } from 'react-native';
import { Circle, G, Line, Path, Rect, Text as SvgText } from 'react-native-svg';
import { useLang } from '../i18n';
import { num } from '../i18n/num';
import { ink } from './palette';

/**
 * The props every scene is built from. One drawing of a pot, a hand, a pair of
 * secateurs, so forty scenes read as one hand's work. All coordinates are in the
 * 320 × 220 scene grid.
 */

export const SCENE_W = 320;
export const SCENE_H = 220;
export const FLOOR_Y = 188;

export const Backdrop = ({ sky = ink.mint, floor = true }: { sky?: string; floor?: boolean }) => (
  <G>
    <Rect x={0} y={0} width={SCENE_W} height={SCENE_H} fill={sky} />
    {floor && (
      <>
        <Rect x={0} y={FLOOR_Y} width={SCENE_W} height={SCENE_H - FLOOR_Y} fill={ink.floor} />
        <Rect x={0} y={FLOOR_Y} width={SCENE_W} height={3} fill={ink.floorDeep} />
      </>
    )}
  </G>
);

/** Left half good, right half bad. The tick and cross carry it, not the tint. */
export const SplitBackdrop = () => (
  <G>
    <Rect x={0} y={0} width={160} height={SCENE_H} fill={ink.mint} />
    <Rect x={160} y={0} width={160} height={SCENE_H} fill="#F8E6DE" />
    <Rect x={0} y={FLOOR_Y} width={160} height={SCENE_H - FLOOR_Y} fill="#D3E2CF" />
    <Rect x={160} y={FLOOR_Y} width={160} height={SCENE_H - FLOOR_Y} fill="#EDD0C3" />
    <Mark x={24} y={24} good />
    <Mark x={296} y={24} />
  </G>
);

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

/* ------------------------------------------------------------------ pots ---- */

/** Terracotta pot. `x` is the centre, `top` the rim, `w` the rim width. */
export const Pot = ({ x, top, w = 90, h = 66 }: { x: number; top: number; w?: number; h?: number }) => {
  const b = w * 0.34;
  const r = w / 2;
  return (
    <G>
      <Path d={`M${x - r + 5} ${top + 8} L${x - b} ${top + h - 4} Q${x - b + 1} ${top + h} ${x - b + 6} ${top + h} L${x + b - 6} ${top + h} Q${x + b - 1} ${top + h} ${x + b} ${top + h - 4} L${x + r - 5} ${top + 8} Z`} fill={ink.pot} />
      <Path d={`M${x + r * 0.35} ${top + 12} L${x + b * 0.45} ${top + h} L${x + b - 6} ${top + h} Q${x + b - 1} ${top + h} ${x + b} ${top + h - 4} L${x + r - 5} ${top + 12} Z`} fill={ink.potDeep} opacity={0.35} />
      <Rect x={x - r} y={top} width={w} height={14} rx={4} fill={ink.potLight} />
      <Rect x={x - r + 3} y={top + 13} width={w - 6} height={3} fill={ink.potDeep} opacity={0.35} />
    </G>
  );
};

/**
 * The same pot with its front cut away. Most of what decides whether a potted
 * plant lives happens under the surface, so this is the workhorse of the guide.
 */
export const CutPot = ({
  x,
  top,
  w = 110,
  h = 90,
  soil = ink.soil,
  soilTop = 12,
  dryDepth = 0,
  children,
}: {
  x: number;
  top: number;
  w?: number;
  h?: number;
  soil?: string;
  /** Gap between rim and soil surface. */
  soilTop?: number;
  /** Depth of a dry pale layer at the surface. */
  dryDepth?: number;
  children?: React.ReactNode;
}) => {
  const r = w / 2;
  const b = w * 0.36;
  const at = (dy: number) => r - 6 - ((r - 6 - (b - 5)) * dy) / (h - 6);
  const s0 = at(soilTop);
  const s1 = at(soilTop + dryDepth);
  const bottom = top + h - 6;
  return (
    <G>
      <Path d={`M${x - r} ${top} L${x - b} ${top + h} L${x + b} ${top + h} L${x + r} ${top} Z`} fill={ink.pot} />
      <Path d={`M${x - r + 6} ${top} L${x - b + 5} ${bottom} L${x + b - 5} ${bottom} L${x + r - 6} ${top} Z`} fill={ink.paper} />
      <Path d={`M${x - s0} ${top + soilTop} L${x - b + 5} ${bottom} L${x + b - 5} ${bottom} L${x + s0} ${top + soilTop} Z`} fill={soil} />
      {dryDepth > 0 && (
        <Path d={`M${x - s0} ${top + soilTop} L${x - s1} ${top + soilTop + dryDepth} L${x + s1} ${top + soilTop + dryDepth} L${x + s0} ${top + soilTop} Z`} fill={ink.soilDry} />
      )}
      {[[-0.5, 0.4], [0.45, 0.35], [-0.2, 0.75], [0.3, 0.7], [0.05, 0.5], [-0.42, 0.62]].map(([fx, fy], i) => (
        <Circle key={i} cx={x + fx * b} cy={top + soilTop + 6 + fy * (h - soilTop - 16)} r={1.8} fill="#fff" opacity={0.22} />
      ))}
      {/* The drainage hole. Drawn on every cutaway because it is on every pot. */}
      <Rect x={x - 6} y={bottom - 1} width={12} height={8} fill={ink.paper} />
      <Rect x={x - r - 3} y={top - 5} width={9} height={14} rx={3} fill={ink.potLight} />
      <Rect x={x + r - 6} y={top - 5} width={9} height={14} rx={3} fill={ink.potLight} />
      {children}
    </G>
  );
};

export const Roots = ({ x, y, s = 1, color = ink.root }: { x: number; y: number; s?: number; color?: string }) => (
  <G transform={`translate(${x} ${y}) scale(${s})`} stroke={color} strokeLinecap="round" fill="none">
    <Path d="M0 0 C-2 14 -4 26 -2 42" strokeWidth={3.4} />
    <Path d="M0 2 C-10 10 -20 16 -24 32" strokeWidth={2.8} />
    <Path d="M0 2 C10 10 20 16 25 30" strokeWidth={2.8} />
    <Path d="M-3 18 C-10 24 -12 32 -13 40" strokeWidth={2} />
    <Path d="M0 16 C8 22 11 32 11 42" strokeWidth={2} />
    <Path d="M-14 12 C-22 14 -28 18 -32 22" strokeWidth={2} />
    <Path d="M14 12 C22 14 28 17 32 22" strokeWidth={2} />
  </G>
);

export const Brick = ({ x, y, w = 26 }: { x: number; y: number; w?: number }) => (
  <Rect x={x} y={y} width={w} height={11} rx={2} fill={ink.brick} stroke={ink.potDeep} strokeWidth={1} />
);

/* ----------------------------------------------------------------- weather ---- */

export const Sun = ({ x, y, r = 20 }: { x: number; y: number; r?: number }) => (
  <G transform={`translate(${x} ${y})`}>
    {Array.from({ length: 10 }, (_, i) => (
      <Line
        key={i}
        x1={0}
        y1={-r * 1.3}
        x2={0}
        y2={-r * 1.65}
        stroke={ink.sun}
        strokeWidth={r * 0.17}
        strokeLinecap="round"
        transform={`rotate(${i * 36})`}
      />
    ))}
    <Circle r={r} fill={ink.sun} />
    <Circle r={r * 0.72} fill={ink.sunLight} opacity={0.6} />
  </G>
);

export const Cloud = ({ x, y, s = 1, fill = '#fff' }: { x: number; y: number; s?: number; fill?: string }) => (
  <G transform={`translate(${x} ${y}) scale(${s})`}>
    <Circle cx={-16} cy={2} r={11} fill={fill} />
    <Circle cx={0} cy={-6} r={15} fill={fill} />
    <Circle cx={17} cy={1} r={12} fill={fill} />
    <Rect x={-26} y={1} width={54} height={12} rx={6} fill={fill} />
  </G>
);

export const Drop = ({ x, y, s = 1, fill = ink.water }: { x: number; y: number; s?: number; fill?: string }) => (
  <Path transform={`translate(${x} ${y}) scale(${s})`} d="M0 -8 C4 -2 6 1 6 4 A6 6 0 0 1 -6 4 C-6 1 -4 -2 0 -8 Z" fill={fill} />
);

/* ------------------------------------------------------------------ tools ---- */

/** Tilted, pouring left. The spout tip is at (x, y). */
export const WateringCan = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <G transform={`translate(${x} ${y}) scale(${s})`}>
    <G transform="rotate(-24)">
      <Path d="M4 2 L44 26 L44 38 L0 8 Z" fill={ink.canDeep} />
      <Path d="M-6 -2 L8 -4 L4 12 Z" fill={ink.can} />
      <Path d="M92 6 C122 2 122 46 90 42" stroke={ink.canDeep} strokeWidth={6} fill="none" strokeLinecap="round" />
      <Rect x={42} y={0} width={52} height={50} rx={7} fill={ink.can} />
      <Rect x={42} y={8} width={52} height={5} fill={ink.canDeep} opacity={0.5} />
      <Path d="M50 0 C54 -20 82 -20 86 0" stroke={ink.canDeep} strokeWidth={5} fill="none" />
    </G>
  </G>
);

/** Open secateurs. The cutting point is at (x, y); handles run down-right. */
export const Secateurs = ({ x, y, s = 1, rot = 0 }: { x: number; y: number; s?: number; rot?: number }) => (
  <G transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <Path d="M22 4 C40 12 58 18 78 34" stroke={ink.potDeep} strokeWidth={10} strokeLinecap="round" fill="none" />
    <Path d="M22 -4 C44 -8 62 -8 84 4" stroke={ink.pot} strokeWidth={10} strokeLinecap="round" fill="none" />
    <Path d="M28 6 C14 12 0 12 -10 6 C0 4 10 0 20 -6 Z" fill={ink.steelDeep} />
    <Path d="M28 -6 C14 -18 0 -18 -12 -10 C0 -8 10 -2 22 6 Z" fill={ink.steel} />
    <Circle cx={22} cy={0} r={5} fill={ink.steelDeep} />
    <Circle cx={22} cy={0} r={2} fill="#fff" />
  </G>
);

/** A hand pointing down. The fingertip is at (x, y). */
export const PointingHand = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <G transform={`translate(${x} ${y}) scale(${s})`}>
    <Rect x={-7} y={-60} width={14} height={60} rx={7} fill={ink.skin} />
    <Path d="M-4 -9 C-4 -3 4 -3 4 -9 Z" fill="#E9BFA0" />
    <Path d="M-8 -82 L36 -82 C40 -70 40 -56 34 -46 L8 -44 L-8 -56 Z" fill={ink.skin} />
    <Rect x={7} y={-56} width={11} height={22} rx={5.5} fill={ink.skinDeep} />
    <Rect x={17} y={-56} width={11} height={19} rx={5.5} fill={ink.skin} />
    <Rect x={26} y={-58} width={10} height={17} rx={5} fill={ink.skinDeep} />
    <Path d="M-6 -72 C-20 -66 -20 -50 -14 -44" stroke={ink.skin} strokeWidth={10} strokeLinecap="round" fill="none" />
    <Path d="M-14 -108 L42 -108 L40 -80 L-11 -80 Z" fill={ink.sleeve} />
  </G>
);

/** Thumb and finger meeting at (x, y), coming in from the right. */
export const PinchHand = ({ x, y, s = 1, rot = 0 }: { x: number; y: number; s?: number; rot?: number }) => (
  <G transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <Path d="M44 -20 L86 -20 L86 26 L44 24 Z" fill={ink.skin} />
    <Path d="M52 14 C36 18 18 12 3 4" stroke={ink.skinDeep} strokeWidth={13} strokeLinecap="round" fill="none" />
    <Path d="M54 -10 C38 -22 18 -16 3 -5" stroke={ink.skin} strokeWidth={13} strokeLinecap="round" fill="none" />
    <Path d="M50 4 C46 10 40 10 36 8" stroke={ink.skinDeep} strokeWidth={3} strokeLinecap="round" fill="none" />
    <Rect x={82} y={-26} width={34} height={58} rx={4} fill={ink.sleeve} />
  </G>
);

export const Clock = ({ x, y, r = 20 }: { x: number; y: number; r?: number }) => (
  <G transform={`translate(${x} ${y}) scale(${r / 20})`}>
    <Circle r={20} fill={ink.paper} stroke={ink.outline} strokeWidth={3} />
    <Path d="M0 -11 L0 0 L8 5" stroke={ink.outline} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    <Rect x={-4} y={-27} width={8} height={5} rx={2} fill={ink.outline} />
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

/* ------------------------------------------------------------------ plant ---- */

export const Leaf = ({
  x,
  y,
  len = 22,
  w = 12,
  rot = 0,
  fill = ink.leaf,
  vein = true,
}: {
  x: number;
  y: number;
  len?: number;
  w?: number;
  /** 0 points up. */
  rot?: number;
  fill?: string;
  vein?: boolean;
}) => {
  const h = w * 0.66;
  return (
    <G transform={`translate(${x} ${y}) rotate(${rot})`}>
      <Path d={`M0 0 C${h} ${-len * 0.22} ${h} ${-len * 0.68} 0 ${-len} C${-h} ${-len * 0.68} ${-h} ${-len * 0.22} 0 0 Z`} fill={fill} />
      {vein && <Path d={`M0 -1 L0 ${-len * 0.82}`} stroke={ink.outline} strokeWidth={0.9} opacity={0.28} />}
    </G>
  );
};

/** A rose leaf: five leaflets on one stalk. Five is the number the guide counts. */
export const RoseLeaf = ({ x, y, rot, s = 1, fill = ink.leaf }: { x: number; y: number; rot: number; s?: number; fill?: string }) => (
  <G transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <Path d="M0 0 L0 -26" stroke={ink.stem} strokeWidth={2} />
    <Leaf x={0} y={-11} len={14} w={11} rot={-68} fill={fill} />
    <Leaf x={0} y={-11} len={14} w={11} rot={68} fill={fill} />
    <Leaf x={0} y={-20} len={15} w={12} rot={-52} fill={fill} />
    <Leaf x={0} y={-20} len={15} w={12} rot={52} fill={fill} />
    <Leaf x={0} y={-24} len={18} w={13} fill={fill} />
  </G>
);
