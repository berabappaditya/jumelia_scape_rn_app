import React from 'react';
import { Circle, Ellipse, G, Line, Path, Rect } from 'react-native-svg';
import { ink } from './palette';
import { Arrow, CalendarPage, Dash, Mark, SCENE_H, SCENE_W, Sparkle, Tag } from './parts';
import { POT_FOR, SHORT, type PlantKind, type Stage } from './plants';
import { enter, fall, leave, nudge, pulse, sway, type Piece, type SceneLayer, type Track } from './motion';
import { bg, breeze, draw, figure, FLOOR, move, p, potAt, potted, still } from './stage';
import { SPRITES, type SpriteName } from './sprites';
import { symptomLayers, type SymptomPic } from './symptoms';

/**
 * Every picture the guide can show.
 *
 * A lesson step names a scene and its few parameters; the plant is supplied by
 * the player. Adding a step to a guide is a content change. Only a genuinely new
 * *action* needs new code here, and a new object needs a sprite from
 * `tools/art/lessons/`.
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
  /** Three pots, one for each year. */
  | { k: 'potUp'; marks: [string, string, string] }
  /** Raised on bricks, beside standing in water. */
  | { k: 'feet'; tag?: string }
  | { k: 'heavy'; tag: string }
  | { k: 'rest'; days: string; where: 'shade' | 'dry'; stage?: Stage | 'empty' }
  | { k: 'sun'; hours: number; when: 'day' | 'morning' }
  | { k: 'finger'; depth: string }
  | { k: 'lift' }
  | { k: 'droop' }
  | { k: 'pour'; where: 'base' | 'rim' }
  /** In colour: watered evenly and not moved. */
  | { k: 'steady' }
  /** The whole pot stood in water. */
  | { k: 'soakPot'; tag: string }
  | { k: 'feed'; tag?: string; what: 'granules' | 'liquid' }
  | { k: 'noFeed' }
  /** Old soil off the top, fresh mix on. */
  | { k: 'topDress'; tag: string }
  | { k: 'cutAngle' }
  | { k: 'cutBack'; tag: string }
  | { k: 'openCentre' }
  | { k: 'deadhead'; tag?: string }
  | { k: 'waterShoot' }
  | { k: 'pinch' }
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
  /** Which leaf to look at on the plant, and what it looks like close up. */
  | { k: 'leafRead'; which: 'old' | 'new' | 'edge' | 'stretch' }
  /** A branch rooted while still joined to its parent. */
  | { k: 'layer'; at: 'pin' | 'free' }
  | { k: 'cutting'; at: 'take' | 'cover'; tag?: string }
  | { k: 'mulch'; tag?: string }
  | { k: 'timeline'; marks: [string, string, string, string] }
  | { k: 'symptom'; pic: SymptomPic };

export type BuiltScene = {
  layers: SceneLayer[];
  /** One turn of the scene's clock. */
  ms?: number;
  /** The moment to hold when nothing may move. */
  pose?: number;
};

/* --------------------------------------------------------------- props ----- */

type Earth = 'moist' | 'wet' | 'dry' | 'grit';
/** A cut-away pot standing on `floor`; returns the height of its soil. */
const cut = (soil: Earth, x: number, s: number, floor = FLOOR): { y: number; piece: Piece } => ({ y: floor - 72 * s, piece: p(`cut-${soil}`, x, floor - 72 * s, s) });
const wide = (soil: 'moist' | 'wet' | 'drytop', x: number, s: number, floor = FLOOR): { y: number; piece: Piece } => ({ y: floor - 80 * s, piece: p(`cut-wide-${soil}`, x, floor - 80 * s, s) });
const soilFor = (plant: PlantKind): Earth => (plant === 'adenium-obesum' ? 'grit' : 'moist');

/** The can tips, pours between `from` and `to`, and rights itself. The rose stays at x, y. */
const can = (x: number, y: number, s = 0.62, from = 0.1, to = 0.6): SceneLayer =>
  move({ at: [0, from - 0.06, from + 0.03, to, to + 0.08, 1], r: [2, 2, -27, -27, 2, 2], origin: [x, y] }, p('can', x, y, s));
const water = (x: number, y: number, dy: number, { from = 0.13, to = 0.62, n = 5, gap = 5, s = 0.62 } = {}): SceneLayer[] =>
  [-1, 0, 1].map((i) => move(fall(dy + (i % 2) * 2, { from: from + (i + 1) * 0.03, to: to + (i + 1) * 0.03, n, dx: i * 3 }), p('drop', x + i * gap, y - Math.abs(i) * 2, s)));

/** Secateurs that come in, close at `t` and open again. The pivot is at x, y; blades point left before `r` turns them. */
const snip = (x: number, y: number, { s = 0.8, r = 0, t = 0.4, dx = 34, dy = 10 } = {}): SceneLayer[] => {
  const at = [0, t - 0.22, t - 0.06, t, t + 0.12, t + 0.24, t + 0.36, 1];
  const track = (open: number): Track => ({
    at,
    x: [dx, dx, 0, 0, 0, 0, dx, dx],
    y: [dy, dy, 0, 0, 0, 0, dy, dy],
    r: [open, open, open, 0, 0, open, open, open],
    origin: [x, y],
  });
  return [move(track(17), p('secateurs-blade', x, y, s, { r })), move(track(-13), p('secateurs-hook', x, y, s, { r }))];
};
/** What has been cut tumbles away after `t`. */
const tumble = (t: number, origin: [number, number], dx = 34, dy = 60, r = 38): Track => ({
  at: [0, 0.03, t, t + 0.12, t + 0.26, 0.999, 1],
  x: [0, 0, 0, dx * 0.45, dx, 0, 0],
  y: [0, 0, 0, dy * 0.3, dy, 0, 0],
  r: [0, 0, 0, r * 0.5, r, 0, 0],
  o: [0, 1, 1, 1, 0, 0, 0],
  origin,
});

const butterfly = (x: number, y: number, s = 0.55): SceneLayer[] => {
  const at = Array.from({ length: 33 }, (_, i) => i / 32);
  const drift = { x: at.map((t) => 26 * Math.sin(t * 6.2832) + 8 * Math.sin(t * 12.5664)), y: at.map((t) => 12 * Math.cos(t * 12.5664) + 7 * Math.sin(t * 6.2832)) };
  const flap = at.map((_, i) => (i % 2 ? 0.35 : 1));
  const wing = (side: number): SceneLayer => move({ at, ...drift, sx: flap, origin: [x, y] }, p('butterfly-wing', x, y, s, { sx: side }));
  return [wing(-1), wing(1), move({ at, ...drift }, p('butterfly-body', x, y, s))];
};
const clouds = (dark = false): SceneLayer[] => [
  move(nudge(16, 0, 1), p(dark ? 'raincloud' : 'cloud', 62, 32, 0.95)),
  move(nudge(-20, 0, 1), p(dark ? 'raincloud' : 'cloud', 262, 24, 0.7)),
];
const clock = (x: number, y: number, s: number): SceneLayer[] => [
  still(p('clock', x, y, s)),
  draw(<Path d={`M${x} ${y} L${x} ${y - 13 * s}`} stroke="#a3361c" strokeWidth={2.4} strokeLinecap="round" />, { at: [0, 1], r: [0, 360], origin: [x, y] }),
];
const bricks = (x: number, gap: number, s = 1, y = FLOOR - 6) => [p('brick', x - gap, y, s), p('brick', x + gap, y, s)];
/** An upright measure with end stops. */
const Ruler = ({ x, y0, y1 }: { x: number; y0: number; y1: number }) => (
  <G stroke={ink.outline} strokeLinecap="round" strokeWidth={2.6}>
    <Line x1={x} y1={y0} x2={x} y2={y1} />
    <Line x1={x - 5} y1={y0} x2={x + 5} y2={y0} />
    <Line x1={x - 5} y1={y1} x2={x + 5} y2={y1} />
  </G>
);

