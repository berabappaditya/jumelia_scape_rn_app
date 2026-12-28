import React from 'react';
import { Circle, Ellipse, G, Line, Path, Rect } from 'react-native-svg';
import { ink, MATERIAL } from './palette';
import {
  Arrow, Backdrop, Brick, CalendarPage, Clock, Cloud, CutPot, Drop, FLOOR_Y, Leaf, Mark, PinchHand, PointingHand,
  Pot, Roots, RoseLeaf, SCENE_W, Secateurs, Sparkle, SplitBackdrop, Sun, Tag, WateringCan,
} from './parts';
import { Bloom, Bud, Caudex, PlantFigure, Potted, type PlantKind, type Stage } from './plants';
import type { Motion } from './motion';
import { SymptomArt, type SymptomPic } from './symptoms';

/**
 * Every picture the guide can show.
 *
 * A lesson step names a scene and its few parameters; the plant is supplied by
 * the player. Adding a step to a guide is a content change. Only a genuinely new
 * *action* needs new code here.
 */
export type SceneSpec =
  /** The plant in its pot at one moment in its life. */
  | { k: 'plant'; stage: Stage; tag?: string; sparkle?: boolean }
  /** The potting recipe, drawn as layers in proportion. */
  | { k: 'mix'; parts: { material: string; parts: number }[] }
  /** Water poured through, running out of the hole. */
  | { k: 'drain'; tag?: string }
  /** Right planting depth beside the wrong one. */
  | { k: 'depth' }
  | { k: 'potSize'; best: 'snug' | 'big'; tag?: string }
  | { k: 'rest'; days: string; where: 'shade' | 'dry'; stage?: Stage | 'empty' }
  | { k: 'sun'; hours: number; when: 'day' | 'morning' }
  | { k: 'finger'; depth: string }
  | { k: 'lift' }
  | { k: 'droop' }
  | { k: 'pour'; where: 'base' | 'rim' }
  | { k: 'feed'; tag?: string; what: 'granules' | 'liquid' }
  | { k: 'noFeed' }
  | { k: 'cutAngle' }
  | { k: 'cutBack'; tag: string }
  | { k: 'openCentre' }
  | { k: 'deadhead'; tag?: string }
  | { k: 'twist' }
  /** One crowded clump becoming two plants. */
  | { k: 'divide' }
  | { k: 'disbud' }
  | { k: 'shelter'; how: 'rain' | 'heat' | 'cold'; tag?: string }
  | { k: 'dryCycle' }
  | { k: 'train' }
  | { k: 'sucker' }
  | { k: 'press' }
  | { k: 'raise'; tag: string }
  | { k: 'pick' }
  | { k: 'underleaf' }
  | { k: 'mulch'; tag?: string }
  | { k: 'timeline'; marks: [string, string, string, string] }
  | { k: 'symptom'; pic: SymptomPic };

export type SceneLayer = { motion?: Motion; node: React.ReactNode };

const still = (node: React.ReactNode): SceneLayer => ({ node });

/** Three drops falling one after another. */
const drops = (x: number, y: number, dy: number, spread = 7, s = 0.75): SceneLayer[] =>
  [0, 1, 2].map((i) => ({
    motion: { kind: 'fall', dy, ms: 1100, delay: i * 360 },
    node: <Drop x={x + (i - 1) * spread} y={y} s={s} />,
  }));

/** The part that must stay above the soil. It differs by plant, and so does the picture. */
function DepthPlant({ plant, x, y }: { plant: PlantKind; x: number; y: number }) {
  switch (plant) {
    case 'rosa':
      return (
        <G>
          <PlantFigure plant={plant} stage="leafy" x={x} y={y - 8} s={0.72} />
          <Path d={`M${x} ${y + 12} L${x} ${y - 14}`} stroke={ink.wood} strokeWidth={6} />
          {/* The graft union: a knuckle on the stem. */}
          <Ellipse cx={x} cy={y - 8} rx={9} ry={7} fill={ink.wood} stroke={ink.woodDark} strokeWidth={1.5} />
        </G>
      );
    case 'adenium-obesum':
    case 'gerbera-jamesonii':
      return <PlantFigure plant={plant} stage="leafy" x={x} y={y} s={0.78} />;
    default:
      return (
        <G>
          <PlantFigure plant={plant} stage="leafy" x={x} y={y} s={0.72} />
          <Path d={`M${x} ${y + 6} L${x} ${y - 6}`} stroke={ink.woodDark} strokeWidth={6} strokeLinecap="round" />
        </G>
      );
  }
}

const SINK: Record<PlantKind, number> = {
  rosa: 22,
  'gerbera-jamesonii': 15,
  'adenium-obesum': 28,
  'bougainvillea-glabra': 22,
  'jasminum-sambac': 22,
};

