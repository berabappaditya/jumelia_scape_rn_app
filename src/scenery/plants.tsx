import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Ellipse, G, Path } from 'react-native-svg';
import { Sway } from '../motion';
import { ink } from './palette';

/**
 * The plants, potted.
 *
 * Each one is drawn in three layers: stems at the back, stems at the front, and
 * the pot. The two stem layers rock about the soil line slightly out of step,
 * which is what makes it read as a plant in a breeze rather than a picture being
 * tilted. The drawings inside the layers never redraw.
 *
 * Forms follow each plant's own record, as in `tools/gen-plants.py`: gerbera
 * leaves come only from the crown, bougainvillea colour is bracts in threes, and
 * the adenium's caudex sits above the soil.
 *
 * A plant with no drawing here gets a leafy one with no flower, because it must
 * not promise a bloom its record never claimed.
 */

/** Drawing grid. The soil line is y = 104, and stems pivot there. */
const W = 120;
const H = 150;
const PIVOT = `50% ${((104 / H) * 100).toFixed(1)}%`;

const Leaf = ({ x, y, l, w, a, c }: { x: number; y: number; l: number; w: number; a: number; c: string }) => (
  <G transform={`translate(${x} ${y}) rotate(${a})`}>
    <Path
      d={`M0 0C${w / 2} ${-l * 0.22} ${w / 2} ${-l * 0.68} 0 ${-l}C${-w / 2} ${-l * 0.68} ${-w / 2} ${-l * 0.22} 0 0Z`}
      fill={c}
    />
    <Path d={`M0 ${-l * 0.08}L0 ${-l * 0.8}`} stroke={ink.forest} strokeWidth={0.8} opacity={0.25} />
  </G>
);

const Stem = ({ d, w = 2.4, c = ink.stem }: { d: string; w?: number; c?: string }) => (
  <Path d={d} stroke={c} strokeWidth={w} strokeLinecap="round" fill="none" />
);

/** `n` rounded petals around a centre. */
const Petals = ({ n, r, rx, ry, c, turn = 0 }: { n: number; r: number; rx: number; ry: number; c: string; turn?: number }) => (
  <>
    {Array.from({ length: n }, (_, i) => (
      <G key={i} transform={`rotate(${turn + (i * 360) / n})`}>
        <Ellipse cx={0} cy={-r} rx={rx} ry={ry} fill={c} />
      </G>
    ))}
  </>
);

type Bloom = { x: number; y: number; r: number; a?: number };

const Rose = ({ x, y, r }: Bloom) => (
  <G transform={`translate(${x} ${y}) scale(${r / 10})`}>
    <Petals n={6} r={5.6} rx={4.8} ry={4.6} c={ink.roseDeep} />
    <Petals n={5} r={4} rx={4} ry={3.8} c={ink.rose} turn={20} />
    <Petals n={4} r={2} rx={2.6} ry={2.4} c={ink.roseDeep} turn={10} />
    <Circle r={1.7} fill={ink.rose} />
  </G>
);

const Gerbera = ({ x, y, r, a = 0 }: Bloom) => (
  <G transform={`translate(${x} ${y}) rotate(${a}) scale(${r / 10})`}>
    <Petals n={16} r={6.4} rx={1.5} ry={3.6} c={ink.coralDeep} turn={11} />
    <Petals n={16} r={5.8} rx={1.5} ry={3.6} c={ink.coral} />
    <Circle r={2.9} fill={ink.disc} />
    <Circle r={1.4} fill={ink.marigoldDeep} />
  </G>
);

const Jasmine = ({ x, y, r, a = 0 }: Bloom) => (
  <G transform={`translate(${x} ${y}) rotate(${a}) scale(${r / 10})`}>
    <Circle r={10.4} fill={ink.leafDeep} opacity={0.35} />
    <Petals n={7} r={5.6} rx={2.9} ry={4.4} c={ink.white} />
    <Petals n={5} r={2.6} rx={2} ry={2.6} c={ink.chalk} turn={20} />
    <Circle r={1.4} fill={ink.sun} />
  </G>
);

const Bracts = ({ x, y, r, a = 0 }: Bloom) => (
  <G transform={`translate(${x} ${y}) rotate(${a}) scale(${r / 10})`}>
    {[0, 120, 240].map((turn) => (
      <G key={turn} transform={`rotate(${turn})`}>
        <Path
          d="M0 -1C7 -4 6 -9.5 0 -12.5C-6 -9.5 -7 -4 0 -1Z"
          fill={turn === 120 ? ink.magentaDeep : ink.magenta}
        />
      </G>
    ))}
    <Circle r={1.9} fill={ink.chalk} />
  </G>
);

