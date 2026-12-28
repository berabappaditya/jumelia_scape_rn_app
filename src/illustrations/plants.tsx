import React from 'react';
import { Circle, Ellipse, G, Path } from 'react-native-svg';
import { ink } from './palette';
import { Leaf, Pot, RoseLeaf } from './parts';

/**
 * Whole-plant figures and single blooms for the five plants in the catalogue.
 *
 * Every scene takes the plant as a parameter, so a rose grower sees a rose being
 * watered and an adenium grower sees a caudex. The origin of each figure is the
 * soil line, at the centre of the stem; it grows upward to roughly -105.
 */

export type PlantKind = 'rosa' | 'bougainvillea-glabra' | 'gerbera-jamesonii' | 'jasminum-sambac' | 'adenium-obesum';

export type Stage =
  | 'bloom'
  | 'bud'
  | 'leafy'
  /** After the prune: bare framework only. */
  | 'bare'
  /** After the prune, new shoots breaking. */
  | 'shoots'
  | 'droop';

const petals = (n: number, draw: (i: number, angle: number) => React.ReactNode) =>
  Array.from({ length: n }, (_, i) => draw(i, (360 / n) * i));

export const Bloom = ({ plant, x, y, r = 12 }: { plant: PlantKind; x: number; y: number; r?: number }) => {
  const at = `translate(${x} ${y}) scale(${r / 12})`;
  switch (plant) {
    case 'rosa':
      return (
        <G transform={at}>
          {petals(6, (i, a) => <Ellipse key={i} cx={0} cy={-6.5} rx={6.2} ry={6} fill={ink.roseDeep} transform={`rotate(${a})`} />)}
          {petals(5, (i, a) => <Ellipse key={i} cx={0} cy={-4.6} rx={5} ry={4.8} fill={ink.rose} transform={`rotate(${a + 20})`} />)}
          <Circle r={4.6} fill={ink.roseLight} />
          <Path d="M-2.6 0.6 A2.8 2.8 0 1 1 2.6 0.8 M-0.4 1.6 A1.5 1.5 0 1 1 1 0" stroke={ink.roseDeep} strokeWidth={1.2} fill="none" strokeLinecap="round" />
        </G>
      );
    case 'bougainvillea-glabra':
      return (
        <G transform={at}>
          {petals(3, (i, a) => (
            <G key={i} transform={`rotate(${a})`}>
              <Path d="M0 0 C9 -4 8 -11 0 -14 C-8 -11 -9 -4 0 0 Z" fill={i === 1 ? ink.bractDeep : ink.bract} />
              <Path d="M0 -2 L0 -11" stroke={ink.bractLight} strokeWidth={0.9} />
            </G>
          ))}
          <Circle r={2.4} fill="#FFF8E6" />
        </G>
      );
    case 'gerbera-jamesonii':
      return (
        <G transform={at}>
          {petals(16, (i, a) => <Ellipse key={i} cx={0} cy={-8} rx={2.5} ry={5.4} fill={ink.gerberaDeep} transform={`rotate(${a + 11})`} />)}
          {petals(16, (i, a) => <Ellipse key={i} cx={0} cy={-7} rx={2.3} ry={5} fill={ink.gerbera} transform={`rotate(${a})`} />)}
          <Circle r={4.4} fill={ink.gerberaDisc} />
          <Circle r={2} fill={ink.gerberaDeep} />
        </G>
      );
    case 'jasminum-sambac':
      return (
        <G transform={at}>
          <Circle r={11.5} fill={ink.leafDeep} opacity={0.22} />
          {petals(8, (i, a) => <Ellipse key={i} cx={0} cy={-6.4} rx={3.4} ry={5.2} fill={ink.jasmine} stroke={ink.jasmineShade} strokeWidth={0.7} transform={`rotate(${a})`} />)}
          {petals(5, (i, a) => <Ellipse key={i} cx={0} cy={-3} rx={2.2} ry={3} fill={ink.jasmineShade} transform={`rotate(${a})`} />)}
        </G>
      );
    case 'adenium-obesum':
      return (
        <G transform={at}>
          {petals(5, (i, a) => <Path key={i} d="M0 0 C9 -4 9 -12 0 -13 C-9 -12 -9 -4 0 0 Z" fill={ink.adeniumDeep} transform={`rotate(${a})`} />)}
          {petals(5, (i, a) => <Path key={i} d="M0 0 C6 -4 7 -10 0 -11 C-7 -10 -6 -4 0 0 Z" fill={ink.adenium} transform={`rotate(${a})`} />)}
          <Circle r={3.8} fill={ink.adeniumThroat} />
        </G>
      );
  }
};

