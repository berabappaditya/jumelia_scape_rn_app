import React from 'react';
import { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import { ink } from './palette';
import { Backdrop, Leaf } from './parts';
import { Bloom, Bud, Caudex, Potted, type PlantKind } from './plants';

/**
 * Close-ups of what is wrong.
 *
 * Someone with a sick plant does not know the word "chlorosis" and cannot find it
 * in a list. They can match a picture. Each of these exaggerates the one feature
 * that separates it from its look-alikes, and nothing else.
 */
export type SymptomPic =
  | 'lowerYellow' | 'veins' | 'spots' | 'mildew' | 'crispEdge' | 'webbing' | 'aphids' | 'mealybug' | 'whitefly'
  | 'chewed' | 'blackTip' | 'thrips' | 'budBorer' | 'softBase' | 'crownRot' | 'leafDrop' | 'noFlowers' | 'wrinkled' | 'sucker';

const BigLeaf = ({ fill = ink.leaf, vein = ink.leafDeep, children }: { fill?: string; vein?: string; children?: React.ReactNode }) => (
  <G transform="translate(106 196) rotate(34)">
    <Path d="M0 26 L0 0" stroke={ink.stem} strokeWidth={8} strokeLinecap="round" />
    <Path d="M0 0 C76 -44 66 -140 0 -186 C-66 -140 -76 -44 0 0 Z" fill={fill} />
    <Path d="M0 0 L0 -170 M0 -36 L36 -66 M0 -36 L-36 -66 M0 -76 L40 -106 M0 -76 L-40 -106 M0 -114 L28 -138 M0 -114 L-28 -138" stroke={vein} strokeWidth={4} strokeLinecap="round" fill="none" />
    {children}
  </G>
);

const Shoot = ({ plant, children }: { plant: PlantKind; children?: React.ReactNode }) => (
  <G>
    <Path d="M160 220 C160 160 156 110 160 72" stroke={plant === 'adenium-obesum' ? ink.caudexShade : ink.stem} strokeWidth={9} fill="none" />
    <Leaf x={159} y={160} len={78} w={42} rot={-62} />
    <Leaf x={159} y={142} len={78} w={42} rot={62} fill={ink.leafDeep} />
    <Bud plant={plant} x={160} y={80} s={3.4} />
    {children}
  </G>
);

export function SymptomArt({ pic, plant }: { pic: SymptomPic; plant: PlantKind }) {
  const potted = (stage: React.ComponentProps<typeof Potted>['stage'], extra?: { yellowing?: boolean }) => (
    <Potted plant={plant} stage={stage} x={160} top={138} w={96} h={62} s={1.08} {...extra} />
  );
  const close = <Backdrop sky="#F3F0E4" floor={false} />;

  switch (pic) {
    case 'lowerYellow':
      return <G><Backdrop sky="#F3F0E4" />{potted('leafy', { yellowing: true })}</G>;
    case 'veins':
      return <G>{close}<BigLeaf fill="#EBD873" vein={ink.leafDeep} /></G>;
    case 'spots':
      return (
        <G>{close}
          <BigLeaf>
            {[[-22, -60, 9], [20, -88, 11], [-14, -112, 8], [26, -54, 7], [6, -140, 7], [-34, -88, 6]].map(([x, y, r], i) => (
              <G key={i}><Circle cx={x} cy={y} r={r + 4} fill={ink.leafYellow} /><Circle cx={x} cy={y} r={r} fill={ink.woodDark} /></G>
            ))}
          </BigLeaf>
        </G>
      );
    case 'mildew':
      return (
        <G>{close}
          <BigLeaf>
            {[[-18, -66, 20], [22, -92, 23], [-10, -124, 17], [18, -46, 13]].map(([x, y, r], i) => <Ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.75} fill="#fff" opacity={0.86} />)}
          </BigLeaf>
        </G>
      );
    case 'crispEdge':
      return (
        <G>{close}
          <BigLeaf>
            <Path d="M0 0 C76 -44 66 -140 0 -186 C-66 -140 -76 -44 0 0 Z" fill="none" stroke={ink.leafBrown} strokeWidth={15} />
            <Path d="M0 -186 C16 -174 28 -160 34 -146 L0 -130 L-34 -146 C-28 -160 -16 -174 0 -186 Z" fill={ink.leafBrown} />
          </BigLeaf>
        </G>
      );
    case 'webbing':
      return (
        <G>{close}
          <BigLeaf fill="#9DAE78">
            {Array.from({ length: 34 }, (_, i) => <Circle key={i} cx={-34 + ((i * 37) % 70)} cy={-30 - ((i * 53) % 118)} r={1.9} fill="#EFE6B8" />)}
            {[[10, -56], [-20, -92], [16, -118]].map(([x, y], i) => <Circle key={`m${i}`} cx={x} cy={y} r={3.4} fill={ink.bad} />)}
          </BigLeaf>
          <Path d="M96 178 L176 96 M96 178 L142 82 M96 178 L198 126 M116 150 Q136 148 148 158 M124 122 Q150 124 166 146 M136 98 Q172 106 186 134" stroke="#fff" strokeWidth={2} fill="none" />
        </G>
      );
    case 'aphids':
      return (
        <G>{close}
          <Shoot plant={plant}>
            {[[150, 96], [158, 104], [168, 98], [152, 112], [166, 112], [158, 120], [150, 126], [168, 124], [146, 84], [174, 86], [162, 132], [154, 138]].map(([x, y], i) => (
              <G key={i}><Ellipse cx={x} cy={y} rx={5} ry={4} fill={i % 3 ? '#4E6B2C' : '#2F3A22'} /><Circle cx={x + 4} cy={y - 2} r={1.8} fill="#1c2414" /></G>
            ))}
          </Shoot>
        </G>
      );
    case 'mealybug':
      return (
        <G>{close}
          <Shoot plant={plant}>
            {[[150, 152], [160, 158], [168, 146], [154, 142], [172, 138], [150, 94], [168, 92]].map(([x, y], i) => (
              <G key={i}><Ellipse cx={x} cy={y} rx={10} ry={7.5} fill="#fff" stroke="#D9D6CB" strokeWidth={1.4} /><Path d={`M${x - 5} ${y - 2} L${x + 5} ${y - 2} M${x - 5} ${y + 2} L${x + 5} ${y + 2}`} stroke="#D9D6CB" strokeWidth={1.3} /></G>
            ))}
          </Shoot>
        </G>
      );
    case 'whitefly':
      return (
        <G>{close}
          <BigLeaf />
          {[[214, 54], [240, 80], [226, 104], [262, 52], [258, 112], [196, 30], [172, 96], [142, 120], [186, 74]].map(([x, y], i) => (
            <G key={i} transform={`translate(${x} ${y}) rotate(${i * 40})`}><Ellipse cx={-4} cy={0} rx={6.5} ry={3.8} fill="#fff" stroke="#C9C6B8" strokeWidth={1} transform="rotate(24)" /><Ellipse cx={4} cy={0} rx={6.5} ry={3.8} fill="#fff" stroke="#C9C6B8" strokeWidth={1} transform="rotate(-24)" /><Circle r={2.2} fill={ink.leafYellow} /></G>
          ))}
        </G>
      );
    case 'chewed':
      return (
        <G>{close}
          <BigLeaf>
            {[[52, -76, 21], [44, -118, 16], [-54, -70, 17], [-40, -128, 18], [12, -176, 13]].map(([x, y, r], i) => <Circle key={i} cx={x} cy={y} r={r} fill="#F3F0E4" />)}
          </BigLeaf>
          <G>{[0, 1, 2, 3, 4, 5].map((i) => <Circle key={i} cx={128 + i * 13} cy={156 - i * 11 - (i === 2 || i === 3 ? 7 : 0)} r={9.5} fill={i % 2 ? '#7FA33F' : '#94B94E'} />)}<Circle cx={194} cy={99} r={10} fill="#5E7D2C" /><Circle cx={197} cy={96} r={2} fill="#fff" /></G>
        </G>
      );
    case 'blackTip':
      return (
        <G>{close}
          <Path d="M160 220 L160 118" stroke={ink.stem} strokeWidth={15} />
          <Path d="M160 122 L160 40" stroke="#2C221B" strokeWidth={13} strokeLinecap="round" />
          <Path d="M160 122 L160 108" stroke={ink.woodDark} strokeWidth={15} />
          <Leaf x={156} y={178} len={74} w={40} rot={-62} /><Leaf x={164} y={164} len={74} w={40} rot={62} fill={ink.leafDeep} />
          <Leaf x={156} y={90} len={46} w={20} rot={-142} fill={ink.leafBrown} /><Leaf x={164} y={74} len={42} w={18} rot={146} fill={ink.woodDark} />
        </G>
      );
    case 'thrips':
      return (
        <G>{close}
          <Path d="M160 220 L160 120" stroke={ink.stem} strokeWidth={9} />
          <Bloom plant={plant} x={160} y={92} r={72} />
          <Path d="M112 72 l16 10 M118 122 l18 -8 M194 58 l-14 14 M204 118 l-18 -6 M154 34 l4 20 M168 146 l-4 -14" stroke="#EFE7DC" strokeWidth={5} strokeLinecap="round" />
          <Path d="M98 88 q-6 14 4 26 M222 80 q6 16 -4 28" stroke={ink.leafBrown} strokeWidth={8} strokeLinecap="round" fill="none" />
          {[[134, 60], [186, 98], [146, 128], [176, 44]].map(([x, y], i) => <Ellipse key={i} cx={x} cy={y} rx={5} ry={1.8} fill={ink.outline} transform={`rotate(${i * 50} ${x} ${y})`} />)}
        </G>
      );
    case 'budBorer':
      return (
        <G>{close}
          <Path d="M160 220 L160 150" stroke={ink.stem} strokeWidth={9} />
          <Bud plant={plant} x={160} y={164} s={8.4} />
          <Circle cx={172} cy={96} r={12} fill={ink.woodDark} />
          {[0, 1, 2, 3].map((i) => <Circle key={i} cx={178 + i * 11} cy={96 + (i % 2) * 4 - i * 2} r={7} fill={i % 2 ? '#94B94E' : '#7FA33F'} />)}
          <Circle cx={220} cy={88} r={7} fill={ink.outline} />
          <Bud plant={plant} x={74} y={204} rot={104} s={2.8} />
        </G>
      );
    case 'softBase':
      return plant === 'adenium-obesum' ? (
        <G>{close}
          <G transform="translate(160 174) scale(2.7)"><Caudex soft /></G>
          <Ellipse cx={204} cy={122} rx={24} ry={32} fill={ink.soilWet} opacity={0.75} />
          <Ellipse cx={126} cy={156} rx={26} ry={14} fill={ink.soilWet} opacity={0.6} />
          <Rect x={0} y={182} width={320} height={38} fill={ink.soilWet} />
        </G>
      ) : (
        <G>{close}
          <Path d="M160 190 L160 20" stroke={ink.stem} strokeWidth={22} />
          <Path d="M160 196 L160 112" stroke={ink.soilWet} strokeWidth={26} strokeLinecap="round" />
          <Path d="M147 124 q8 -10 13 0 q7 -10 13 0" fill={ink.woodDark} />
          <Leaf x={150} y={74} len={74} w={36} rot={-128} fill={ink.leafYellow} /><Leaf x={170} y={54} len={74} w={36} rot={130} fill="#C9BE62" />
          <Rect x={0} y={182} width={320} height={38} fill={ink.soilWet} />
        </G>
      );
    case 'crownRot':
      return (
        <G>{close}
          <Rect x={0} y={178} width={320} height={42} fill={ink.soilWet} />
          {([[-104, ink.leafYellow], [104, '#C9BE62'], [-74, ink.leaf], [74, ink.leaf]] as const).map(([r, f], i) => <Leaf key={i} x={160} y={172} rot={r} len={118} w={48} fill={f} />)}
          <Path d="M160 172 C170 140 190 128 216 132" stroke={ink.stem} strokeWidth={8} fill="none" />
          <Ellipse cx={160} cy={172} rx={36} ry={20} fill={ink.woodDark} /><Ellipse cx={160} cy={174} rx={24} ry={12} fill="#2C221B" />
        </G>
      );
    case 'leafDrop':
      return (
        <G><Backdrop sky="#F3F0E4" />{potted('bare')}
          {[[66, 196, 80], [92, 208, -70], [226, 204, 76], [250, 194, -80], [274, 208, 60], [212, 92, 150], [104, 104, 200]].map(([x, y, r], i) => <Leaf key={i} x={x} y={y} rot={r} len={22} w={13} fill={i % 2 ? ink.leafYellow : ink.leaf} />)}
        </G>
      );
    case 'noFlowers':
      return <G><Backdrop sky="#F3F0E4" />{potted('leafy')}<G transform="translate(262 48)"><Circle r={27} fill="#fff" /><Bloom plant={plant} x={0} y={0} r={18} /><Path d="M-19 -19 L19 19" stroke={ink.bad} strokeWidth={6} strokeLinecap="round" /></G></G>;
    case 'wrinkled':
      return (
        <G>{close}
          <G transform="translate(160 174) scale(2.7)"><Caudex /></G>
          <Path d="M104 118 q14 10 30 4 M100 138 q20 12 44 4 M186 116 q14 6 28 -4 M176 138 q22 8 44 -4 M116 100 q14 6 26 2 M178 98 q12 6 24 0" stroke={ink.woodDark} strokeWidth={4} fill="none" strokeLinecap="round" />
          <Rect x={0} y={182} width={320} height={38} fill={ink.soilDry} />
        </G>
      );
    case 'sucker':
      return (
        <G><Backdrop sky="#F3F0E4" />{potted('bloom')}
          <Path d="M176 134 C214 122 228 80 228 22" stroke="#8DBB7C" strokeWidth={6} fill="none" strokeLinecap="round" />
          {[[218, 88, 62], [224, 66, -60], [228, 44, 58], [228, 26, -10]].map(([x, y, r], i) => <Leaf key={i} x={x} y={y} rot={r} len={28} w={14} fill={ink.leafLight} />)}
        </G>
      );
  }
}