const AdeniumBloom = ({ x, y, r, a = 0 }: Bloom) => (
  <G transform={`translate(${x} ${y}) rotate(${a}) scale(${r / 10})`}>
    <Petals n={5} r={5.6} rx={4.1} ry={4.6} c={ink.adeniumDeep} />
    <Petals n={5} r={5} rx={3.3} ry={3.9} c={ink.adenium} />
    <Circle r={2.6} fill={ink.chalk} />
    <Circle r={1.2} fill={ink.sun} />
  </G>
);

/* ------------------------------------------------------------------ pots ---- */

/** Hand-thrown terracotta with a chalk alpona band. */
const TerracottaPot = () => (
  <>
    <Path d="M34 110L86 110L79 147Q78.5 149 76 149L44 149Q41.5 149 41 147Z" fill={ink.terracotta} />
    <Path d="M72 110L86 110L79 147Q78.5 149 76 149L68 149Z" fill={ink.terracottaDeep} opacity={0.45} />
    <Path
      d="M38 127l4 -5l4 5l4 -5l4 5l4 -5l4 5l4 -5l4 5l4 -5l4 5l4 -5"
      stroke={ink.chalk} strokeWidth={1.8} fill="none" strokeLinejoin="round" strokeLinecap="round"
    />
    <Path d="M42 133L78 133" stroke={ink.chalk} strokeWidth={1.6} strokeDasharray="0.1 4.4" strokeLinecap="round" />
    <Path d="M33 101L87 101Q89 101 89 103L88 111Q88 112.5 86 112.5L34 112.5Q32 112.5 32 111L31 103Q31 101 33 101Z" fill={ink.terracottaLight} />
    <Path d="M33 101L87 101Q89 101 89 103L88.8 104.5L31.2 104.5L31 103Q31 101 33 101Z" fill={ink.soil} />
  </>
);

/** Blue glazed ceramic. */
const GlazedPot = () => (
  <>
    <Path d="M35 106Q28 132 44 149L76 149Q92 132 85 106Z" fill={ink.glaze} />
    <Path d="M74 106Q80 132 66 149L76 149Q92 132 85 106Z" fill={ink.glazeDeep} opacity={0.6} />
    <Path d="M33 124Q60 132 87 124" stroke={ink.waterLight} strokeWidth={2} fill="none" />
    <Path d="M34 130Q60 138 86 130" stroke={ink.chalk} strokeWidth={1.4} strokeDasharray="0.1 4.6" strokeLinecap="round" fill="none" />
    <Path d="M34 101L86 101Q88 101 88 103.5L87 109Q87 110 85 110L35 110Q33 110 33 109L32 103.5Q32 101 34 101Z" fill={ink.water} />
    <Path d="M34 101L86 101Q88 101 88 103.5L87.9 104.5L32.1 104.5L32 103.5Q32 101 34 101Z" fill={ink.soil} />
  </>
);

/** The wide cement bowl adeniums and bougainvilleas are sold in. */
const CementBowl = () => (
  <>
    <Path d="M24 110L96 110Q92 144 76 149L44 149Q28 144 24 110Z" fill={ink.cement} />
    <Path d="M80 110L96 110Q92 144 76 149L66 149Q79 138 80 110Z" fill={ink.cementDeep} opacity={0.5} />
    <Path d="M30 124L90 124" stroke={ink.terracotta} strokeWidth={3} />
    <Path d="M23 102L97 102Q99 102 99 104L98 110.5Q98 112 96 112L24 112Q22 112 22 110.5L21 104Q21 102 23 102Z" fill="#DDD8CD" />
    <Path d="M23 102L97 102Q99 102 99 104L98.9 105L21.1 105L21 104Q21 102 23 102Z" fill={ink.soil} />
  </>
);

/* ---------------------------------------------------------------- plants ---- */

type Drawing = { back: React.ReactNode; front: React.ReactNode; pot: React.ReactNode };