export const Bud = ({ plant, x, y, rot = 0, s = 1 }: { plant: PlantKind; x: number; y: number; rot?: number; s?: number }) => {
  const fill = {
    rosa: ink.rose,
    'bougainvillea-glabra': ink.bractLight,
    'gerbera-jamesonii': ink.gerbera,
    'jasminum-sambac': ink.jasmine,
    'adenium-obesum': ink.adenium,
  }[plant];
  return (
    <G transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <Path d="M0 0 C6 -3 5 -11 0 -15 C-5 -11 -6 -3 0 0 Z" fill={fill} stroke={plant === 'jasminum-sambac' ? ink.jasmineShade : 'none'} strokeWidth={1} />
      <Path d="M-4.4 -3 C-3 -7 -1 -7 0 -8 C1 -7 3 -7 4.4 -3 C3 1.5 -3 1.5 -4.4 -3 Z" fill={ink.leafDeep} />
    </G>
  );
};

type Branch = {
  /** Curve from the base, ending at `tip`. */
  d: string;
  tip: [number, number];
  rot: number;
  leaves: [number, number, number][];
};

/** Upright canes: rose. */
const CANES: Branch[] = [
  { d: 'M0 0 C-3 -30 -8 -50 -30 -78', tip: [-30, -78], rot: -20, leaves: [[-6, -34, -62], [-13, -52, 40], [-23, -69, -70]] },
  { d: 'M0 0 C1 -30 2 -62 1 -96', tip: [1, -96], rot: 0, leaves: [[1, -46, 58], [2, -64, -56], [1, -80, 60]] },
  { d: 'M0 0 C4 -30 12 -48 32 -74', tip: [32, -74], rot: 22, leaves: [[6, -30, 64], [14, -47, -34], [25, -64, 72]] },
];

/** Arching whips: bougainvillea. */
const WHIPS: Branch[] = [
  { d: 'M0 0 C-4 -44 -20 -80 -58 -76', tip: [-58, -76], rot: -80, leaves: [[-5, -36, -60], [-16, -58, 40], [-30, -72, -150], [-44, -77, 10]] },
  { d: 'M0 0 C-2 -40 -8 -76 -22 -104', tip: [-22, -104], rot: -20, leaves: [[-3, -48, 62], [-8, -70, -64], [-15, -88, 58]] },
  { d: 'M0 0 C2 -42 12 -78 28 -100', tip: [28, -100], rot: 28, leaves: [[4, -52, -60], [11, -74, 64], [20, -89, -44]] },
  { d: 'M0 0 C6 -42 24 -76 60 -70', tip: [60, -70], rot: 86, leaves: [[7, -34, 66], [19, -56, -40], [34, -69, 150], [48, -71, -8]] },
];