export function buildScene(spec: SceneSpec, plant: PlantKind): SceneLayer[] {
  switch (spec.k) {
    case 'plant':
      return [
        still(
          <>
            <Backdrop sky={ink.skyWarm} />
            <Circle cx={160} cy={98} r={80} fill="#fff" opacity={0.5} />
            <Potted plant={plant} stage={spec.stage} x={160} top={132} w={94} h={66} s={plant === 'gerbera-jamesonii' ? 0.98 : 1.1} />
            {!!spec.tag && <Tag x={262} y={40}>{spec.tag}</Tag>}
          </>
        ),
        ...(spec.sparkle
          ? [{
              motion: { kind: 'pulse', ms: 900 } as Motion,
              node: <><Sparkle x={62} y={56} s={1.3} /><Sparkle x={256} y={72} s={1.1} /><Sparkle x={84} y={112} s={0.8} /><Sparkle x={236} y={28} s={0.8} /></>,
            }]
          : []),
      ];

    case 'mix': {
      const total = spec.parts.reduce((n, p) => n + p.parts, 0);
      let y = 184;
      const H = 128;
      // Thin layers sit closer together than their labels can. Push labels up
      // until each clears the one below, and let the leader line slant.
      let labelY = Infinity;
      return [
        still(
          <>
            <Backdrop sky={ink.skyWarm} />
            {/* A clear tub, so the proportions are the picture. */}
            <Rect x={88} y={48} width={144} height={142} rx={10} fill="#fff" opacity={0.75} />
            {spec.parts.map((p, i) => {
              const h = (p.parts / total) * H;
              y -= h;
              const m = MATERIAL[p.material] ?? MATERIAL.compost;
              labelY = Math.min(y + h / 2, labelY - 20);
              const n = Math.max(3, Math.round(h * 0.55));
              return (
                <G key={i}>
                  <Rect x={92} y={y} width={136} height={h + 0.6} fill={m.fill} />
                  {Array.from({ length: n }, (_, j) => (
                    <Circle key={j} cx={99 + ((j * 47 + i * 23) % 123)} cy={y + 3 + ((j * 29) % Math.max(1, h - 6))} r={p.material === 'cinder' ? 3.4 : 1.9} fill={m.speck} />
                  ))}
                  <Line x1={232} y1={y + h / 2} x2={248} y2={labelY} stroke={ink.outline} strokeWidth={2} />
                  <Tag x={266} y={labelY} size={11}>{String(p.parts)}</Tag>
                </G>
              );
            })}
            <Path d="M88 48 L88 180 Q88 190 98 190 L222 190 Q232 190 232 180 L232 48" stroke={ink.outline} strokeWidth={3} fill="none" strokeLinecap="round" />
          </>
        ),
        {
          motion: { kind: 'push', dy: 10, dx: -6 },
          node: (
            <G transform="translate(76 34) rotate(38)">
              <Rect x={-46} y={-5} width={46} height={10} rx={5} fill={ink.wood} />
              <Path d="M0 -13 L34 -11 Q50 0 34 11 L0 13 Z" fill={ink.steel} />
              <Path d="M6 -8 L32 -7 Q42 0 32 7 L6 8 Z" fill={ink.steelDeep} opacity={0.35} />
            </G>
          ),
        },
      ];
    }

    case 'drain':
      return [
        still(
          <>
            <Backdrop sky={ink.sky} />
            <Brick x={102} y={177} />
            <Brick x={172} y={177} />
            <CutPot x={150} top={78} w={118} h={98} soil={ink.soilWet} soilTop={16} />
            <Ellipse cx={150} cy={204} rx={44} ry={7} fill={ink.waterLight} />
            <Path d="M128 104 L128 150 M150 104 L150 160 M172 104 L172 150" stroke={ink.waterLight} strokeWidth={3} strokeDasharray="7 7" strokeLinecap="round" />
            <Clock x={48} y={72} r={24} />
            {!!spec.tag && <Tag x={48} y={116}>{spec.tag}</Tag>}
          </>
        ),
        { motion: { kind: 'sway', deg: 2, origin: [240, 60] }, node: <WateringCan x={176} y={42} s={0.95} /> },
        ...drops(164, 56, 32),
        ...drops(150, 176, 24, 5, 0.65),
      ];

    case 'depth': {
      const top = 112;
      const soilY = top + 14;
      return [
        still(
          <>
            <SplitBackdrop />
            <CutPot x={80} top={top} w={104} h={76} soilTop={14}>
              <Roots x={80} y={soilY + 4} s={1.02} />
            </CutPot>
            <DepthPlant plant={plant} x={80} y={soilY} />
            <CutPot x={240} top={top} w={104} h={76} soilTop={14}>
              <Roots x={240} y={soilY + SINK[plant] + 2} s={0.7} />
            </CutPot>
            <DepthPlant plant={plant} x={240} y={soilY + SINK[plant]} />
            {/* The soil drawn back over the wrong one, see-through so what is buried still shows. */}
            <Path d={`M193.6 ${soilY} L198 ${soilY + SINK[plant] + 8} L282 ${soilY + SINK[plant] + 8} L286.4 ${soilY} Z`} fill={ink.soil} opacity={0.72} />
            <Line x1={20} y1={soilY} x2={140} y2={soilY} stroke={ink.good} strokeWidth={2.5} strokeDasharray="6 5" />
            <Line x1={180} y1={soilY} x2={300} y2={soilY} stroke={ink.bad} strokeWidth={2.5} strokeDasharray="6 5" />
          </>
        ),
        {
          motion: { kind: 'push', dy: -5 },
          node: <Arrow d={`M136 ${soilY - 4} L136 ${soilY - 30}`} tip={[136, soilY - 31]} angle={-90} color={ink.good} />,
        },
      ];
    }

    case 'potSize': {
      const small = (x: number, ok: boolean) => (
        <G>
          <CutPot x={x} top={132} w={66} h={56} soilTop={8} soil={ok ? ink.soil : ink.soilDry}>
            <Roots x={x} y={142} s={0.98} />
          </CutPot>
          <PlantFigure plant={plant} stage={ok ? 'bloom' : 'droop'} x={x} y={140} s={0.68} />
        </G>
      );
      const large = (x: number, ok: boolean) => (
        <G>
          <CutPot x={x} top={104} w={132} h={84} soilTop={10} soil={ok ? ink.soil : ink.soilWet}>
            <Roots x={x} y={114} s={ok ? 1.5 : 0.62} />
            {!ok && <><Drop x={x - 38} y={146} s={0.7} /><Drop x={x + 36} y={140} s={0.7} /><Drop x={x - 18} y={170} s={0.7} /><Drop x={x + 20} y={168} s={0.7} /></>}
          </CutPot>
          <PlantFigure plant={plant} stage={ok ? 'bloom' : 'leafy'} x={x} y={112} s={ok ? 0.88 : 0.6} />
        </G>
      );
      return [
        still(
          <>
            <SplitBackdrop />
            {spec.best === 'snug' ? <>{small(80, true)}{large(240, false)}</> : <>{large(80, true)}{small(240, false)}</>}
            {!!spec.tag && <Tag x={80} y={204}>{spec.tag}</Tag>}
          </>
        ),
      ];
    }

    case 'rest':
      return [
        still(
          <>
            <Backdrop sky={spec.where === 'shade' ? ink.sky : ink.skyWarm} />
            {spec.where === 'shade' && (
              <>
                <Path d="M60 0 L320 0 L320 188 L200 188 Z" fill={ink.outline} opacity={0.08} />
                <Path d="M40 30 L300 14 L300 26 L40 42 Z" fill={ink.leafDeep} />
                <Path d="M52 42 L52 188 M288 26 L288 188" stroke={ink.wood} strokeWidth={5} />
              </>
            )}
            {spec.stage === 'empty'
              ? <CutPot x={176} top={116} w={104} h={80} soilTop={10} />
              : <Potted plant={plant} stage={spec.stage ?? 'leafy'} x={176} top={136} w={84} h={60} s={0.86} />}
          </>
        ),
        { motion: { kind: 'pulse', origin: [92, 112] }, node: <CalendarPage x={92} y={112} s={1.1}>{spec.days}</CalendarPage> },
        ...(spec.where === 'dry'
          ? [still(<><Drop x={262} y={92} s={2.1} fill={ink.waterLight} /><Line x1={242} y1={74} x2={282} y2={110} stroke={ink.bad} strokeWidth={5} strokeLinecap="round" /></>)]
          : []),
      ];

    case 'sun': {
      // One small sun per hour of direct light, along the arc the sun travels.
      const from = spec.when === 'morning' ? 192 : 200;
      const step = spec.when === 'morning' ? 14 : 140 / Math.max(1, spec.hours - 1);
      const pts = Array.from({ length: spec.hours }, (_, i) => {
        const a = ((from + i * step) * Math.PI) / 180;
        return [160 + 128 * Math.cos(a), 156 + 124 * Math.sin(a)] as const;
      });
      const lead = spec.when === 'morning' ? pts[1] : pts[Math.floor(pts.length / 2)];
      return [
        still(
          <>
            <Backdrop sky={spec.when === 'morning' ? ink.skyMorning : ink.skyWarm} />
            <Path d="M32 156 A128 124 0 0 1 288 156" stroke={ink.sun} strokeWidth={2.5} strokeDasharray="3 8" strokeLinecap="round" fill="none" />
            {pts.filter((p) => p !== lead).map(([sx, sy], i) => <Circle key={i} cx={sx} cy={sy} r={9} fill={ink.sun} />)}
            {spec.when === 'morning' && (
              <>
                <Path d="M206 66 L306 46 L306 58 L206 78 Z" fill={ink.leafDeep} />
                <Path d="M298 56 L298 188" stroke={ink.wood} strokeWidth={5} />
                <Path d="M206 78 L306 58 L306 188 L250 188 Z" fill={ink.outline} opacity={0.1} />
              </>
            )}
            <Potted plant={plant} stage="bloom" x={160} top={148} w={72} h={48} s={0.78} />
          </>
        ),
        { motion: { kind: 'pulse', ms: 1500, origin: [lead[0], lead[1]] }, node: <Sun x={lead[0]} y={lead[1]} r={17} /> },
      ];
    }

    case 'finger':
      return [
        still(
          <>
            <Backdrop sky={ink.mint} />
            <CutPot x={142} top={98} w={168} h={98} soilTop={14} dryDepth={30} soil={ink.soilWet}>
              <Roots x={104} y={114} s={1.4} />
            </CutPot>
            <PlantFigure plant={plant} stage="leafy" x={104} y={112} s={0.7} />
            <Line x1={236} y1={112} x2={236} y2={142} stroke={ink.outline} strokeWidth={2.5} />
            <Path d="M231 112 L241 112 M231 142 L241 142" stroke={ink.outline} strokeWidth={2.5} strokeLinecap="round" />
            <Tag x={272} y={127}>{spec.depth}</Tag>
          </>
        ),
        { motion: { kind: 'push', dy: 30, ms: 1500 }, node: <PointingHand x={176} y={112} s={0.92} /> },
      ];

    case 'lift':
      return [
        still(
          <>
            <SplitBackdrop />
            <PlantFigure plant={plant} stage="leafy" x={240} y={128} s={0.72} />
            <CutPot x={240} top={124} w={80} h={62} soil={ink.soilWet} soilTop={8} />
            <Drop x={226} y={156} s={0.7} /><Drop x={252} y={164} s={0.7} />
            <Arrow d="M296 118 L296 150" tip={[296, 152]} angle={90} color={ink.bad} />
          </>
        ),
        {
          motion: { kind: 'push', dy: -16 },
          node: (
            <>
              <PlantFigure plant={plant} stage="leafy" x={80} y={122} s={0.72} />
              <CutPot x={80} top={118} w={80} h={62} soil={ink.soilDry} soilTop={8} />
              <Path d="M22 172 C34 160 44 158 54 160 M138 172 C126 160 116 158 106 160" stroke={ink.skin} strokeWidth={13} strokeLinecap="round" fill="none" />
            </>
          ),
        },
      ];

    case 'droop':
      return [
        still(
          <>
            <Backdrop sky={ink.sky} />
            <Potted plant={plant} stage="droop" x={86} top={138} w={78} h={56} s={0.86} />
            <Potted plant={plant} stage="leafy" x={240} top={138} w={78} h={56} s={0.86} />
            <Arrow d="M140 110 C152 98 168 98 180 108" tip={[182, 110]} angle={42} />
            <Mark x={282} y={36} good />
          </>
        ),
        { motion: { kind: 'pulse', origin: [160, 74] }, node: <Drop x={160} y={74} s={2.2} /> },
      ];

    case 'pour': {
      const rim = spec.where === 'rim';
      return [
        still(
          <>
            <Backdrop sky={ink.sky} />
            <Brick x={92} y={182} />
            <Brick x={162} y={182} />
            <CutPot x={140} top={104} w={128} h={78} soilTop={14} soil={ink.soilWet}>
              <Roots x={rim ? 132 : 122} y={120} s={1.05} />
            </CutPot>
            <PlantFigure plant={plant} stage={rim ? 'bud' : 'leafy'} x={rim ? 132 : 122} y={118} s={0.74} />
            <Ellipse cx={140} cy={208} rx={38} ry={6} fill={ink.waterLight} />
            {rim && <G transform="translate(132 112)"><Circle r={15} fill="none" stroke={ink.bad} strokeWidth={2.6} strokeDasharray="5 4" /></G>}
          </>
        ),
        { motion: { kind: 'sway', deg: 2, origin: [250, 80] }, node: <WateringCan x={194} y={72} s={0.92} /> },
        ...drops(182, 84, 28, 6),
        ...drops(140, 184, 20, 5, 0.6),
      ];
    }

    case 'feed': {
      const liquid = spec.what === 'liquid';
      return [
        still(
          <>
            <Backdrop sky={ink.skyWarm} />
            <CutPot x={132} top={104} w={128} h={84} soilTop={14}>
              <Roots x={116} y={120} s={1.1} />
            </CutPot>
            <PlantFigure plant={plant} stage="bud" x={116} y={118} s={0.76} />
            {!liquid && [150, 158, 166, 173, 162].map((gx, i) => <Circle key={i} cx={gx} cy={117 - (i % 2) * 2} r={2.6} fill={ink.bone} />)}
            {!!spec.tag && <Tag x={244} y={150}>{spec.tag}</Tag>}
          </>
        ),
        liquid
          ? { motion: { kind: 'sway', deg: 2, origin: [240, 80] }, node: <WateringCan x={188} y={70} s={0.88} /> }
          : {
              motion: { kind: 'sway', deg: 4, origin: [250, 70] },
              node: (
                <G transform="translate(172 74) rotate(-14)">
                  <Rect x={18} y={-4} width={66} height={8} rx={4} fill={ink.steelDeep} />
                  <Ellipse cx={8} cy={0} rx={16} ry={10} fill={ink.steel} />
                  <Ellipse cx={8} cy={-3} rx={12} ry={6} fill={ink.bone} />
                  <Path d="M70 -12 L112 -14 L112 14 L70 12 Z" fill={ink.skin} />
                  <Rect x={106} y={-18} width={30} height={36} rx={4} fill={ink.sleeve} />
                </G>
              ),
            },
        ...(liquid
          ? drops(174, 84, 28, 6)
          : [0, 1, 2].map((i): SceneLayer => ({
              motion: { kind: 'fall', dy: 30, ms: 900, delay: i * 300 },
              node: <Circle cx={160 + i * 6} cy={84} r={2.8} fill={ink.cake} />,
            }))),
      ];
    }

    case 'noFeed':
      return [
        still(
          <>
            <Backdrop sky="#FBE3C8" />
            <Potted plant={plant} stage="leafy" x={122} top={138} w={84} h={58} s={0.9} />
            <G transform="translate(234 122)">
              <Path d="M-24 -26 L24 -26 L30 44 L-30 44 Z" fill={ink.cake} />
              <Path d="M-24 -26 L-18 -38 L18 -38 L24 -26 Z" fill="#E2BC68" />
              <Rect x={-19} y={-8} width={38} height={28} rx={4} fill={ink.paper} />
              <Leaf x={0} y={16} len={20} w={12} />
              <Circle cx={0} cy={6} r={46} fill="none" stroke={ink.bad} strokeWidth={7} />
              <Line x1={-32} y1={-26} x2={32} y2={38} stroke={ink.bad} strokeWidth={7} />
            </G>
          </>
        ),
        { motion: { kind: 'pulse', origin: [40, 42] }, node: <Sun x={40} y={42} r={19} /> },
      ];

    case 'cutAngle':
      return [
        still(
          <>
            <Backdrop sky={ink.mint} floor={false} />
            {/* Outward-facing bud, slope running away from it. */}
            <Path d="M112 220 L112 84 L136 108 L136 220 Z" fill={plant === 'adenium-obesum' ? ink.caudexShade : ink.stem} />
            <Path d="M112 84 L136 108" stroke={ink.bone} strokeWidth={6} strokeLinecap="round" />
            <Path d="M112 104 C96 100 88 90 88 76 C102 78 110 88 113 100 Z" fill="#8DBB7C" stroke={ink.leafDeep} strokeWidth={2} />
            <Leaf x={136} y={176} len={44} w={26} rot={66} />
            <Leaf x={112} y={196} len={42} w={24} rot={-64} fill={ink.leafDeep} />
            <Tag x={62} y={140}>5 mm</Tag>
            <Path d="M80 86 L64 126" stroke={ink.outline} strokeWidth={2} strokeDasharray="4 4" />
            <Tag x={176} y={134}>45°</Tag>
          </>
        ),
        { motion: { kind: 'push', dx: -14, dy: -4 }, node: <Secateurs x={150} y={92} s={1.5} rot={-10} /> },
      ];

    case 'cutBack':
      return [
        still(
          <>
            <Backdrop sky={ink.sky} />
            <G opacity={0.28}><PlantFigure plant={plant} stage="leafy" x={104} y={136} s={1.02} /></G>
            <Potted plant={plant} stage="bare" x={104} top={134} w={86} h={62} s={1.02} />
            <Line x1={34} y1={82} x2={178} y2={82} stroke={ink.bad} strokeWidth={3} strokeDasharray="8 6" strokeLinecap="round" />
            <Arrow d="M190 26 L190 72" tip={[190, 74]} angle={90} color={ink.bad} />
            <Tag x={234} y={36}>{spec.tag}</Tag>
          </>
        ),
        { motion: { kind: 'push', dx: -12 }, node: <Secateurs x={196} y={106} s={1.05} rot={8} /> },
      ];

    case 'openCentre':
      return [
        still(
          <>
            <Backdrop sky={ink.sky} floor={false} />
            {/* Looking straight down into the bush. */}
            <Circle cx={160} cy={110} r={92} fill={ink.pot} />
            <Circle cx={160} cy={110} r={82} fill={ink.soil} />
            {[20, 92, 164, 236, 308].map((a) => (
              <G key={a} transform={`rotate(${a} 160 110)`}>
                <Path d="M160 96 L160 38" stroke={ink.stem} strokeWidth={8} strokeLinecap="round" />
                <Leaf x={157} y={62} len={26} w={15} rot={-50} fill={ink.leaf} />
                <Leaf x={163} y={54} len={26} w={15} rot={50} fill={ink.leafDeep} />
                <Leaf x={160} y={44} len={26} w={15} fill={ink.leaf} />
              </G>
            ))}
            <Path d="M136 128 L188 88" stroke={ink.woodDark} strokeWidth={6} strokeLinecap="round" />
            <Path d="M142 86 L182 134" stroke={ink.woodDark} strokeWidth={6} strokeLinecap="round" />
            <Circle cx={162} cy={110} r={31} fill="none" stroke={ink.bad} strokeWidth={3} strokeDasharray="7 5" />
          </>
        ),
        { motion: { kind: 'push', dx: -8, dy: -5 }, node: <Secateurs x={192} y={122} s={1.15} rot={20} /> },
      ];

    case 'deadhead': {
      const rose = plant === 'rosa';
      return [
        still(
          <>
            <Backdrop sky={ink.mint} floor={false} />
            <Path d="M124 220 C124 160 122 100 126 52" stroke={plant === 'adenium-obesum' ? ink.caudexShade : ink.stem} strokeWidth={7} fill="none" />
            {rose ? (
              <><RoseLeaf x={124} y={146} rot={-62} s={2.1} /><RoseLeaf x={125} y={196} rot={64} s={2.1} fill={ink.leafDeep} /></>
            ) : (
              <><Leaf x={124} y={146} len={56} w={30} rot={-62} /><Leaf x={125} y={196} len={56} w={30} rot={64} fill={ink.leafDeep} /><Leaf x={124} y={88} len={36} w={20} rot={58} /></>
            )}
            {/* The bud that becomes the next flower. */}
            <Path d="M125 142 C134 138 138 130 137 122 C129 124 124 132 124 140 Z" fill="#8DBB7C" stroke={ink.leafDeep} strokeWidth={1.5} />
            <G opacity={0.9}><Bloom plant={plant} x={126} y={46} r={27} /></G>
            <G opacity={0.32}><Circle cx={126} cy={46} r={28} fill={ink.leafBrown} /></G>
            <Leaf x={78} y={104} len={16} w={12} rot={130} fill={ink.leafBrown} vein={false} />
            <Leaf x={164} y={96} len={15} w={11} rot={200} fill={ink.leafBrown} vein={false} />
            <Line x1={92} y1={132} x2={158} y2={106} stroke={ink.bad} strokeWidth={3} strokeDasharray="6 5" />
            {!!spec.tag && (
              <>
                <Path d="M64 60 L64 128 M57 60 L71 60 M57 128 L71 128" stroke={ink.outline} strokeWidth={2.5} strokeLinecap="round" />
                <Tag x={36} y={94} size={12}>{spec.tag}</Tag>
              </>
            )}
          </>
        ),
        { motion: { kind: 'push', dx: -13 }, node: <Secateurs x={148} y={114} s={1.35} rot={-8} /> },
      ];
    }

    case 'twist':
      return [
        still(
          <>
            <Backdrop sky={ink.skyMorning} />
            <Potted plant={plant} stage="leafy" x={134} top={138} w={92} h={60} s={1.05} />
            <Path d="M192 36 C212 38 220 56 208 72" stroke={ink.outline} strokeWidth={3.5} fill="none" strokeLinecap="round" />
            <Path d="M209 60 L206 74 L220 72" stroke={ink.outline} strokeWidth={3.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </>
        ),
        {
          motion: { kind: 'sway', deg: 7, origin: [134, 140] },
          node: (
            <>
              <Path d="M136 138 C146 108 150 76 152 48" stroke={ink.stem} strokeWidth={5} fill="none" strokeLinecap="round" />
              <Bloom plant={plant} x={152} y={42} r={22} />
              <Circle cx={152} cy={42} r={23} fill={ink.leafBrown} opacity={0.3} />
              <PinchHand x={145} y={112} s={0.92} rot={6} />
            </>
          ),
        },
      ];

    case 'divide':
      return [
        still(
          <>
            <Backdrop sky={ink.mint} />
            <CutPot x={76} top={124} w={104} h={66} soilTop={12}><Roots x={62} y={138} s={0.78} /><Roots x={92} y={138} s={0.78} /></CutPot>
            <PlantFigure plant={plant} stage="leafy" x={58} y={137} s={0.62} />
            <PlantFigure plant={plant} stage="leafy" x={94} y={137} s={0.62} />
            <Line x1={76} y1={82} x2={76} y2={184} stroke={ink.bad} strokeWidth={3} strokeDasharray="7 5" />
            <Arrow d="M136 150 L154 150" tip={[157, 150]} angle={0} />
          </>
        ),
        ...[202, 272].map((x, i): SceneLayer => ({
          motion: { kind: 'push', dx: i ? 5 : -5 },
          node: (
            <>
              <CutPot x={x} top={136} w={68} h={54} soilTop={9}><Roots x={x} y={148} s={0.8} /></CutPot>
              <PlantFigure plant={plant} stage="leafy" x={x} y={146} s={0.72} />
            </>
          ),
        })),
      ];

    case 'disbud':
      return [
        still(
          <>
            <Backdrop sky={ink.mint} floor={false} />
            <Path d="M136 220 L136 70" stroke={ink.stem} strokeWidth={8} />
            <Path d="M136 134 C118 126 104 114 96 96 M136 122 C152 114 164 104 170 92" stroke={ink.stem} strokeWidth={5} fill="none" />
            <RoseLeaf x={136} y={186} rot={-66} s={2} />
            <RoseLeaf x={136} y={194} rot={66} s={2} fill={ink.leafDeep} />
            <Bud plant={plant} x={136} y={80} s={3.4} />
            <Bud plant={plant} x={96} y={98} rot={-20} s={1.4} />
            <Circle cx={95} cy={88} r={21} fill="none" stroke={ink.bad} strokeWidth={3} strokeDasharray="6 5" />
            <Mark x={62} y={70} r={11} />
            <Mark x={136} y={16} r={11} good />
          </>
        ),
        { motion: { kind: 'push', dx: 14, dy: -10 }, node: <><Bud plant={plant} x={171} y={94} rot={20} s={1.4} /><PinchHand x={173} y={86} s={1.1} rot={-8} /></> },
      ];

    case 'shelter': {
      const pot = (
        <>
          <Brick x={122} y={177} /><Brick x={174} y={177} />
          <Potted plant={plant} stage="leafy" x={160} top={133} w={74} h={45} s={0.58} />
        </>
      );
      if (spec.how === 'rain') {
        return [
          still(
            <>
              <Backdrop sky={ink.skyRain} />
              <Cloud x={60} y={26} s={1.15} fill="#9FB0B8" /><Cloud x={250} y={22} s={1.3} fill="#AFBEC5" />
              {pot}
              <Path d="M84 46 L84 188 M236 64 L236 188" stroke={ink.wood} strokeWidth={5} />
              <Path d="M64 36 L262 62 L262 70 L64 44 Z" fill="#fff" opacity={0.75} />
              <Path d="M64 36 L262 62" stroke={ink.water} strokeWidth={2.5} />
              <Mark x={204} y={96} good r={12} />
            </>
          ),
          ...[24, 44, 280, 300].map((rx, i): SceneLayer => ({ motion: { kind: 'fall', dy: 120, ms: 900, delay: i * 210 }, node: <Drop x={rx} y={54} s={0.8} /> })),
          ...[104, 210].map((rx, i): SceneLayer => ({ motion: { kind: 'fall', dy: 14, ms: 700, delay: i * 260 }, node: <Drop x={rx} y={24 + i * 14} s={0.7} /> })),
        ];
      }
      if (spec.how === 'heat') {
        return [
          still(
            <>
              <Backdrop sky="#FBDDBB" />
              {pot}
              <Path d="M76 58 L76 188 M244 58 L244 188" stroke={ink.wood} strokeWidth={5} />
              <Rect x={62} y={50} width={196} height={11} fill={ink.leafDeep} />
              {Array.from({ length: 16 }, (_, i) => <Line key={i} x1={68 + i * 12} y1={50} x2={62 + i * 12} y2={61} stroke={ink.leafLight} strokeWidth={1.6} />)}
              <Path d="M76 61 L244 61 L268 188 L100 188 Z" fill={ink.outline} opacity={0.09} />
              {!!spec.tag && <Tag x={280} y={30}>{spec.tag}</Tag>}
            </>
          ),
          { motion: { kind: 'pulse', origin: [40, 30] }, node: <Sun x={40} y={30} r={16} /> },
        ];
      }
      return [
        still(
          <>
            <Backdrop sky="#33475A" />
            <Path d="M52 26 A20 20 0 1 0 72 52 A16 16 0 0 1 52 26 Z" fill={ink.sunLight} />
            <Sparkle x={110} y={34} s={0.5} /><Sparkle x={140} y={62} s={0.4} /><Sparkle x={86} y={84} s={0.4} />
            <Rect x={222} y={30} width={98} height={158} fill={ink.brick} />
            {[0, 1, 2, 3, 4, 5, 6].map((r) => <Line key={r} x1={222} y1={30 + r * 23} x2={320} y2={30 + r * 23} stroke={ink.potDeep} strokeWidth={2} />)}
            {[0, 1, 2, 3, 4, 5, 6].map((r) => <Line key={`v${r}`} x1={r % 2 ? 262 : 244} y1={30 + r * 23} x2={r % 2 ? 262 : 244} y2={Math.min(188, 53 + r * 23)} stroke={ink.potDeep} strokeWidth={2} />)}
            <Potted plant={plant} stage="leafy" x={170} top={132} w={80} h={62} s={0.76} />
          </>
        ),
        { motion: { kind: 'push', dx: -7 }, node: <Path d="M216 70 q-9 9 0 18 t0 18 M206 78 q-7 8 0 16 t0 16" stroke={ink.sun} strokeWidth={3.5} fill="none" strokeLinecap="round" /> },
      ];
    }

    case 'dryCycle': {
      const stages: { stage: Stage; soil: string; x: number }[] = [
        { stage: 'leafy', soil: ink.soilWet, x: 58 },
        { stage: plant === 'adenium-obesum' ? 'leafy' : 'droop', soil: ink.soilDry, x: 160 },
        { stage: 'bloom', soil: ink.soilWet, x: 262 },
      ];
      return [
        still(
          <>
            <Backdrop sky={ink.skyWarm} />
            {stages.map((p, i) => (
              <G key={i}>
                <CutPot x={p.x} top={134} w={64} h={54} soil={p.soil} soilTop={7} />
                <PlantFigure plant={plant} stage={p.stage} x={p.x} y={141} s={0.6} />
              </G>
            ))}
            {plant === 'adenium-obesum' && <Path d="M146 126 l5 5 M154 122 l4 7 M164 122 l-3 7 M173 126 l-5 5" stroke={ink.woodDark} strokeWidth={2} strokeLinecap="round" />}
            <Arrow d="M100 162 L116 162" tip={[118, 162]} angle={0} />
            <Arrow d="M202 162 L218 162" tip={[220, 162]} angle={0} />
            <Sun x={160} y={36} r={12} />
          </>
        ),
        ...drops(58, 26, 22, 9),
        ...drops(262, 26, 22, 9),
      ];
    }

    case 'train':
      return [
        still(
          <>
            <SplitBackdrop />
            <Path d="M14 70 L146 70 M14 108 L146 108 M30 54 L30 150 M130 54 L130 150" stroke={ink.wood} strokeWidth={4} strokeLinecap="round" />
            <Path d="M80 156 C80 120 74 108 24 107 M80 156 C80 116 90 108 138 107 M80 130 C80 84 92 72 138 70" stroke={ink.stem} strokeWidth={4} fill="none" />
            {[[34, 104], [54, 105], [72, 112], [94, 110], [114, 104], [134, 103], [96, 76], [116, 68], [136, 66]].map(([bx, by], i) => <Bloom key={i} plant={plant} x={bx} y={by} r={10} />)}
            <Pot x={80} top={152} w={56} h={38} />
            <Path d="M240 156 C238 120 242 90 240 48 M240 150 C228 120 226 96 226 66 M240 150 C252 120 256 96 255 70" stroke={ink.stem} strokeWidth={4} fill="none" />
            {[[226, 96, -60], [255, 104, 60], [240, 84, 56], [240, 118, -58], [226, 122, -60], [256, 128, 60]].map(([lx, ly, r], i) => <Leaf key={i} x={lx} y={ly} rot={r} len={18} w={12} />)}
            <Bloom plant={plant} x={240} y={44} r={11} />
            <Pot x={240} top={152} w={56} h={38} />
          </>
        ),
      ];

    case 'sucker': {
      const rose = plant === 'rosa';
      return [
        still(
          <>
            <Backdrop sky={ink.mint} />
            <CutPot x={138} top={134} w={130} h={58} soilTop={14}><Roots x={138} y={150} s={0.9} /></CutPot>
            {rose ? (
              <>
                <PlantFigure plant={plant} stage="bloom" x={138} y={128} s={0.92} />
                <Path d="M138 152 L138 122" stroke={ink.wood} strokeWidth={9} />
                <Ellipse cx={138} cy={128} rx={13} ry={9} fill={ink.wood} stroke={ink.woodDark} strokeWidth={2} />
              </>
            ) : (
              <>
                <PlantFigure plant={plant} stage="bloom" x={138} y={148} s={0.98} />
                <Path d="M129 107 Q138 112 147 107" stroke={ink.woodDark} strokeWidth={4} fill="none" strokeLinecap="round" />
              </>
            )}
            {/* The rootstock's own shoot: taller, paler, from below the join. */}
            <Path d={rose ? 'M141 146 C176 136 196 96 198 22' : 'M158 126 C190 116 202 78 202 22'} stroke="#8DBB7C" strokeWidth={6} fill="none" strokeLinecap="round" />
            {[[190, 84, 60], [194, 62, -60], [199, 42, 58], [200, 26, -20]].map(([lx, ly, r], i) => <Leaf key={i} x={lx} y={ly} rot={r} len={26} w={13} fill={ink.leafLight} />)}
            <Mark x={226} y={28} />
          </>
        ),
        { motion: { kind: 'push', dx: -9, dy: 3 }, node: <Secateurs x={rose ? 176 : 188} y={rose ? 132 : 112} s={1.05} rot={12} /> },
      ];
    }

    case 'press':
      return [
        still(
          <>
            <SplitBackdrop />
            {[80, 240].map((x) => (
              <G key={x}>
                <G transform={`translate(${x} 152) scale(1.5)`}><Caudex soft={x > 160} /></G>
                <Path d={`M${x} 80 L${x} 52`} stroke={ink.caudexShade} strokeWidth={9} strokeLinecap="round" />
                {[-60, -20, 20, 60].map((r, i) => <Leaf key={i} x={x} y={54} rot={x > 160 ? (r < 0 ? -140 : 140) - r / 6 : r} len={32} w={16} fill={x > 160 ? ink.leafYellow : i % 2 ? ink.leaf : ink.leafDeep} />)}
                <Pot x={x} top={150} w={96} h={48} />
              </G>
            ))}
            {/* Soft: a dent and a dark patch. */}
            <Ellipse cx={272} cy={122} rx={14} ry={18} fill={ink.woodDark} opacity={0.6} />
            {/* Firm, lightly creased. */}
            <Path d="M54 116 l10 4 M56 128 l12 2 M94 118 l10 -4 M92 130 l12 -3" stroke={ink.woodDark} strokeWidth={2} strokeLinecap="round" />
          </>
        ),
        {
          motion: { kind: 'push', dx: -7 },
          node: (
            <>
              <G transform="translate(125 122)"><Rect x={0} y={-8} width={32} height={17} rx={8.5} fill={ink.skin} /></G>
              <G transform="translate(278 122)"><Rect x={0} y={-8} width={44} height={17} rx={8.5} fill={ink.skin} /></G>
            </>
          ),
        },
      ];

    case 'raise':
      return [
        still(
          <>
            <Backdrop sky={ink.skyWarm} />
            <CutPot x={94} top={134} w={108} h={56} soilTop={10} soil="#8C8A86"><Roots x={94} y={148} s={0.86} /></CutPot>
            <PlantFigure plant={plant} stage="leafy" x={94} y={150} s={0.86} />
            <Path d="M46 144 L142 144 L139 158 L49 158 Z" fill="#8C8A86" opacity={0.85} />
            <CutPot x={234} top={134} w={108} h={56} soilTop={10} soil="#8C8A86"><Roots x={234} y={146} s={0.86} /></CutPot>
            <PlantFigure plant={plant} stage="shoots" x={234} y={143} s={0.98} />
            <Tag x={162} y={32}>{spec.tag}</Tag>
          </>
        ),
        { motion: { kind: 'push', dy: -8 }, node: <Arrow d="M162 128 L162 70" tip={[162, 68]} angle={-90} color={ink.good} /> },
      ];

    case 'pick':
      return [
        still(
          <>
            <Backdrop sky={ink.skyMorning} />
            <Sun x={36} y={176} r={20} />
            <Rect x={0} y={FLOOR_Y} width={SCENE_W} height={34} fill={ink.floor} />
            <Potted plant={plant} stage="bud" x={126} top={138} w={92} h={60} s={1.02} />
            <Path d="M226 166 L300 166 L290 198 L236 198 Z" fill={ink.cake} />
            {[238, 250, 262, 274, 288, 256, 270].map((bx, i) => <Bud key={i} plant={plant} x={bx} y={i > 4 ? 162 : 170} s={0.9} rot={(i % 3) * 20 - 20} />)}
          </>
        ),
        { motion: { kind: 'push', dx: 12, dy: 6 }, node: <PinchHand x={160} y={66} s={0.9} rot={-6} /> },
      ];

    case 'underleaf':
      return [
        still(
          <>
            <Backdrop sky={ink.mint} floor={false} />
            <Path d="M0 176 C60 170 90 150 120 124" stroke={ink.stem} strokeWidth={8} fill="none" />
            <G transform="translate(120 124) rotate(60)">
              <Path d="M0 0 C52 -40 48 -116 0 -160 C-48 -116 -52 -40 0 0 Z" fill="#93B889" />
              <Path d="M0 -4 L0 -148 M0 -40 L26 -62 M0 -40 L-26 -62 M0 -78 L26 -100 M0 -78 L-26 -100" stroke={ink.leafDeep} strokeWidth={2.4} strokeLinecap="round" />
            </G>
            {[[176, 92], [184, 104], [196, 88], [204, 100], [190, 78], [214, 84]].map(([bx, by], i) => (
              <G key={i}><Ellipse cx={bx} cy={by} rx={3.8} ry={3} fill={ink.woodDark} /><Circle cx={bx + 3} cy={by - 1} r={1.6} fill={ink.outline} /></G>
            ))}
            <PinchHand x={266} y={56} s={0.6} rot={-24} />
          </>
        ),
        {
          motion: { kind: 'push', dx: 16, dy: -8, ms: 1700 },
          node: (
            <>
              <Path d="M158 122 L122 166" stroke={ink.woodDark} strokeWidth={11} strokeLinecap="round" />
              <Circle cx={184} cy={94} r={35} fill="#fff" opacity={0.25} />
              <Circle cx={184} cy={94} r={35} fill="none" stroke={ink.outline} strokeWidth={6} />
            </>
          ),
        },
      ];

    case 'mulch':
      return [
        still(
          <>
            <Backdrop sky={ink.skyWarm} />
            <CutPot x={150} top={106} w={132} h={84} soilTop={22}><Roots x={150} y={130} s={1.05} /></CutPot>
            <Path d="M91 118 L93 129 L207 129 L209 118 Z" fill={ink.soilWet} />
            {Array.from({ length: 13 }, (_, i) => <Leaf key={i} x={96 + i * 9} y={127 - (i % 2) * 4} len={12} w={6} rot={i % 2 ? 72 : -68} fill={i % 3 ? ink.leafBrown : ink.leafYellow} vein={false} />)}
            <PlantFigure plant={plant} stage="leafy" x={150} y={122} s={0.82} />
            {!!spec.tag && <Tag x={256} y={122}>{spec.tag}</Tag>}
          </>
        ),
      ];

    case 'timeline': {
      const pots: Stage[] = ['bare', 'shoots', 'bud', 'bloom'];
      return [
        still(
          <>
            <Backdrop sky={ink.skyWarm} />
            {pots.map((st, i) => {
              const x = 42 + i * 79;
              return (
                <G key={st}>
                  <Potted plant={plant} stage={st} x={x} top={118} w={48} h={36} s={plant === 'bougainvillea-glabra' ? 0.5 : 0.6} />
                  {i < 3 && <Arrow d={`M${x + 32} 140 L${x + 42} 140`} tip={[x + 45, 140]} angle={0} />}
                  <Tag x={x} y={186} size={12}>{spec.marks[i]}</Tag>
                </G>
              );
            })}
          </>
        ),
        { motion: { kind: 'pulse', ms: 900, origin: [279, 60] }, node: <><Sparkle x={250} y={42} s={0.9} /><Sparkle x={308} y={56} s={0.8} /></> },
      ];
    }

    case 'symptom':
      return [still(<SymptomArt pic={spec.pic} plant={plant} />)];
  }
}