const DRAWINGS: Record<string, Drawing> = {
  rosa: {
    pot: <TerracottaPot />,
    back: (
      <>
        <Stem d="M57 106Q44 80 34 52" />
        <Stem d="M63 106Q76 82 88 60" />
        <Leaf x={48} y={86} l={24} w={14} a={-72} c={ink.leafDeep} />
        <Leaf x={41} y={68} l={20} w={12} a={-88} c={ink.leaf} />
        <Leaf x={43} y={72} l={19} w={12} a={48} c={ink.leafDeep} />
        <Leaf x={74} y={86} l={24} w={14} a={70} c={ink.leafDeep} />
        <Leaf x={82} y={72} l={20} w={12} a={84} c={ink.leaf} />
        <Leaf x={80} y={76} l={18} w={11} a={-40} c={ink.leafLight} />
        <Rose x={33} y={48} r={14} />
        <Rose x={90} y={56} r={13} />
      </>
    ),
    front: (
      <>
        <Stem d="M60 106Q58 70 62 34" w={2.8} />
        <Leaf x={59} y={94} l={26} w={16} a={-52} c={ink.leaf} />
        <Leaf x={60} y={92} l={26} w={16} a={50} c={ink.leaf} />
        <Leaf x={60} y={70} l={21} w={13} a={-62} c={ink.leafLight} />
        <Leaf x={60} y={64} l={21} w={13} a={62} c={ink.leaf} />
        <Rose x={62} y={27} r={18} />
      </>
    ),
  },

  'jasminum-sambac': {
    pot: <GlazedPot />,
    back: (
      <>
        <Stem d="M58 106Q38 76 22 74" />
        <Stem d="M62 106Q84 74 100 76" />
        <Stem d="M60 106Q50 66 40 44" />
        <Leaf x={52} y={94} l={28} w={19} a={-66} c={ink.leafDeep} />
        <Leaf x={68} y={94} l={28} w={19} a={66} c={ink.leafDeep} />
        <Leaf x={38} y={80} l={22} w={15} a={-24} c={ink.leafDeep} />
        <Leaf x={84} y={80} l={22} w={15} a={24} c={ink.leafDeep} />
        <Leaf x={28} y={75} l={20} w={13} a={-100} c={ink.leaf} />
        <Leaf x={94} y={75} l={20} w={13} a={100} c={ink.leaf} />
        <Leaf x={48} y={64} l={22} w={15} a={-72} c={ink.leafDeep} />
        <Jasmine x={24} y={70} r={8.5} />
        <Jasmine x={99} y={72} r={8} a={20} />
      </>
    ),
    front: (
      <>
        <Stem d="M60 106Q60 70 68 30" w={2.8} />
        <Leaf x={60} y={98} l={26} w={18} a={-34} c={ink.leaf} />
        <Leaf x={60} y={98} l={26} w={18} a={36} c={ink.leafLight} />
        <Leaf x={61} y={76} l={25} w={17} a={-50} c={ink.leaf} />
        <Leaf x={62} y={72} l={25} w={17} a={58} c={ink.leaf} />
        <Leaf x={64} y={52} l={22} w={15} a={-52} c={ink.leafLight} />
        <Leaf x={66} y={46} l={22} w={15} a={62} c={ink.leaf} />
        <Leaf x={68} y={32} l={18} w={12} a={8} c={ink.leafLight} />
        <Jasmine x={46} y={50} r={10} />
        <Jasmine x={84} y={48} r={9.5} a={15} />
        <Jasmine x={64} y={72} r={9} a={30} />
        <Jasmine x={67} y={26} r={8.5} a={10} />
      </>
    ),
  },

  'bougainvillea-glabra': {
    pot: <CementBowl />,
    back: (
      <>
        <Stem d="M58 106Q46 56 16 58" w={3} />
        <Stem d="M62 106Q78 50 106 64" w={3} />
        <Leaf x={40} y={66} l={18} w={13} a={-140} c={ink.leafDeep} />
        <Leaf x={52} y={84} l={20} w={14} a={-70} c={ink.leafDeep} />
        <Leaf x={82} y={66} l={18} w={13} a={140} c={ink.leafDeep} />
        <Leaf x={70} y={84} l={20} w={14} a={70} c={ink.leafDeep} />
        <Bracts x={16} y={64} r={10.9} a={-15} />
        <Bracts x={28} y={54} r={12.8} a={30} />
        <Bracts x={41} y={62} r={10.9} a={80} />
        <Bracts x={106} y={70} r={10.9} a={15} />
        <Bracts x={95} y={57} r={12.8} a={50} />
        <Bracts x={82} y={64} r={10.9} a={5} />
      </>
    ),
    front: (
      <>
        <Stem d="M60 106Q56 66 62 24" w={3.4} c={ink.caudexShade} />
        <Leaf x={58} y={88} l={20} w={14} a={-40} c={ink.leaf} />
        <Leaf x={59} y={86} l={20} w={14} a={44} c={ink.leafLight} />
        <Leaf x={58} y={64} l={18} w={13} a={-60} c={ink.leaf} />
        <Leaf x={60} y={56} l={18} w={13} a={64} c={ink.leaf} />
        <Bracts x={47} y={42} r={13.4} a={12} />
        <Bracts x={74} y={38} r={13.4} a={44} />
        <Bracts x={60} y={24} r={14.7} a={0} />
        <Bracts x={61} y={52} r={12.2} a={64} />
      </>
    ),
  },

  'gerbera-jamesonii': {
    pot: <TerracottaPot />,
    back: (
      <>
        <Leaf x={60} y={106} l={44} w={20} a={-66} c={ink.leafDeep} />
        <Leaf x={60} y={106} l={44} w={20} a={66} c={ink.leafDeep} />
        <Stem d="M58 106Q50 78 32 60" w={2.8} />
        <Stem d="M62 106Q72 80 90 66" w={2.8} />
        <Gerbera x={31} y={56} r={16} a={-10} />
        <Gerbera x={91} y={62} r={15} a={12} />
      </>
    ),
    front: (
      <>
        <Stem d="M60 106Q58 66 62 34" w={3} />
        <Leaf x={60} y={107} l={36} w={18} a={-38} c={ink.leaf} />
        <Leaf x={60} y={107} l={36} w={18} a={40} c={ink.leaf} />
        <Leaf x={60} y={108} l={24} w={15} a={4} c={ink.leafLight} />
        <Gerbera x={62} y={28} r={20} />
      </>
    ),
  },

  'adenium-obesum': {
    pot: <CementBowl />,
    back: (
      <>
        <Stem d="M54 80Q40 62 30 44" w={5} c={ink.caudexShade} />
        <Stem d="M66 80Q82 64 92 48" w={5} c={ink.caudexShade} />
        <Leaf x={40} y={60} l={20} w={11} a={-84} c={ink.leafDeep} />
        <Leaf x={36} y={52} l={18} w={11} a={56} c={ink.leaf} />
        <Leaf x={82} y={62} l={20} w={11} a={82} c={ink.leafDeep} />
        <Leaf x={87} y={54} l={18} w={11} a={-54} c={ink.leaf} />
        <AdeniumBloom x={27} y={38} r={12.5} />
        <AdeniumBloom x={95} y={42} r={12} a={20} />
      </>
    ),
    front: (
      <>
        <Stem d="M60 78Q59 54 61 34" w={5} c={ink.caudexShade} />
        <Path
          d="M60 108C40 108 32 102 36 92C40 82 52 82 55 72L65 72C68 82 80 82 84 92C88 102 80 108 60 108Z"
          fill={ink.caudex}
        />
        <Path d="M42 97Q60 103 78 97M48 88Q60 92 72 88" stroke={ink.caudexShade} strokeWidth={1.4} opacity={0.6} fill="none" />
        <Leaf x={60} y={50} l={20} w={11} a={-70} c={ink.leaf} />
        <Leaf x={60} y={48} l={20} w={11} a={70} c={ink.leafLight} />
        <AdeniumBloom x={61} y={27} r={15} a={8} />
      </>
    ),
  },
};