/** How far below its proper depth the wrong plant is buried. */
const SINK: Record<PlantKind, number> = {
  rosa: 20,
  'gerbera-jamesonii': 15,
  'adenium-obesum': 25,
  'bougainvillea-glabra': 22,
  'jasminum-sambac': 22,
};

/* --------------------------------------------------------------- scenes ---- */

export function buildScene(spec: SceneSpec, plant: PlantKind): BuiltScene {
  const kind = SHORT[plant];
  switch (spec.k) {
    case 'plant': {
      const s = plant === 'gerbera-jamesonii' ? 1.28 : 1.2;
      const showy = spec.stage === 'bloom';
      return {
        ms: 7000,
        layers: [
          bg(showy ? 'warm' : 'day'),
          ...clouds(),
          ...potted(plant, spec.stage, 160, s, { floor: 207, deg: 1.5 }),
          ...(showy ? butterfly(256, 78) : []),
          ...(spec.sparkle
            ? [
                draw(<><Sparkle x={52} y={74} s={1.3} /><Sparkle x={266} y={132} s={1} /></>, pulse([160, 100], 0.12, 3)),
                draw(<><Sparkle x={78} y={118} s={0.8} /><Sparkle x={232} y={30} s={1} /></>, pulse([160, 100], 0.12, 3, 0.5)),
              ]
            : []),
          ...(spec.tag ? [draw(<Tag x={262} y={40}>{spec.tag}</Tag>)] : []),
        ],
      };
    }

    case 'mix': {
      const total = spec.parts.reduce((sum, part) => sum + part.parts, 0);
      const H = 126;
      let y = 192;
      // Thin layers sit closer together than their labels can. Push labels up
      // until each clears the one below, and let the leader line slant.
      let labelY = Infinity;
      const rows = spec.parts.map((part, i) => {
        const h = (part.parts / total) * H;
        y -= h;
        labelY = Math.min(y + h / 2, labelY - 21);
        const name = `mix-${part.material}`;
        const sprite = (name in SPRITES ? name : 'mix-compost') as SpriteName;
        const t = 0.05 + (i * 0.5) / spec.parts.length;
        return [
          move(enter(t, { dy: -26, d: 0.09 }), p(sprite, 92, y, 1, { clip: [92, y, 136, h + 0.8] })),
          draw(
            <>
              <Path d={`M228 ${y + h / 2} L246 ${labelY}`} stroke={ink.outline} strokeWidth={2} />
              <Tag x={264} y={labelY} size={12}>{String(part.parts)}</Tag>
            </>,
            enter(t + 0.05)
          ),
        ];
      });
      return {
        ms: 6500,
        pose: 0.8,
        layers: [
          bg('warm'),
          draw(<Rect x={88} y={52} width={144} height={144} rx={12} fill="#fff" opacity={0.55} />),
          ...rows.flat(),
          draw(
            <>
              <Path d="M88 52 L88 184 Q88 196 100 196 L220 196 Q232 196 232 184 L232 52" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
              <Path d="M88 52 L88 184 Q88 196 100 196 L220 196 Q232 196 232 184 L232 52" stroke="#7FA9B5" strokeWidth={2.4} fill="none" strokeLinecap="round" />
              <Path d="M98 64 L98 172" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.6} />
            </>
          ),
          move(nudge(12, 9, 3), p('trowel', 76, 34, 0.62, { r: 24, sx: -1 })),
        ],
      };
    }

    case 'drain': {
      const pot = cut(soilFor(plant), 146, 1.18, 186);
      const wet = cut('wet', 146, 1.18, 186);
      return {
        layers: [
          bg('day'),
          still(...bricks(146, 30, 1, 190)),
          move({ at: [0, 0.3, 0.75, 0.97, 1], s: [0.2, 0.2, 1, 1, 0.2], o: [0, 0, 1, 1, 0], origin: [146, 209] }, p('puddle', 146, 209, 1)),
          still(pot.piece),
          move(enter(0.2, { d: 0.25 }), wet.piece),
          can(176, 60, 0.66, 0.1, 0.62),
          ...water(170, 70, 32),
          ...water(146, 192, 16, { from: 0.32, to: 0.92, n: 6, gap: 4, s: 0.5 }),
          ...clock(44, 76, 1.05),
          ...(spec.tag ? [draw(<Tag x={44} y={122}>{spec.tag}</Tag>)] : []),
        ],
      };
    }

    case 'depth': {
      const s = 0.98;
      const earth = soilFor(plant);
      const good = cut(earth, 80, s);
      const bad = cut(earth, 240, s);
      const y = good.y;
      const sink = SINK[plant];
      const sick = `${kind}-yellowing` as SpriteName;
      const size = plant === 'gerbera-jamesonii' ? 0.92 : 0.86;
      const union = (x: number, dy: number) =>
        plant === 'rosa' ? <Ellipse cx={x} cy={y - 5 + dy} rx={8} ry={6} fill="#A9835A" stroke="#6E5238" strokeWidth={1.6} /> : null;
      return {
        layers: [
          bg('split'),
          still(good.piece, bad.piece, p('roots', 80, y + 2, 0.95), p('roots', 240, y + sink, 0.62)),
          ...breeze(plant, 'leafy', 80, y - (plant === 'rosa' ? 6 : 0), size),
          still(...(sick in SPRITES ? [p(sick, 240, y + sink, size)] : figure(plant, 'droop', 240, y + sink, size))),
          draw(<>{union(80, 0)}{union(240, sink)}</>),
          // The soil drawn back over the wrong one, see-through so what is buried still shows.
          still(p(`cut-${earth}`, 240, y, s, { o: 0.72, clip: [196, y, 88, sink + 9] })),
          draw(
            <>
              <Dash d={`M18 ${y} L142 ${y}`} color={ink.good} w={2.6} />
              <Dash d={`M178 ${y} L302 ${y}`} w={2.6} />
              <Mark x={24} y={24} good /><Mark x={296} y={24} />
            </>
          ),
          draw(<Arrow d={`M138 ${y - 6} L138 ${y - 32}`} tip={[138, y - 33]} angle={-90} color={ink.good} />, nudge(0, -6)),
        ],
      };
    }

    case 'potSize': {
      const small = (x: number, ok: boolean): SceneLayer[] => {
        const pot = cut(ok ? 'moist' : 'dry', x, 0.72);
        return [still(pot.piece, p('roots-tight', x, pot.y + 1, 0.72)), ...(ok ? breeze(plant, 'bloom', x, pot.y, 0.98) : [still(...figure(plant, 'droop', x, pot.y, 0.9))])];
      };
      const large = (x: number, ok: boolean): SceneLayer[] => {
        const pot = wide(ok ? 'moist' : 'wet', x, 0.88);
        return [still(pot.piece, p('roots', x, pot.y + 1, ok ? 1.05 : 0.5)), ...breeze(plant, ok ? 'bloom' : 'leafy', x, pot.y, ok ? 0.98 : 0.72)];
      };
      return {
        layers: [
          bg('split'),
          ...(spec.best === 'snug' ? [...small(80, true), ...large(240, false)] : [...large(80, true), ...small(240, false)]),
          draw(<><Mark x={24} y={24} good /><Mark x={296} y={24} />{!!spec.tag && <Tag x={spec.best === 'snug' ? 128 : 122} y={spec.best === 'snug' ? 30 : 30}>{spec.tag}</Tag>}</>),
        ],
      };
    }

    case 'potUp': {
      const row: { x: number; s: number; stage: Stage; size: number }[] = [
        { x: 50, s: 0.42, stage: 'shoots', size: 0.62 },
        { x: 142, s: 0.62, stage: 'leafy', size: 0.82 },
        { x: 256, s: 0.88, stage: 'bloom', size: 1.02 },
      ];
      return {
        ms: 6000,
        pose: 0.85,
        layers: [
          bg('warm'),
          ...row.flatMap(({ x, s, stage, size }, i): SceneLayer[] => {
            const pot = cut('moist', x, s, 186);
            const t = 0.04 + i * 0.2;
            return [
              move(enter(t, { dy: 14 }), pot.piece, p(i === 2 ? 'roots-tight' : 'roots', x, pot.y + 1, s), ...figure(plant, stage, x, pot.y, size)),
              draw(<Tag x={x} y={205} size={13}>{spec.marks[i]}</Tag>, enter(t)),
              ...(i < 2 ? [draw(<Arrow d={`M${row[i + 1].x - 58 - i * 4} 160 L${row[i + 1].x - 46 - i * 4} 160`} tip={[row[i + 1].x - 43 - i * 4, 160]} angle={0} />, enter(t + 0.12))] : []),
            ];
          }),
        ],
      };
    }

    case 'feet': {
      const good = cut('moist', 80, 0.86, 184);
      const bad = cut('wet', 240, 0.86, 196);
      return {
        layers: [
          bg('split'),
          still(...bricks(80, 23, 0.95, 189), good.piece, p('roots', 80, good.y + 1, 0.84)),
          ...breeze(plant, 'bloom', 80, good.y, 0.86),
          ...water(80, 188, 17, { from: 0.05, to: 0.92, n: 6, gap: 3, s: 0.5 }),
          still(p('puddle', 240, 200, 1.15), bad.piece, p('roots-rotten', 240, bad.y + 1, 0.78), p('puddle', 240, 206, 1.05, { o: 0.85 })),
          still(...figure(plant, 'droop', 240, bad.y, 0.82)),
          draw(
            <>
              <Mark x={24} y={24} good /><Mark x={296} y={24} />
              {!!spec.tag && <><Ruler x={26} y0={186} y1={204} /><Tag x={26} y={168} size={12}>{spec.tag}</Tag></>}
            </>
          ),
        ],
      };
    }

    case 'heavy': {
      const pot = potAt(plant, 142, 1.3, 206);
      const strain: Track = { at: [0, 0.1, 0.2, 0.26, 0.32, 0.38, 0.44, 0.5, 0.6, 1], y: [0, 0, -2, -1, -2.6, -1.4, -3, -2, 0, 0], r: [0, 0, 0.4, -0.4, 0.5, -0.4, 0.4, -0.3, 0, 0], origin: [142, 206] };
      return {
        layers: [
          bg('warm'),
          still(p('brickwall', 244, 2)),
          move(strain, pot.piece, ...figure(plant, 'bloom', 142, pot.y, 1.12)),
          move(strain, p('hand-grip', 84, 176, 0.86), p('hand-grip', 200, 176, 0.86, { sx: -1 })),
          draw(<Tag x={46} y={36} size={15}>{spec.tag}</Tag>, pulse([46, 36], 0.07)),
        ],
      };
    }

    case 'rest': {
      const shade = spec.where === 'shade';
      const pot = spec.stage === 'empty' ? cut('moist', 192, 1.05, 204) : null;
      return {
        layers: [
          bg(shade ? 'day' : 'warm'),
          ...(shade ? [draw(<Path d="M70 0 L320 0 L320 220 L120 220 Z" fill="#234236" opacity={0.13} />)] : []),
          ...(pot ? [still(pot.piece)] : potted(plant, spec.stage as Stage ?? 'leafy', 192, 1.02, { floor: 204 })),
          ...(shade
            ? [
                move(sway([320, 0], 1.4), p('leaves-shade', 172, -8, 1.12)),
                move(sway([200, 0], 1.6, 0.4), p('leaves-shade', 74, -26, 0.9)),
              ]
            : [
                move(sway([40, 40], 6), p('sun', 38, 36, 0.62)),
                still(p('drop', 280, 96, 2.5, { o: 0.9 })),
                draw(<Path d="M256 74 L304 118" stroke={ink.bad} strokeWidth={6} strokeLinecap="round" />),
              ]),
          draw(<CalendarPage x={76} y={130} s={1.35}>{spec.days}</CalendarPage>, pulse([76, 130], 0.05)),
        ],
      };
    }

    case 'sun': {
      // One small light per hour of direct sun, along the arc it travels.
      const morning = spec.when === 'morning';
      const from = morning ? 196 : 200;
      const span = morning ? 14 * (spec.hours - 1) : 140;
      const spot = (f: number) => {
        const a = ((from + f * span) * Math.PI) / 180;
        return [160 + 132 * Math.cos(a), 158 + 126 * Math.sin(a)] as const;
      };
      const hours = Array.from({ length: spec.hours }, (_, i) => i / Math.max(1, spec.hours - 1));
      const [x0, y0] = spot(0);
      const at = Array.from({ length: 21 }, (_, i) => i / 20);
      // Travels for most of the clock, then rests at the end so the count can be read.
      const go = (t: number) => Math.min(1, t / 0.8);
      return {
        ms: 7500,
        pose: 0.86,
        layers: [
          bg(morning ? 'morning' : 'warm'),
          draw(<Path d="M28 158 A132 126 0 0 1 292 158" stroke="#F0A02A" strokeWidth={2.4} strokeDasharray="2 8" strokeLinecap="round" fill="none" />),
          ...potted(plant, 'bloom', 160, plant === 'gerbera-jamesonii' ? 0.92 : 0.88, { floor: 206 }),
          ...(morning
            ? [
                move(sway([300, 0], 1.2), p('net', 196, 44, 0.62)),
                draw(<><Path d="M206 60 L206 200 M322 54 L322 200" stroke="#B27642" strokeWidth={5} strokeLinecap="round" /><Path d="M206 62 L320 54 L320 206 L236 206 Z" fill="#234236" opacity={0.14} /></>),
              ]
            : []),
          ...hours.map((f, i): SceneLayer => {
            const [x, y] = spot(f);
            return draw(<><Circle cx={x} cy={y} r={10} fill="#fff" opacity={0.6} /><Circle cx={x} cy={y} r={7.4} fill="#F6A821" /><Circle cx={x - 2} cy={y - 2} r={3} fill="#FFE59A" /></>, enter(Math.max(0.01, f * 0.8), { d: 0.03, out: 0.98 }));
          }),
          move({ at, x: at.map((t) => spot(go(t))[0] - x0), y: at.map((t) => spot(go(t))[1] - y0) }, p('sun', x0, y0, 0.72)),
        ],
      };
    }

    case 'finger': {
      const pot = wide('drytop', 140, 1.12, 208);
      const deep = 28 * 1.12;
      return {
        layers: [
          bg('day'),
          still(pot.piece, p('roots', 92, pot.y + 2, 1.05)),
          ...breeze(plant, 'leafy', 92, pot.y, 0.96),
          move({ at: [0, 0.12, 0.42, 0.62, 0.88, 1], y: [-26, -26, deep, deep, -26, -26] }, p('hand-point', 178, pot.y - 1, 0.92)),
          draw(<><Ruler x={246} y0={pot.y} y1={pot.y + deep} /><Tag x={284} y={pot.y + deep / 2}>{spec.depth}</Tag></>),
        ],
      };
    }

    case 'lift': {
      const dry = cut(plant === 'adenium-obesum' ? 'grit' : 'dry', 80, 0.86);
      const wet = cut('wet', 240, 0.86);
      const hands = (x: number, y: number) => [p('hand-grip', x - 40, y + 30, 0.6), p('hand-grip', x + 40, y + 30, 0.6, { sx: -1 })];
      return {
        pose: 0.4,
        layers: [
          bg('split'),
          move({ at: [0, 0.1, 0.36, 0.6, 0.86, 1], y: [0, 0, -22, -22, 0, 0] }, dry.piece, ...figure(plant, 'leafy', 80, dry.y, 0.84), ...hands(80, dry.y)),
          move({ at: [0, 0.1, 0.2, 0.28, 0.36, 0.44, 0.52, 0.62, 1], y: [0, 0, -2, -1, -3, -1.6, -3, 0, 0] }, wet.piece, ...figure(plant, 'leafy', 240, wet.y, 0.84), ...hands(240, wet.y)),
          draw(<><Mark x={24} y={24} good /><Mark x={296} y={24} /></>),
          draw(<Arrow d="M144 150 L144 118" tip={[144, 116]} angle={-90} color={ink.good} />, nudge(0, -7)),
          draw(<Arrow d="M304 122 L304 152" tip={[304, 154]} angle={90} color={ink.bad} />, nudge(0, 5)),
        ],
      };
    }

    case 'droop': {
      const left = potAt(plant, 82, 0.96);
      const right = potAt(plant, 236, 0.96);
      return {
        pose: 0.86,
        layers: [
          bg('day'),
          still(left.piece, right.piece),
          move(sway([82, left.y], 1.2), ...figure(plant, 'droop', 82, left.y, 1)),
          move(leave(0.52, 0.14), ...figure(plant, 'droop', 236, right.y, 1)),
          move({ ...enter(0.52, { d: 0.16 }), s: [0.92, 0.92, 1, 1, 0.92], origin: [236, right.y] }, ...figure(plant, 'leafy', 236, right.y, 1)),
          can(252, 38, 0.56, 0.1, 0.44),
          ...water(246, 48, 66, { to: 0.48, n: 4 }),
          draw(<Arrow d="M136 128 C148 116 162 116 174 126" tip={[177, 129]} angle={42} />),
          draw(<Mark x={204} y={96} good />, enter(0.62)),
        ],
      };
    }

    case 'pour': {
      const rim = spec.where === 'rim';
      const x = rim ? 126 : 112;
      const pot = wide('moist', 134, 0.94, 188);
      const wet = wide('wet', 134, 0.94, 188);
      return {
        layers: [
          bg('day'),
          still(...bricks(134, 38, 1, 191)),
          move({ at: [0, 0.4, 0.8, 0.97, 1], s: [0.3, 0.3, 1, 1, 0.3], o: [0, 0, 1, 1, 0], origin: [134, 210] }, p('puddle', 134, 210, 0.9)),
          still(pot.piece),
          move(enter(0.24, { d: 0.26 }), wet.piece),
          still(p('roots', x, pot.y + 1, 1)),
          ...breeze(plant, rim ? 'bud' : 'leafy', x, pot.y, 0.94),
          ...(rim ? [draw(<G transform={`translate(${x} ${pot.y - 4})`}><Circle r={17} fill="none" stroke="#fff" strokeWidth={5} opacity={0.8} /><Circle r={17} fill="none" stroke={ink.bad} strokeWidth={2.8} strokeDasharray="5 4" /></G>)] : []),
          can(192, 74, 0.68, 0.1, 0.64),
          ...water(186, 84, pot.y - 86, { to: 0.66 }),
          ...water(134, 194, 15, { from: 0.4, to: 0.93, n: 5, gap: 4, s: 0.5 }),
        ],
      };
    }

    case 'steady': {
      const pot = potAt(plant, 142, 1.14, 200);
      return {
        ms: 6500,
        layers: [
          bg('morning'),
          ...clouds(),
          still(pot.piece),
          ...breeze(plant, 'bloom', 142, pot.y, 1.14, 1.4),
          can(210, 118, 0.6, 0.1, 0.5),
          ...water(204, 126, 14, { to: 0.52, n: 5, gap: 3 }),
          // Do not move it.
          draw(
            <>
              <Arrow d="M82 210 L58 210" tip={[55, 210]} angle={180} color={ink.bad} />
              <Arrow d="M200 210 L224 210" tip={[227, 210]} angle={0} color={ink.bad} />
              <Mark x={34} y={208} r={11} />
            </>,
            pulse([142, 210], 0.05)
          ),
        ],
      };
    }

    case 'soakPot': {
      const s = 0.98;
      const y = 122;
      const dip: Track = { at: [0, 0.04, 0.2, 0.86, 0.97, 1], y: [-44, -44, 0, 0, -44, -44] };
      const pot = p(POT_FOR[plant].sprite, 146, y, s);
      return {
        ms: 7000,
        pose: 0.45,
        layers: [
          bg('day'),
          still(p('tub-back', 146, 150, 0.98)),
          move(dip, pot),
          move({ at: [0, 0.04, 0.2, 0.46, 0.6, 0.97, 1], y: [-44, -44, 0, 0, 0, 0, 0], o: [0, 1, 1, 1, 0, 0, 0] }, ...figure(plant, 'droop', 146, y, 1)),
          move({ at: [0, 0.2, 0.46, 0.6, 0.86, 0.97, 1], y: [0, 0, 0, 0, 0, -44, -44], o: [0, 0, 0, 1, 1, 1, 0] }, ...figure(plant, 'leafy', 146, y, 1)),
          still(p('tub-front', 146, 150, 0.98)),
          ...[92, 112, 186, 204].map((x, i) => draw(<Circle cx={x} cy={156} r={3 - (i % 2)} fill="#E4F6FB" stroke="#8FC9DC" strokeWidth={0.8} />, fall(-14, { from: 0.2 + i * 0.03, to: 0.7 + i * 0.03, n: 4 }))),
          ...clock(280, 60, 1.05),
          draw(<Tag x={280} y={106}>{spec.tag}</Tag>),
        ],
      };
    }

    case 'feed': {
      const liquid = spec.what === 'liquid';
      const pot = wide(plant === 'adenium-obesum' ? 'drytop' : 'moist', 130, 0.98, 206);
      return {
        layers: [
          bg('warm'),
          still(pot.piece, p('roots', 106, pot.y + 1, 1.08)),
          ...breeze(plant, 'bud', 106, pot.y, 0.98),
          ...(liquid
            ? [can(182, 74, 0.66, 0.1, 0.66), ...water(176, 84, pot.y - 86, { to: 0.68 })]
            : [
                still(p('grains', 156, pot.y - 2, 0.8), p('grains', 178, pot.y - 3, 0.8), p('grains', 167, pot.y - 5, 0.7)),
                move({ at: [0, 0.12, 0.22, 0.3, 0.38, 0.46, 0.54, 0.62, 0.72, 1], r: [0, 0, -16, -10, -18, -10, -18, -12, 0, 0], origin: [226, 76] }, p('spoon', 168, 82, 0.92, { r: -6 }), p('hand-pinch', 258, 76, 0.62)),
                ...[-6, 2, 9].map((dx, i) => move(fall(pot.y - 92, { from: 0.2 + i * 0.04, to: 0.68 + i * 0.04, n: 4 }), p('grains', 166 + dx, 90, 0.62))),
              ]),
          ...(spec.tag ? [draw(<Tag x={272} y={150} size={14}>{spec.tag}</Tag>)] : []),
        ],
      };
    }

    case 'noFeed':
      return {
        layers: [
          bg('heat'),
          move(pulse([44, 42], 0.05), p('sun', 44, 42, 0.9)),
          ...potted(plant, 'leafy', 118, 1.02, { floor: 205 }),
          still(p('sack', 246, 142, 0.96)),
          draw(
            <G>
              <Circle cx={246} cy={142} r={56} fill="none" stroke="#fff" strokeWidth={13} opacity={0.75} />
              <Circle cx={246} cy={142} r={56} fill="none" stroke={ink.bad} strokeWidth={8} />
              <Line x1={207} y1={103} x2={285} y2={181} stroke={ink.bad} strokeWidth={8} />
            </G>,
            pulse([246, 142], 0.04)
          ),
        ],
      };

    case 'topDress': {
      const pot = wide('moist', 132, 1.0, 206);
      const deep = 17;
      return {
        ms: 6500,
        pose: 0.7,
        layers: [
          bg('warm'),
          still(pot.piece, p('roots', 132, pot.y + 10, 1.05)),
          // The tired top layer goes first.
          move(leave(0.24, 0.12), p('cut-wide-drytop', 132, pot.y, 1, { clip: [60, pot.y - 10, 144, deep + 11] })),
          still(...figure(plant, 'bare', 132, pot.y + 3, 0.94)),
          move(enter(0.5, { dy: -8, d: 0.14 }), p('compost', 132, pot.y + 8, 1.5, { sy: 1.05 })),
          move({ at: [0, 0.38, 0.48, 0.54, 0.6, 0.66, 0.76, 1], o: [0, 0, 1, 1, 1, 1, 0, 0], r: [0, 0, 0, -16, -8, -18, 0, 0], x: [40, 40, 0, 0, 0, 0, 40, 40], origin: [236, 78] }, p('trowel', 182, 86, 0.9, { r: -4 })),
          ...[-8, 2, 12].map((dx, i) => move(fall(pot.y - 100, { from: 0.5 + i * 0.03, to: 0.7 + i * 0.03, n: 3 }), p('crumbs', 184 + dx, 98, 0.8))),
          draw(<><Ruler x={224} y0={pot.y - 1} y1={pot.y + deep} /><Tag x={268} y={pot.y + deep / 2}>{spec.tag}</Tag></>),
        ],
      };
    }

    case 'cutAngle': {
      const sprite = (part: 'cut' | 'off') => `branch-${part}-${kind}` as SpriteName;
      const t = 0.42;
      return {
        pose: 0.62,
        layers: [
          bg('close'),
          still(p(sprite('cut'), 138, 112)),
          move(tumble(t, [138, 112], 40, -34, 26), p(sprite('off'), 138, 112)),
          draw(
            <>
              <Path d="M100 84 L186 170" stroke="#fff" strokeWidth={2} strokeDasharray="4 5" opacity={0.9} />
              <Tag x={66} y={134}>5 mm</Tag>
              <Path d="M84 120 L112 114" stroke={ink.outline} strokeWidth={2} strokeLinecap="round" />
              <Tag x={262} y={96}>45°</Tag>
            </>
          ),
          ...snip(172, 146, { s: 0.95, r: 45, t, dx: 30, dy: 30 }),
        ],
      };
    }

    case 'cutBack': {
      const s = 1.12;
      const pot = potAt(plant, 116, s, 206);
      const line = pot.y - 46 * s;
      const t = 0.4;
      const full = (clip: Piece['clip']) => figure(plant, 'leafy', 116, pot.y, s, { clip });
      return {
        ms: 6000,
        pose: 0.47,
        layers: [
          bg('day'),
          ...clouds(),
          still(pot.piece),
          move({ at: [0, t, t + 0.14, 0.95, 1], o: [0, 0, 1, 1, 0] }, ...figure(plant, 'bare', 116, pot.y, s)),
          move({ at: [0, 0.04, t, t + 0.18, 0.999, 1], o: [0, 1, 1, 0, 0, 0] }, ...full([0, line, SCENE_W, SCENE_H - line])),
          move(tumble(t, [116, line], 42, 26, 24), ...full([0, 0, SCENE_W, line])),
          draw(<Dash d={`M34 ${line} L198 ${line}`} w={3.4} />),
          ...snip(206, line, { s: 0.88, t, dx: 40, dy: 14 }),
          draw(<><Arrow d={`M258 24 L258 ${line - 10}`} tip={[258, line - 8]} angle={90} color={ink.bad} /><Tag x={258} y={24} size={15}>{spec.tag}</Tag></>),
        ],
      };
    }

    case 'openCentre': {
      const branch = plant === 'rosa' ? 'above-rose' : 'above-jasmine';
      const t = 0.42;
      return {
        pose: 0.3,
        layers: [
          bg('close'),
          still(p('pot-above', 150, 112, 1.02)),
          ...[14, 86, 158, 230, 302].map((r, i) => move(sway([150, 112], 1.6, i / 5), p(branch, 150 + 16 * Math.sin((r * Math.PI) / 180), 112 - 16 * Math.cos((r * Math.PI) / 180), 0.98, { r }))),
          move(tumble(t, [150, 112], 60, 30, 50), p('above-dead', 152, 112, 0.86, { r: 38 }), p('above-dead', 148, 112, 0.8, { r: -44 })),
          draw(<Circle cx={150} cy={112} r={31} fill="none" stroke={ink.good} strokeWidth={3.4} strokeDasharray="7 5" />, enter(t + 0.2)),
          ...snip(190, 130, { s: 0.86, r: 22, t, dx: 40, dy: 20 }),
        ],
      };
    }

    case 'deadhead': {
      const x = 134;
      const y = 126;
      const t = 0.4;
      const shoot = `shoot-${kind}` as SpriteName;
      const line = y - 13;
      return {
        ms: 6000,
        pose: 0.3,
        layers: [
          bg('close'),
          still(p(shoot, x, y, 1.05, { clip: [0, line, SCENE_W, SCENE_H - line] })),
          move(tumble(t, [x, line], 54, 70, 60), p(shoot, x, y, 1.05, { clip: [0, 0, SCENE_W, line] }), p(`spent-${kind}` as SpriteName, x, y - 82, 0.74)),
          // What the cut was for: the bud below it opens.
          move({ at: [0, t + 0.2, t + 0.4, 0.96, 1], s: [0, 0, 1, 1, 0], o: [0, 1, 1, 1, 0], origin: [x + 4, y - 2] }, p(`bud-${kind}` as SpriteName, x + 4, y, 0.92, { r: 16 })),
          draw(<Dash d={`M${x - 44} ${line + 12} L${x + 44} ${line - 12}`} />),
          ...(spec.tag ? [draw(<><Ruler x={44} y0={y - 80} y1={line} /><Tag x={44} y={(y - 80 + line) / 2} size={12}>{spec.tag}</Tag></>)] : []),
          ...snip(x + 38, line - 4, { s: 0.92, r: -8, t, dx: 44 }),
        ],
      };
    }

    case 'waterShoot': {
      const s = 1.02;
      const pot = potAt(plant, 128, s, 206);
      const t = 0.42;
      return {
        pose: 0.28,
        layers: [
          bg('day'),
          ...clouds(),
          still(pot.piece),
          move(tumble(t, [140, pot.y], 60, 30, 48), p('riser-bougainvillea', 134, pot.y - 2, 1.05)),
          ...breeze(plant, 'leafy', 128, pot.y, 0.92),
          draw(<Arrow d="M178 72 L178 34" tip={[178, 32]} angle={-90} color={ink.bad} />, nudge(0, -8)),
          draw(<Mark x={202} y={30} />),
          ...snip(178, pot.y - 8, { s: 0.92, r: 8, t, dx: 42 }),
        ],
      };
    }

    case 'pinch': {
      const [x, y] = [138, 118];
      const t = 0.32;
      return {
        ms: 6000,
        pose: 0.2,
        layers: [
          bg('close'),
          still(p('shoot-bougainvillea', x, y + 42, 1.05, { clip: [0, y - 34, SCENE_W, SCENE_H] })),
          // One tip leaves with the fingers, and two take its place.
          move({ at: [0, 0.04, t, t + 0.2, 0.999, 1], x: [0, 0, 0, 74, 0, 0], y: [0, 0, 0, -26, 0, 0], r: [0, 0, 0, 24, 0, 0], o: [0, 1, 1, 0, 0, 0], origin: [x, y - 40] }, p('tip-bougainvillea', x - 1, y - 38, 1.25)),
          ...[-1, 1].map((side) => move({ at: [0, t + 0.2, t + 0.46, 0.96, 1], s: [0, 0, 1, 1, 0], o: [0, 1, 1, 1, 0], origin: [x, y - 34] }, p('tip-bougainvillea', x + side * 3, y - 32, 1.1, { r: side * 36 }))),
          move({ at: [0, 0.14, t - 0.04, t + 0.2, t + 0.3, 1], x: [80, 80, 0, 74, 110, 110], y: [-20, -20, 0, -26, -40, -40] }, p('hand-pinch', x + 6, y - 48, 1.02, { r: -8 })),
          draw(<Tag x={62} y={44} size={15}>1</Tag>, leave(t)),
          draw(<Tag x={62} y={44} size={15}>2</Tag>, enter(t + 0.34)),
        ],
      };
    }

    case 'twist': {
      const pot = potAt(plant, 134, 1.22, 208);
      const t = 0.56;
      const turn: Track = { at: [0, 0.03, 0.16, 0.24, 0.32, 0.4, 0.48, t, t + 0.2, 0.999, 1], r: [0, 0, -11, 11, -11, 11, -9, 0, 6, 0, 0], y: [0, 0, 0, 0, 0, 0, 0, 0, -56, 0, 0], o: [0, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0], origin: [140, pot.y] };
      return {
        layers: [
          bg('morning'),
          still(pot.piece, p('gerbera-leafy-back', 134, pot.y, 1.22)),
          move(turn, p('scape-gerbera', 142, pot.y - 6, 1.08)),
          still(p('gerbera-leafy-front', 134, pot.y, 1.22)),
          move(turn, p('hand-pinch', 146, pot.y - 48, 0.92, { r: 6 })),
          draw(
            <G fill="none" strokeLinecap="round" strokeLinejoin="round" stroke={ink.outline} strokeWidth={4}>
              <Path d="M196 34 C220 34 230 54 216 70" /><Path d="M218 56 L214 72 L230 70" />
            </G>,
            pulse([210, 52], 0.1, 3)
          ),
        ],
      };
    }

    case 'divide': {
      const mother = cut('moist', 78, 0.98, 206);
      return {
        ms: 6000,
        pose: 0.85,
        layers: [
          bg('day'),
          still(mother.piece, p('roots', 62, mother.y + 1, 0.74), p('roots', 96, mother.y + 1, 0.74), ...figure(plant, 'leafy', 58, mother.y, 0.74), ...figure(plant, 'leafy', 98, mother.y, 0.74)),
          draw(<Dash d={`M78 ${mother.y - 60} L78 196`} />),
          draw(<Arrow d="M138 158 L154 158" tip={[157, 158]} angle={0} />, nudge(5, 0)),
          ...[204, 276].map((x, i) => {
            const pot = cut('moist', x, 0.64, 206);
            return move(enter(0.22 + i * 0.16, { dx: -24, d: 0.12 }), pot.piece, p('roots', x, pot.y + 1, 0.62), ...figure(plant, 'leafy', x, pot.y, 0.78));
          }),
        ],
      };
    }

    case 'disbud': {
      const [x, y] = [140, 132];
      const t = 0.4;
      return {
        pose: 0.3,
        layers: [
          bg('close'),
          draw(<Path d={`M${x} ${y - 20} Q${x + 24} ${y - 32} ${x + 32} ${y - 52} M${x} ${y - 8} Q${x - 26} ${y - 20} ${x - 34} ${y - 40}`} stroke="#6E9A4E" strokeWidth={4.4} fill="none" strokeLinecap="round" />),
          still(p('shoot-rose', x, y, 1.05)),
          move(pulse([x + 5, y - 80], 0.05), p('bud-rose', x + 4, y - 74, 1.7)),
          still(p('bud-rose', x - 35, y - 38, 0.72, { r: -20 })),
          move(tumble(t, [x + 34, y - 50], 40, 60, 80), p('bud-rose', x + 33, y - 50, 0.72, { r: 22 })),
          move({ at: [0, 0.16, t - 0.03, t + 0.14, 0.75, 1], x: [70, 70, 0, 30, 70, 70], y: [-14, -14, 0, -6, -14, -14] }, p('hand-pinch', x + 40, y - 62, 0.98, { r: -4 })),
          draw(<><Circle cx={x - 38} cy={y - 50} r={22} fill="none" stroke={ink.bad} strokeWidth={3} strokeDasharray="6 5" /><Mark x={x - 70} y={y - 78} r={11} /><Mark x={x - 32} y={24} r={11} good /></>),
        ],
      };
    }

    case 'shelter': {
      if (spec.how === 'rain') {
        const s = 0.9;
        return {
          ms: 4600,
          layers: [
            bg('rain'),
            ...clouds(true),
            still(...bricks(160, 24, 0.95, 192)),
            ...potted(plant, 'leafy', 160, s, { floor: 187, deg: 1.8 }),
            draw(<Path d="M74 58 L74 206 M246 74 L246 206" stroke="#B27642" strokeWidth={5.5} strokeLinecap="round" />),
            still(p('sheet', 52, 44, 0.98)),
            ...[14, 30, 46, 270, 288, 306].map((x, i) => move(fall(150, { from: (i % 3) * 0.05, to: 0.85 + (i % 3) * 0.05, n: 5 }), p('drop', x, 44 + (i % 2) * 8, 0.62))),
            ...[96, 138, 186, 226].map((x, i) => move(fall(10 + i * 4, { from: i * 0.03, to: 0.88 + i * 0.03, n: 6 }), p('drop', x, 34 + i * 2, 0.5))),
            ...[0, 1].map((i) => move(fall(118, { from: 0.1 + i * 0.09, to: 0.8 + i * 0.09, n: 4 }), p('drop', 272, 76, 0.7))),
            draw(<Mark x={204} y={102} good r={13} />),
          ],
        };
      }
      if (spec.how === 'heat') {
        return {
          layers: [
            bg('heat'),
            move(pulse([44, 38], 0.07), p('sun', 44, 38, 1)),
            draw(<Path d="M84 74 L84 206 M262 66 L262 206" stroke="#B27642" strokeWidth={5.5} strokeLinecap="round" />),
            draw(<Path d="M84 78 L262 70 L292 206 L112 206 Z" fill="#234236" opacity={0.16} />),
            ...potted(plant, 'leafy', 176, 0.86, { floor: 204 }),
            move(sway([172, 60], 0.8), p('net', 66, 46, 0.98)),
            move(nudge(0, -8), p('heatwave', 36, 144, 0.8)),
            ...(spec.tag ? [draw(<Tag x={276} y={28} size={14}>{spec.tag}</Tag>)] : []),
          ],
        };
      }
      return {
        ms: 6500,
        layers: [
          bg('night'),
          move(sway([60, 40], 5), p('moon', 58, 42, 0.95)),
          still(p('brickwall', 226, 16)),
          ...potted(plant, 'leafy', 172, 0.96, { floor: 205 }),
          ...[0, 1].map((i) => move(nudge(-9, 0), p('heatwave', 224, 74 + i * 62, 0.7))),
          draw(<><Sparkle x={112} y={34} s={0.5} /><Sparkle x={148} y={62} s={0.4} /></>, pulse([130, 48], 0.2, 3)),
        ],
      };
    }

    case 'dryCycle': {
      const thirsty: Stage = plant === 'adenium-obesum' ? 'leafy' : 'droop';
      const stages: { stage: Stage; soil: Earth; x: number }[] = [
        { stage: 'leafy', soil: 'wet', x: 54 },
        { stage: thirsty, soil: 'dry', x: 160 },
        { stage: 'bloom', soil: 'wet', x: 266 },
      ];
      return {
        ms: 7500,
        pose: 0.9,
        layers: [
          bg('warm'),
          ...stages.map(({ stage, soil, x }, i) => {
            const pot = cut(soil, x, 0.66, 204);
            const t = 0.02 + i * 0.26;
            return move({ ...enter(t, { d: 0.12 }), s: [0.9, 0.9, 1, 1, 0.9], origin: [x, 204] }, pot.piece, p('roots', x, pot.y + 1, 0.6), ...figure(plant, stage, x, pot.y, 0.68));
          }),
          ...water(54, 26, 40, { from: 0.06, to: 0.26, n: 3 }),
          move(enter(0.28), p('sun', 160, 36, 0.62)),
          ...water(266, 14, 30, { from: 0.56, to: 0.76, n: 3 }),
          ...[0, 1].map((i) => draw(<Arrow d={`M${100 + i * 106} 174 L${112 + i * 106} 174`} tip={[115 + i * 106, 174]} angle={0} />, enter(0.2 + i * 0.26))),
        ],
      };
    }

    case 'train': {
      const pots = [potAt(plant, 80, 0.74, 206), potAt(plant, 240, 0.74, 206)];
      return {
        layers: [
          bg('split'),
          still(p('trellis', 80, pots[0].y + 2, 1), p('trellis', 240, pots[1].y + 2, 1), pots[0].piece, pots[1].piece),
          move(sway([80, pots[0].y], 0.8), p('trained-flat', 80, pots[0].y, 1.02)),
          move(sway([240, pots[1].y], 1.4, 0.3), p('trained-up', 240, pots[1].y, 1)),
          draw(<><Mark x={24} y={24} good /><Mark x={296} y={24} /></>),
          draw(<Arrow d="M118 192 L140 192" tip={[143, 192]} angle={0} color={ink.good} />, nudge(7, 0)),
          draw(<Arrow d="M42 192 L20 192" tip={[17, 192]} angle={180} color={ink.good} />, nudge(-7, 0)),
        ],
      };
    }

    case 'sucker': {
      const s = 1.06;
      const pot = potAt(plant, 128, s, 206);
      const t = 0.42;
      const caudex = plant === 'adenium-obesum';
      return {
        pose: 0.28,
        layers: [
          bg('day'),
          still(pot.piece),
          move(tumble(t, [140, pot.y], 60, 30, 48), p(caudex ? 'riser-adenium' : 'riser-rose', caudex ? 150 : 142, pot.y - (caudex ? 12 : 0), 1, { r: 12 })),
          ...breeze(plant, 'bloom', 128, pot.y, s),
          ...(caudex ? [] : [draw(<Ellipse cx={128} cy={pot.y - 10} rx={9} ry={7} fill="#A9835A" stroke="#6E5238" strokeWidth={1.8} />)]),
          draw(<Mark x={222} y={34} />),
          ...snip(186, pot.y - (caudex ? 14 : 6), { s: 0.92, r: 10, t, dx: 42 }),
        ],
      };
    }

    case 'press': {
      const pot = potAt(plant, 80, 0.98, 206);
      const squeeze = (dx: number): Track => ({ at: [0, 0.12, 0.3, 0.42, 0.54, 0.66, 0.84, 1], x: [-dx * 2.4, -dx * 2.4, 0, dx * 0.4, 0, dx * 0.4, -dx * 2.4, -dx * 2.4] });
      return {
        layers: [
          bg('split'),
          still(pot.piece, potAt(plant, 240, 0.98, 206).piece),
          ...breeze(plant, 'leafy', 80, pot.y, 0.98),
          still(...figure(plant, 'droop', 240, pot.y, 0.98)),
          // Soft: it gives under the finger, and the patch is dark.
          draw(<><Ellipse cx={223} cy={pot.y - 9} rx={12} ry={11} fill="#2A150C" opacity={0.55} /><Ellipse cx={220} cy={pot.y - 9} rx={6} ry={6.5} fill="#150904" opacity={0.6} /></>),
          move(squeeze(9), p('hand-point', 52, pot.y - 11, 0.62, { r: -90 })),
          move(squeeze(9), p('hand-point', 217, pot.y - 11, 0.62, { r: -90 })),
          draw(<><Mark x={24} y={24} good /><Mark x={296} y={24} /></>),
        ],
      };
    }

    case 'raise': {
      const pot = cut('grit', 86, 0.86);
      const next = cut('grit', 236, 0.86);
      return {
        pose: 0.8,
        layers: [
          bg('warm'),
          still(pot.piece, p('roots', 86, pot.y + 10, 0.76), ...figure(plant, 'leafy', 86, pot.y + 13, 0.88), p('cut-grit', 86, pot.y, 0.86, { o: 0.86, clip: [48, pot.y, 76, 16] })),
          still(next.piece, p('roots', 236, next.y + 1, 0.8)),
          move({ at: [0, 0.16, 0.5, 0.9, 1], y: [13, 13, 0, 0, 13] }, ...figure(plant, 'shoots', 236, next.y, 0.94)),
          draw(<><Dash d={`M170 ${next.y} L302 ${next.y}`} color={ink.good} w={2.6} /><Tag x={161} y={30} size={14}>{spec.tag}</Tag></>),
          draw(<Arrow d="M161 128 L161 72" tip={[161, 70]} angle={-90} color={ink.good} />, nudge(0, -9)),
        ],
      };
    }

    case 'pick': {
      const t = 0.3;
      return {
        layers: [
          bg('morning'),
          move(pulse([36, 128], 0.05), p('sun', 36, 128, 0.8)),
          ...potted(plant, 'bud', 118, 1.12, { floor: 206 }),
          still(p('basket', 260, 178, 1.02), ...[238, 250, 262, 274, 284, 256, 268].map((x, i) => p('bud-jasmine', x, i > 4 ? 174 : 180, 0.5, { r: (i % 3) * 26 - 26 }))),
          still(p('basket-rim', 260, 178, 1.02)),
          move({ at: [0, 0.08, t - 0.06, t, 0.56, 0.62, 0.9, 1], x: [30, 30, 0, 0, 96, 96, 30, 30], y: [-16, -16, 0, 0, 84, 84, -16, -16] }, p('hand-pinch', 160, 78, 0.92, { r: -6 })),
          move({ at: [0, 0.1, 0.12, t, 0.56, 0.6, 0.64, 1], x: [0, 0, 0, 0, 96, 96, 96, 96], y: [0, 0, 0, 0, 84, 92, 96, 96], o: [0, 0, 1, 1, 1, 1, 0, 0] }, p('bud-jasmine', 158, 88, 0.7, { r: 10 })),
        ],
      };
    }

    case 'underleaf':
      return {
        layers: [
          bg('close'),
          still(p(`leaf-${kind}-under` in SPRITES ? (`leaf-${kind}-under` as SpriteName) : 'leaf-bougainvillea-healthy', 44, 156, 1.28, { r: 62 })),
          ...[[128, 106], [146, 118], [160, 92], [176, 104], [152, 136], [190, 78], [204, 96]].map(([x, y], i) => move(nudge(i % 2 ? 2 : -2, 1, 2), p('aphid', x, y, 0.9, { r: i * 50 }))),
          move({ at: [0, 0.2, 0.5, 0.8, 1], x: [-14, 0, 32, 8, -14], y: [16, 4, -14, 2, 16] }, p('lens', 160, 110, 1.05)),
        ],
      };

    case 'leafRead': {
      if (spec.which === 'stretch') {
        const left = potAt(plant, 84, 0.9, 206);
        const right = potAt(plant, 240, 0.9, 206);
        return {
          layers: [
            bg('split'),
            still(left.piece, right.piece),
            ...breeze(plant, 'bloom', 84, left.y, 0.94),
            move(sway([240, right.y], 2), p('stretched', 240, right.y, 0.98)),
            move(pulse([136, 32], 0.07), p('sun', 132, 36, 0.62)),
            draw(<><Mark x={24} y={24} good /><Mark x={296} y={24} /></>),
          ],
        };
      }
      const pot = potAt(plant, 70, 0.84, 206);
      const [ry, state] = ({ old: [pot.y - 22, 'old'], new: [pot.y - 66, 'new'], edge: [pot.y - 44, 'edge'] } as const)[spec.which];
      const sprite = `leaf-${kind}-${state}`;
      return {
        layers: [
          bg('pale'),
          still(pot.piece),
          ...breeze(plant, 'leafy', 70, pot.y, 0.92),
          draw(
            <G fill="none">
              <Path d={`M94 ${ry - 8} L172 60 M94 ${ry + 12} L166 176`} stroke={ink.bad} strokeWidth={1.8} strokeDasharray="4 5" />
              <Circle cx={70} cy={ry} r={26} stroke="#fff" strokeWidth={6} opacity={0.85} /><Circle cx={70} cy={ry} r={26} stroke={ink.bad} strokeWidth={3} />
            </G>,
            pulse([70, ry], 0.03)
          ),
          move(sway([190, 204], 2.4), p(sprite in SPRITES ? (sprite as SpriteName) : 'leaf-bougainvillea-old', 196, 190, 0.96, { r: 22 })),
        ],
      };
    }

    case 'layer': {
      const free = spec.at === 'free';
      const s = 0.86;
      const [mx, nx] = [74, 74 + 97 * 1.26];
      const mother = cut('moist', mx, s, 206);
      const next = cut('moist', nx, s, 206);
      const branch = 1.26;
      const pinAt = [nx + 1, mother.y + 5] as const;
      const t = 0.42;
      return {
        ms: 6500,
        pose: free ? 0.3 : 0.85,
        layers: [
          bg('day'),
          still(mother.piece, next.piece, p('roots', mx, mother.y + 1, 0.82)),
          ...breeze(plant, 'leafy', mx, mother.y, 0.9),
          free
            ? still(p('young-roots', nx, mother.y + 8, 1.15))
            : move({ at: [0, 0.45, 0.8, 0.97, 1], s: [0.1, 0.1, 1, 1, 0.1], o: [0, 0, 1, 1, 0], origin: [nx, mother.y + 6] }, p('young-roots', nx, mother.y + 8, 0.95)),
          still(p('layer-branch', mx, mother.y, branch)),
          free ? still(p('pin', pinAt[0], pinAt[1], 0.9)) : move({ at: [0, 0.1, 0.28, 0.97, 1], y: [-46, -46, 0, 0, -46], o: [0, 1, 1, 1, 0] }, p('pin', pinAt[0], pinAt[1], 0.9)),
          ...(free
            ? [
                draw(<Dash d={`M${mx + 78} ${mother.y - 48} L${mx + 96} ${mother.y - 12}`} />),
                ...snip(mx + 112, mother.y - 38, { s: 0.8, r: -12, t, dx: 40, dy: -16 }),
              ]
            : []),
        ],
      };
    }

    case 'cutting': {
      if (spec.at === 'take') {
        const [x, y, s] = [160, 122, 1.5];
        return {
          layers: [
            bg('close'),
            draw(<><Ellipse cx={x} cy={184} rx={46} ry={14} fill="#B65E3C" /><Ellipse cx={x} cy={180} rx={42} ry={11} fill="#F6F0E2" /><Ellipse cx={x - 8} cy={178} rx={26} ry={5} fill="#fff" /></>),
            move({ at: [0, 0.5, 0.64, 0.74, 0.9, 1], y: [-14, -14, 6, 6, -14, -14] }, p('cutting', x, y, s)),
            // The lower leaves come off.
            ...[-1, 1].map((side, i) => move({ at: [0, 0.03, 0.14 + i * 0.1, 0.34 + i * 0.1, 0.999, 1], x: [0, 0, 0, side * 54, 0, 0], y: [0, 0, 0, 70, 0, 0], r: [0, 0, 0, side * 120, 0, 0], o: [0, 1, 1, 0, 0, 0], origin: [x, y - 8] }, p('leaf-green', x + side * 4, y - 12 + i * 22, 1.7, { r: side * 66 }))),
            draw(<><Ruler x={98} y0={34} y1={160} /><Tag x={58} y={97}>{spec.tag ?? ''}</Tag></>),
          ],
        };
      }
      const pot = cut('moist', 160, 1.06, 208);
      return {
        ms: 7000,
        pose: 0.85,
        layers: [
          bg('day'),
          draw(<Path d="M70 0 L320 0 L320 220 L120 220 Z" fill="#234236" opacity={0.12} />),
          still(pot.piece),
          ...[-24, 0, 24].map((dx, i) => move({ at: [0, 0.25 + i * 0.06, 0.75, 0.97, 1], s: [0.1, 0.1, 1, 1, 0.1], o: [0, 0, 1, 1, 0], origin: [160 + dx, pot.y + 30] }, p('young-roots', 160 + dx, pot.y + 26, 0.72))),
          still(...[-24, 24, 0].map((dx, i) => p('cutting', 160 + dx, pot.y + (i === 2 ? 1 : 0), 0.96))),
          move({ at: [0, 0.04, 0.18, 0.97, 1], y: [-60, -60, 0, 0, -60], o: [0, 0, 1, 1, 0] }, p('bag', 160, pot.y - 4, 0.98)),
          move(sway([320, 0], 1.4), p('leaves-shade', 200, -20, 0.95)),
        ],
      };
    }

    case 'mulch': {
      const pot = wide('moist', 142, 1, 206);
      return {
        pose: 0.8,
        layers: [
          bg('warm'),
          still(pot.piece, p('roots', 142, pot.y + 1, 1.12)),
          still(...figure(plant, 'leafy', 142, pot.y, 0.94).slice(0, 1)),
          move(enter(0.24, { dy: -30, d: 0.2 }), p('mulch', 142, pot.y + 1, 1.52, { sy: 1.05 })),
          move(sway([142, pot.y], 0.8), figure(plant, 'leafy', 142, pot.y - 4, 0.94)[1]),
          ...[-44, 40, 58].map((dx, i) => move(fall(44, { from: 0.08 + i * 0.05, to: 0.4 + i * 0.05, n: 2, dx: 8 }), p('leaf-fallen', 142 + dx, pot.y - 48, 0.7, { r: 60 + i * 70 }))),
          ...(spec.tag ? [draw(<><Ruler x={232} y0={pot.y - 14} y1={pot.y + 3} /><Tag x={276} y={pot.y - 6}>{spec.tag}</Tag></>)] : []),
        ],
      };
    }

    case 'timeline': {
      const stages: Stage[] = ['bare', 'shoots', 'bud', 'bloom'];
      return {
        ms: 7500,
        pose: 0.9,
        layers: [
          bg('warm'),
          ...stages.flatMap((stage, i): SceneLayer[] => {
            const x = 42 + i * 79;
            const pot = potAt(plant, x, 0.62, 176);
            const t = 0.02 + i * 0.18;
            return [
              move({ ...enter(t, { d: 0.1 }), s: [0.88, 0.88, 1, 1, 0.88], origin: [x, 176] }, pot.piece, ...figure(plant, stage, x, pot.y, plant === 'bougainvillea-glabra' ? 0.56 : 0.66)),
              draw(<Tag x={x} y={200} size={13}>{spec.marks[i]}</Tag>, enter(t)),
              ...(i < 3 ? [draw(<Arrow d={`M${x + 33} 158 L${x + 42} 158`} tip={[x + 45, 158]} angle={0} />, enter(t + 0.1))] : []),
            ];
          }),
          draw(<><Sparkle x={250} y={42} s={1} /><Sparkle x={308} y={58} s={0.8} /></>, enter(0.7)),
        ],
      };
    }

    case 'symptom':
      return { layers: symptomLayers(spec.pic, plant), ms: 5000, pose: 0.5 };
  }
}