/** A dense low mound: jasmine. */
const MOUND: Branch[] = [
  { d: 'M0 0 C-10 -20 -26 -34 -46 -44', tip: [-46, -44], rot: -52, leaves: [[-14, -22, -90], [-22, -30, 10], [-34, -38, -100], [-38, -41, 14]] },
  { d: 'M0 0 C-6 -28 -14 -52 -28 -72', tip: [-28, -72], rot: -28, leaves: [[-5, -26, -78], [-10, -42, 34], [-18, -58, -86], [-22, -65, 34]] },
  { d: 'M0 0 C0 -30 2 -58 0 -84', tip: [0, -84], rot: 0, leaves: [[0, -34, 66], [1, -48, -66], [1, -62, 60], [0, -72, -58]] },
  { d: 'M0 0 C6 -28 16 -52 30 -70', tip: [30, -70], rot: 30, leaves: [[6, -26, 78], [11, -42, -34], [20, -57, 86], [25, -64, -34]] },
  { d: 'M0 0 C12 -20 28 -34 47 -42', tip: [47, -42], rot: 54, leaves: [[15, -22, 90], [24, -31, -8], [35, -37, 100], [40, -40, -12]] },
];

/** Short arms off a fat trunk: adenium. */
const ARMS: Branch[] = [
  { d: 'M-3 -42 C-10 -52 -24 -60 -32 -76', tip: [-32, -76], rot: -26, leaves: [] },
  { d: 'M0 -44 C0 -56 1 -70 0 -90', tip: [0, -90], rot: 0, leaves: [] },
  { d: 'M3 -42 C10 -52 24 -58 34 -72', tip: [34, -72], rot: 28, leaves: [] },
];

const WOODY: Record<Exclude<PlantKind, 'gerbera-jamesonii'>, { branches: Branch[]; stroke: string; width: number; bloom: number }> = {
  rosa: { branches: CANES, stroke: ink.stem, width: 4, bloom: 13 },
  'bougainvillea-glabra': { branches: WHIPS, stroke: ink.wood, width: 3.4, bloom: 10 },
  'jasminum-sambac': { branches: MOUND, stroke: ink.stem, width: 3, bloom: 8 },
  'adenium-obesum': { branches: ARMS, stroke: ink.caudexShade, width: 6, bloom: 12 },
};

/** The caudex, sitting on the soil and never in it. */
export const Caudex = ({ soft }: { soft?: boolean }) => (
  <G>
    <Path d="M-20 -5 Q-30 1 -38 3 M20 -5 Q30 1 38 3 M-10 -2 Q-16 4 -22 5 M10 -2 Q16 4 22 5" stroke={ink.caudexShade} strokeWidth={6} strokeLinecap="round" fill="none" />
    <Path d="M0 3 C-24 3 -32 -8 -28 -22 C-25 -34 -10 -36 -6 -46 C-3 -50 3 -50 6 -46 C10 -36 25 -34 28 -22 C32 -8 24 3 0 3 Z" fill={soft ? '#A48A66' : ink.caudex} stroke={ink.caudexShade} strokeWidth={1.6} />
    <Path d="M-19 -13 Q0 -6 19 -13 M-14 -24 Q0 -18 14 -24" stroke={ink.caudexShade} strokeWidth={1.4} opacity={0.5} fill="none" />
  </G>
);

export const PlantFigure = ({
  plant,
  stage = 'bloom',
  x,
  y,
  s = 1,
  yellowing,
}: {
  plant: PlantKind;
  stage?: Stage;
  x: number;
  y: number;
  s?: number;
  yellowing?: boolean;
}) => (
  <G transform={`translate(${x} ${y}) scale(${s})`}>
    {plant === 'gerbera-jamesonii' ? <Gerbera stage={stage} yellowing={yellowing} /> : <Woody plant={plant} stage={stage} yellowing={yellowing} />}
  </G>
);

/**
 * A plant in its pot. A gerbera's leaves spill over the rim, so it is drawn in
 * front of the pot; everything else stands behind it.
 */
export const Potted = ({
  plant,
  stage,
  x,
  top,
  w,
  h,
  s,
  yellowing,
}: {
  plant: PlantKind;
  stage: Stage;
  x: number;
  top: number;
  w: number;
  h: number;
  s: number;
  yellowing?: boolean;
}) => {
  const figure = <PlantFigure plant={plant} stage={stage} x={x} y={top + (plant === 'gerbera-jamesonii' ? 1 : 3)} s={s} yellowing={yellowing} />;
  const pot = <Pot x={x} top={top} w={w} h={h} />;
  return plant === 'gerbera-jamesonii' ? <G>{pot}{figure}</G> : <G>{figure}{pot}</G>;
};