const LEAFY: Drawing = {
  pot: <TerracottaPot />,
  back: (
    <>
      <Leaf x={58} y={104} l={52} w={24} a={-56} c={ink.leafDeep} />
      <Leaf x={62} y={104} l={52} w={24} a={56} c={ink.leafDeep} />
      <Leaf x={58} y={90} l={48} w={23} a={-28} c={ink.leaf} />
      <Leaf x={62} y={90} l={48} w={23} a={30} c={ink.leafDeep} />
    </>
  ),
  front: (
    <>
      <Stem d="M60 106Q59 80 60 60" w={3} />
      <Leaf x={60} y={100} l={38} w={20} a={-42} c={ink.leafLight} />
      <Leaf x={60} y={98} l={38} w={20} a={44} c={ink.leaf} />
      <Leaf x={60} y={76} l={58} w={26} a={-2} c={ink.leafLight} />
    </>
  ),
};

const Layer = ({ children }: { children: React.ReactNode }) => (
  <Svg width="100%" height="100%" viewBox={`0 0 ${W} ${H}`}>
    {children}
  </Svg>
);

/** A plant's height at a given width. */
export const plantHeight = (width: number) => (width * H) / W;

/**
 * One potted plant. Decorative: whatever it stands for is always named in text
 * next to it, or in the label of the button that wraps it.
 */
export const PottedPlant = ({
  plantId,
  width = 90,
  phase = 0,
}: {
  plantId: string;
  width?: number;
  /** Any number. Neighbours with different phases do not move in step. */
  phase?: number;
}) => {
  const { back, front, pot } = DRAWINGS[plantId] ?? LEAFY;
  return (
    <View
      style={{ width, height: plantHeight(width) }}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Sway style={StyleSheet.absoluteFill} origin={PIVOT} degrees={3} duration={4600 + (phase % 3) * 420} delay={180 * phase}>
        <Layer>{back}</Layer>
      </Sway>
      <Sway style={StyleSheet.absoluteFill} origin={PIVOT} degrees={-2.2} duration={3900 + (phase % 3) * 360} delay={180 * phase + 260}>
        <Layer>{front}</Layer>
      </Sway>
      <View style={StyleSheet.absoluteFill}><Layer>{pot}</Layer></View>
    </View>
  );
};