function Woody({ plant, stage, yellowing }: { plant: Exclude<PlantKind, 'gerbera-jamesonii'>; stage: Stage; yellowing?: boolean }) {
  const { branches, stroke, width, bloom } = WOODY[plant];
  const adenium = plant === 'adenium-obesum';

  if (stage === 'bare' || stage === 'shoots') {
    // The framework after the cut: the same canes, stopped short, with pale cut
    // faces. New growth is drawn in light green so it reads as new.
    const stubs: [number, number, number][] = adenium
      ? [[-17, -58, -24], [0, -64, 0], [18, -56, 26]]
      : [[-20, -44, -24], [0, -52, 0], [21, -42, 26]];
    return (
      <G>
        {adenium && <Caudex />}
        {stubs.map(([bx, by, r], i) => (
          <G key={i}>
            <Path d={adenium ? `M${bx * 0.18} -42 Q${bx * 0.6} -50 ${bx} ${by}` : `M0 0 Q${bx * 0.35} ${by * 0.6} ${bx} ${by}`} stroke={adenium ? ink.caudexShade : ink.wood} strokeWidth={adenium ? 7 : 5.5} fill="none" />
            <Ellipse cx={bx} cy={by} rx={adenium ? 4 : 3.2} ry={2} fill={ink.bone} transform={`rotate(${r} ${bx} ${by})`} />
            {stage === 'shoots' && (
              <>
                <Leaf x={bx - 1} y={by + 5} len={16} w={8} rot={r - 46} fill={ink.leafLight} />
                <Leaf x={bx + 1} y={by + 5} len={18} w={8} rot={r + 40} fill={ink.leafLight} />
                <Leaf x={bx} y={by + 1} len={14} w={7} rot={r - 4} fill="#8DBB7C" />
                {!adenium && <Leaf x={bx * 0.5} y={by * 0.62} len={13} w={7} rot={r < 0 ? -76 : 76} fill={ink.leafLight} />}
              </>
            )}
          </G>
        ))}
      </G>
    );
  }

  const droop = stage === 'droop';
  const green = (i: number, j: number) => {
    if (yellowing && j <= 1) return j === 0 ? ink.leafYellow : '#C9BE62';
    return (i + j) % 2 ? ink.leaf : ink.leafDeep;
  };
  // A drooped leaf hangs: swing each one most of the way toward straight down.
  const hang = (rot: number) => (droop ? (rot < 0 ? -150 : 150) : rot);

  return (
    <G>
      {adenium && <Caudex />}
      {branches.map((b, i) => (
        <Path key={i} d={b.d} stroke={stroke} strokeWidth={width} strokeLinecap="round" fill="none" />
      ))}
      {branches.map((b, i) => (
        <G key={i}>
          {b.leaves.map(([lx, ly, r], j) =>
            plant === 'rosa' ? (
              <RoseLeaf key={j} x={lx} y={ly} rot={hang(r)} s={0.82} fill={green(i, j)} />
            ) : (
              <Leaf key={j} x={lx} y={ly} rot={hang(r)} len={plant === 'jasminum-sambac' ? 21 : 19} w={plant === 'jasminum-sambac' ? 15 : 13} fill={green(i, j)} />
            )
          )}
          {/* A whorl at the tip. On adenium this is where all the leaves are. */}
          {(adenium ? [-78, -42, 0, 42, 78] : [-48, 48]).map((r, j) => (
            <Leaf key={`t${j}`} x={b.tip[0]} y={b.tip[1] + 3} rot={hang(b.rot + r)} len={adenium ? 23 : 17} w={adenium ? 11 : 11} fill={yellowing && adenium && j < 2 ? ink.leafYellow : j % 2 ? ink.leaf : ink.leafDeep} />
          ))}
          {stage === 'bud' && <Bud plant={plant} x={b.tip[0]} y={b.tip[1]} rot={b.rot} s={plant === 'jasminum-sambac' ? 1.15 : 1} />}
          {stage === 'bud' && plant === 'jasminum-sambac' && <Bud plant={plant} x={b.leaves[2][0]} y={b.leaves[2][1]} rot={b.rot / 2} />}
          {stage === 'bloom' && plant === 'bougainvillea-glabra' && (
            <>
              <Bloom plant={plant} x={b.tip[0]} y={b.tip[1]} r={bloom + 1} />
              <Bloom plant={plant} x={b.leaves[1][0]} y={b.leaves[1][1]} r={bloom} />
              <Bloom plant={plant} x={(b.tip[0] + b.leaves[2][0]) / 2 + 4} y={(b.tip[1] + b.leaves[2][1]) / 2 + 8} r={bloom - 1} />
            </>
          )}
          {stage === 'bloom' && plant === 'jasminum-sambac' && (
            <>
              <Bloom plant={plant} x={b.tip[0]} y={b.tip[1]} r={bloom} />
              <Bloom plant={plant} x={b.leaves[1][0]} y={b.leaves[1][1]} r={bloom - 1.5} />
            </>
          )}
          {stage === 'bloom' && (plant === 'rosa' || adenium) && <Bloom plant={plant} x={b.tip[0]} y={b.tip[1]} r={bloom} />}
        </G>
      ))}
    </G>
  );
}

function Gerbera({ stage, yellowing }: { stage: Stage; yellowing?: boolean }) {
  const droop = stage === 'droop';
  const small = stage === 'bare' || stage === 'shoots';
  const ring: [number, number][] = droop
    ? []
    : small
      ? [[-52, 26], [52, 26], [-20, 28], [20, 28]]
      : [[-80, 48], [80, 48], [-56, 50], [56, 50], [-32, 44], [32, 44], [-8, 38], [12, 36]];
  const stalks: [string, number, number][] = [
    ['M-2 -4 C-8 -40 -18 -62 -28 -78', -28, -80],
    ['M0 -4 C1 -40 2 -76 2 -100', 2, -102],
    ['M2 -4 C8 -36 20 -52 32 -66', 32, -68],
  ];
  return (
    <G>
      {ring.map(([r, len], i) => (
        <Leaf key={i} x={0} y={-3} rot={r} len={len} w={len * 0.44} fill={yellowing && i < 2 ? ink.leafYellow : i % 2 ? ink.leaf : ink.leafDeep} />
      ))}
      {/* Limp leaves arch out over the rim and hang. */}
      {droop &&
        [-46, 46, -34, 34, -20, 20].map((lx, i) => (
          <G key={i}>
            <Path d={`M0 -3 Q${lx * 0.6} ${-20 - i * 2} ${lx} -4`} stroke={ink.stem} strokeWidth={3} fill="none" />
            <Leaf x={lx} y={-6} rot={lx < 0 ? -168 : 168} len={42} w={20} fill={i % 3 ? '#7E9A66' : '#6B8757'} />
          </G>
        ))}
      {(stage === 'bloom' || stage === 'bud') &&
        stalks.map(([d, bx, by], i) => (
          <G key={i}>
            <Path d={d} stroke={ink.stem} strokeWidth={3.4} fill="none" strokeLinecap="round" />
            {stage === 'bloom' ? <Bloom plant="gerbera-jamesonii" x={bx} y={by} r={i === 1 ? 19 : 16} /> : <Bud plant="gerbera-jamesonii" x={bx} y={by + 6} />}
          </G>
        ))}
      {/* The crown: the tight knot every leaf and stalk comes from. */}
      <Ellipse cx={0} cy={-3} rx={9} ry={5.5} fill="#8DBB7C" stroke={ink.leafDeep} strokeWidth={1.4} />
    </G>
  );
}
