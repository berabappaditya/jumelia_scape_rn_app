import React, { useId, useState } from 'react';
import { Animated, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Circle, ClipPath, Defs, Ellipse, G, Line, Path, Rect } from 'react-native-svg';
import type { ItemName, Material, Scene as SceneSpec } from '../../content/compost';
import { ItemArt } from './items';
import { useLoop, useReducedMotion } from './motion';

/**
 * One illustrated moment of a compost guide.
 *
 * Drawn on a 320 × 200 stage from a small spec: a cut-away vessel, layers inside
 * it, things falling in, a tool, and the sky. Thirty-odd steps share this one
 * component, so a new recipe needs data and not a new drawing.
 *
 * The vessel is cut away on purpose. What matters in composting is what is
 * happening inside the bin, which is the part a photo cannot show.
 */

const W = 320;
const H = 200;

const FILL: Record<Material, { base: string; bits: string[] }> = {
  dry: { base: '#C98F4A', bits: ['#A86B2C', '#E0AE6A', '#8C5A22'] },
  scraps: { base: '#8DB56A', bits: ['#F0C541', '#D9603C', '#F6E9DA', '#4F8A45'] },
  bedding: { base: '#B98458', bits: ['#D7AA7C', '#96643C'] },
  soil: { base: '#6B4A30', bits: ['#8D6848', '#4C3320'] },
  half: { base: '#86592F', bits: ['#B9803F', '#5B3B20', '#C98F4A'] },
  compost: { base: '#46301F', bits: ['#6A4C35', '#2E1E13'] },
  slurry: { base: '#7E6240', bits: ['#94774F', '#6A5033'] },
  brew: { base: '#A0763F', bits: ['#C49B62', '#B98A50'] },
  gold: { base: '#CB9437', bits: ['#E8BE69', '#DDAA50'] },
  water: { base: '#8FC4DB', bits: ['#C6E3EE', '#B29545'] },
};
const LIQUID: Material[] = ['slurry', 'brew', 'gold', 'water'];

/** Inside of the cut-away vessel. */
const IN = { l: 98, r: 222, top: 72, bottom: 174 };
const inside = 'M98 72 H222 L213 166 Q212 174 204 174 H116 Q108 174 107 166Z';

/** Fixed scatter, so a layer looks the same every time it is drawn. */
const scatter = (n: number, seed: number) =>
  Array.from({ length: n }, (_, i) => {
    const a = Math.abs(Math.sin((i + 1) * 12.9898 + seed * 78.233) * 43758.5453) % 1;
    const b = Math.abs(Math.sin((i + 1) * 39.3467 + seed * 11.135) * 24634.6345) % 1;
    return { a, b };
  });

/** Places a piece of the stage, scaled to the measured width. */
const Part = ({
  k, x, y, w, h, style, children,
}: {
  k: number; x: number; y: number; w: number; h: number; style?: any; children: React.ReactNode;
}) => (
  <Animated.View style={[{ position: 'absolute', left: x * k, top: y * k, width: w * k, height: h * k }, style]}>
    {children}
  </Animated.View>
);

const Art = ({ k, w, h, children }: { k: number; w: number; h: number; children: React.ReactNode }) => (
  <Svg width={w * k} height={h * k} viewBox={`0 0 ${w} ${h}`}>
    {children}
  </Svg>
);

/* --------------------------------------------------------------- vessel ---- */

function Vessel({ spec, id, accent }: { spec: SceneSpec; id: string; accent: string }) {
  const { vessel, layers = [] } = spec;
  const height = IN.bottom - IN.top;
  let floor = IN.bottom;
  const shell = {
    bin: { wall: '#4E8A6A', dark: '#376650', glass: '#E6F0E9' },
    crate: { wall: '#C0744A', dark: '#96552F', glass: '#FBF1E6' },
    drum: { wall: '#4F86A8', dark: '#37657F', glass: '#EAF2F6' },
    plant: { wall: accent, dark: accent, glass: '#fff' },
  }[vessel];

  return (
    <G>
      <Defs>
        <ClipPath id={id}>
          <Path d={inside} />
        </ClipPath>
      </Defs>
      {/* Bricks: a bin must drain, and so must a crate. */}
      {vessel !== 'drum' && (
        <G>
          <Rect x={106} y={181} width={30} height={9} rx={2} fill="#B5553A" />
          <Rect x={184} y={181} width={30} height={9} rx={2} fill="#B5553A" />
        </G>
      )}
      <Path d="M90 68 H230 L220 172 Q219 183 208 183 H112 Q101 183 100 172Z" fill={shell.wall} />
      <Path d={inside} fill={shell.glass} />
      <G clipPath={`url(#${id})`}>
        {layers.map((layer, i) => {
          const h = layer.h * height;
          const y = floor - h;
          floor = y;
          const f = FILL[layer.m];
          const liquid = LIQUID.includes(layer.m);
          const last = i === layers.length - 1;
          return (
            <G key={i}>
              <Path
                d={
                  liquid || !last
                    ? `M90 ${y} H230 V${y + h + 1} H90Z`
                    : `M90 ${y + 3} Q108 ${y - 4} 126 ${y + 2} T160 ${y} T196 ${y + 2} T230 ${y + 1} V${y + h + 1} H90Z`
                }
                fill={f.base}
              />
              {scatter(Math.max(5, Math.round(layer.h * 62)), i + layer.h * 10).map((p, n) => {
                const cx = 100 + p.a * 120;
                const cy = y + 5 + p.b * Math.max(1, h - 8);
                const c = f.bits[n % f.bits.length];
                return liquid ? (
                  <Circle key={n} cx={cx} cy={cy} r={1.2 + (n % 3)} fill={c} opacity={0.8} />
                ) : layer.m === 'dry' || layer.m === 'half' ? (
                  <Ellipse key={n} cx={cx} cy={cy} rx={6} ry={2.6} fill={c} transform={`rotate(${Math.round(p.b * 180)} ${cx} ${cy})`} />
                ) : (
                  <Circle key={n} cx={cx} cy={cy} r={1.6 + (n % 3) * 0.9} fill={c} />
                );
              })}
              {liquid && last && <Rect x={90} y={y} width={140} height={3} fill="#fff" opacity={0.35} />}
            </G>
          );
        })}
      </G>
      {vessel === 'crate' && (
        // Slats across the window: a crate is open to the air on every side.
        <G opacity={0.9}>
          {[96, 122, 148].map((y) => (
            <Line key={y} x1={95} x2={225} y1={y} y2={y} stroke={shell.wall} strokeWidth={4} />
          ))}
        </G>
      )}
      {vessel === 'bin' &&
        [92, 116, 140, 162].map((y, i) => (
          <G key={y}>
            <Circle cx={95 + i * 2.2} cy={y} r={2.4} fill={shell.dark} />
            <Circle cx={225 - i * 2.2} cy={y} r={2.4} fill={shell.dark} />
          </G>
        ))}
      <Rect x={85} y={63} width={150} height={9} rx={4.5} fill={shell.dark} />
    </G>
  );
}

const PlantPot = () => (
  <G>
    <Path d="M112 128 H208 L200 180 Q199 188 190 188 H130 Q121 188 120 180Z" fill="#C45D3E" />
    <Rect x={106} y={118} width={108} height={15} rx={5} fill="#D97A5E" />
    <Ellipse cx={160} cy={119} rx={47} ry={6} fill="#46301F" />
  </G>
);

const Foliage = () => (
  <G>
    <Path d="M60 110 C58 80 62 60 60 30" stroke="#4F8A45" strokeWidth={5} fill="none" strokeLinecap="round" />
    <Path d="M60 84 C40 84 26 74 20 56 C42 54 56 64 60 84Z" fill="#6FA55F" />
    <Path d="M60 72 C80 72 94 62 100 44 C78 42 64 52 60 72Z" fill="#5C9450" />
    <Path d="M60 52 C46 50 36 40 34 26 C50 26 60 36 60 52Z" fill="#7DB56B" />
    <G>
      {[0, 60, 120, 180, 240, 300].map((r) => (
        <Ellipse key={r} cx={60} cy={13} rx={7} ry={10} fill="#D96A72" transform={`rotate(${r} 60 23)`} />
      ))}
      <Circle cx={60} cy={23} r={7} fill="#F4CF4A" />
    </G>
  </G>
);

const Face = ({ mood }: { mood: 'happy' | 'sleepy' }) => (
  <G>
    <Circle cx={14} cy={12} r={10} fill="#fff" />
    <Circle cx={46} cy={12} r={10} fill="#fff" />
    {mood === 'happy' ? (
      <G>
        <Circle cx={15} cy={13} r={4.6} fill="#1A2E1A" />
        <Circle cx={45} cy={13} r={4.6} fill="#1A2E1A" />
        <Circle cx={16.6} cy={11.2} r={1.5} fill="#fff" />
        <Circle cx={46.6} cy={11.2} r={1.5} fill="#fff" />
        <Path d="M22 25 Q30 34 38 25" stroke="#fff" strokeWidth={3.2} fill="none" strokeLinecap="round" />
      </G>
    ) : (
      <G>
        <Path d="M8 13 Q14 18 20 13 M40 13 Q46 18 52 13" stroke="#1A2E1A" strokeWidth={2.6} fill="none" strokeLinecap="round" />
        <Circle cx={30} cy={27} r={3} fill="#fff" />
      </G>
    )}
  </G>
);

/* ------------------------------------------------------------ animation ---- */

const FALL_MS = 1100;

function Falling({ items, k, to, running }: { items: ItemName[]; k: number; to: number; running: boolean }) {
  const v = useLoop(items.length * FALL_MS + 500, running, { rest: 0 });
  const total = items.length * FALL_MS + 500;
  return (
    <>
      {items.map((name, i) => {
        const x = 160 - 17 + (items.length === 1 ? 0 : ((i % 3) - 1) * 32);
        if (!running) {
          // Still frame: line them up above the vessel instead of hiding them.
          const n = items.length;
          return (
            <Part key={i} k={k} x={160 - 17 + (i - (n - 1) / 2) * 34} y={18 + (i % 2) * 7} w={34} h={34}>
              <ItemArt name={name} size={34 * k} />
            </Part>
          );
        }
        const a = (i * FALL_MS) / total;
        const b = ((i + 1) * FALL_MS) / total;
        const at = (p: number) => a + (b - a) * p;
        const pts = [0, at(0.001), at(0.2), at(0.45), at(0.85), at(0.999), 1];
        const travel = (to - 10) * k;
        return (
          <Part
            key={i} k={k} x={x} y={6} w={34} h={34}
            style={{
              opacity: v.interpolate({ inputRange: pts, outputRange: [0, 0, 1, 1, 1, 0, 0] }),
              transform: [
                { translateY: v.interpolate({ inputRange: pts, outputRange: [0, 0, 0, 4 * k, travel, travel + 4 * k, travel] }) },
                { rotate: v.interpolate({ inputRange: pts, outputRange: ['-12deg', '-12deg', '-12deg', '0deg', '28deg', '28deg', '28deg'] }) },
              ],
            }}
          >
            <ItemArt name={name} size={34 * k} />
          </Part>
        );
      })}
    </>
  );
}

const WAVE = [0, 0.25, 0.5, 0.75, 1];

function Tool({ tool, k, running, plant }: { tool: NonNullable<SceneSpec['tool']>; k: number; running: boolean; plant: boolean }) {
  const v = useLoop(tool === 'stir' || tool === 'fork' ? 1800 : 2200, running);
  const drops = useLoop(900, running, { rest: 0.5 });
  const swing = (n: number) => v.interpolate({ inputRange: WAVE, outputRange: [0, n * k, 0, -n * k, 0] });
  const tilt = (n: number) => v.interpolate({ inputRange: WAVE, outputRange: ['0deg', `${n}deg`, '0deg', `${-n}deg`, '0deg'] });

  if (tool === 'stir') {
    return (
      <Part k={k} x={140} y={14} w={60} h={136} style={{ transform: [{ translateX: swing(22) }, { rotate: tilt(9) }] }}>
        <Art k={k} w={60} h={136}>
          <Rect x={26} y={0} width={9} height={112} rx={4.5} fill="#D7AA6B" />
          <Rect x={20} y={104} width={21} height={30} rx={7} fill="#B98548" />
        </Art>
      </Part>
    );
  }
  if (tool === 'fork') {
    return (
      <Part k={k} x={132} y={6} w={60} h={126} style={{ transform: [{ translateY: swing(12) }, { rotate: tilt(11) }] }}>
        <Art k={k} w={60} h={126}>
          <Rect x={26} y={8} width={8} height={78} rx={4} fill="#D7AA6B" />
          <Rect x={17} y={2} width={26} height={9} rx={4.5} fill="#A06A34" />
          <Path d="M14 84 H46 M14 84 V120 M30 84 V122 M46 84 V120" stroke="#6E7F86" strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </Art>
      </Part>
    );
  }
  if (tool === 'sieve') {
    return (
      <>
        <Part
          k={k} x={112} y={44} w={96} h={34}
          style={{
            opacity: drops.interpolate({ inputRange: [0, 0.2, 0.8, 1], outputRange: [0, 1, 1, 0] }),
            transform: [{ translateY: drops.interpolate({ inputRange: [0, 1], outputRange: [0, 40 * k] }) }],
          }}
        >
          <Art k={k} w={96} h={34}>
            {scatter(16, 4).map((p, i) => <Circle key={i} cx={8 + p.a * 80} cy={4 + p.b * 26} r={1.8} fill="#6A4C35" />)}
          </Art>
        </Part>
        <Part k={k} x={100} y={16} w={120} h={36} style={{ transform: [{ translateX: swing(9) }] }}>
          <Art k={k} w={120} h={36}>
            <Path d="M18 14 Q38 0 60 6 Q86 0 102 14Z" fill="#86592F" />
            <Path d="M14 14 H106 L100 30 Q99 33 95 33 H25 Q21 33 20 30Z" fill="#EDE4D3" stroke="#B98548" strokeWidth={3} />
            <Path d="M30 16 V32 M44 16 V32 M58 16 V32 M72 16 V32 M86 16 V32 M19 24 H101" stroke="#B98548" strokeWidth={1.2} />
          </Art>
        </Part>
      </>
    );
  }

  if (tool === 'strain' || tool === 'squeeze') {
    const strain = tool === 'strain';
    return (
      <>
        <Part
          k={k} x={145} y={strain ? 70 : 66} w={30} h={24}
          style={{
            opacity: drops.interpolate({ inputRange: [0, 0.2, 0.8, 1], outputRange: [0, 1, 1, 0] }),
            transform: [{ translateY: drops.interpolate({ inputRange: [0, 1], outputRange: [0, (strain ? 20 : 34) * k] }) }],
          }}
        >
          <Art k={k} w={30} h={24}>
            <Path d="M10 2 q6 8 0 12 q-6 -4 0 -12Z M21 9 q5 7 0 11 q-5 -4 0 -11Z" fill={strain ? '#CB9437' : '#6FB3D2'} />
          </Art>
        </Part>
        {strain ? (
          <Part k={k} x={100} y={28} w={120} h={46} style={{ transform: [{ translateY: swing(2) }] }}>
            <Art k={k} w={120} h={46}>
              <Path d="M8 8 Q60 0 112 8 Q100 44 60 44 Q20 44 8 8Z" fill="#E9D9B8" />
              <Path d="M22 11 Q60 5 98 11 Q88 26 60 26 Q32 26 22 11Z" fill="#CB9437" />
              <Path d="M30 34 L42 27 M52 42 L58 28 M74 42 L70 28 M92 32 L82 25" stroke="#CDB98F" strokeWidth={2} strokeLinecap="round" />
              <Path d="M8 8 Q60 0 112 8" stroke="#B98548" strokeWidth={4} fill="none" strokeLinecap="round" />
            </Art>
          </Part>
        ) : (
          <Part
            k={k} x={112} y={8} w={130} h={64}
            style={{ transform: [{ scale: v.interpolate({ inputRange: WAVE, outputRange: [1, 0.94, 1, 0.94, 1] }) }] }}
          >
            <Art k={k} w={130} h={64}>
              <Path d="M24 36 q-14 4 -12 12 q8 5 16 1 M66 50 q4 10 -4 11 q-8 0 -10 -8" fill="#A86B2C" />
              <Path d="M66 20 H124 V46 H66Z" fill="#B97A52" />
              <Rect x={104} y={14} width={26} height={38} rx={4} fill="#5C8A5C" />
              <Rect x={20} y={12} width={54} height={44} rx={16} fill="#B97A52" />
              {[0, 1, 2, 3].map((i) => (
                <Rect key={i} x={15} y={11 + i * 11} width={34} height={12} rx={6} fill="#C98B62" stroke="#9A6240" strokeWidth={1.4} />
              ))}
              <Path d="M66 14 Q50 4 38 12 Q36 20 48 21 L62 25" fill="#C98B62" stroke="#9A6240" strokeWidth={1.4} />
            </Art>
          </Part>
        )}
      </>
    );
  }

  // The can and the spray bottle both sit up on the right and pour left.
  const reach = plant ? 44 : 34;
  return (
    <>
      <Part
        k={k} x={plant ? 178 : 158} y={plant ? 62 : 44} w={40} h={30}
        style={{
          opacity: drops.interpolate({ inputRange: [0, 0.15, 0.8, 1], outputRange: [0, 1, 0.9, 0] }),
          transform:
            tool === 'can'
              ? [{ translateY: drops.interpolate({ inputRange: [0, 1], outputRange: [0, reach * k] }) }]
              : [
                  { translateX: drops.interpolate({ inputRange: [0, 1], outputRange: [6 * k, -34 * k] }) },
                  { scale: drops.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1.25] }) },
                ],
        }}
      >
        <Art k={k} w={40} h={30}>
          {scatter(9, 7).map((p, i) => <Circle key={i} cx={6 + p.a * 28} cy={4 + p.b * 22} r={tool === 'can' ? 2.2 : 1.7} fill="#6FB3D2" />)}
        </Art>
      </Part>
      <Part
        k={k} x={plant ? 206 : 186} y={plant ? 18 : 2} w={96} h={76}
        style={{ transform: [{ rotate: v.interpolate({ inputRange: WAVE, outputRange: ['-10deg', '-16deg', '-10deg', '-16deg', '-10deg'] }) }] }}
      >
        <Art k={k} w={96} h={76}>
          {tool === 'can' ? (
            <G>
              <Path d="M66 28 C94 16 96 62 68 56" stroke="#37657F" strokeWidth={6} fill="none" />
              <Path d="M36 44 L10 26" stroke="#4F86A8" strokeWidth={9} strokeLinecap="round" />
              <Path d="M2 32 L16 16" stroke="#37657F" strokeWidth={8} strokeLinecap="round" />
              <Path d="M34 24 H70 L74 66 Q74 70 70 70 H34 Q30 70 30 66Z" fill="#4F86A8" />
              <Rect x={31} y={19} width={42} height={8} rx={4} fill="#37657F" />
              <Path d="M40 36 V58" stroke="#9CC3D8" strokeWidth={4} strokeLinecap="round" />
            </G>
          ) : (
            <G>
              <Path d="M34 34 H62 L66 70 Q66 74 62 74 H34 Q30 74 30 70Z" fill="#CB9437" />
              <Path d="M36 26 H60 V36 H36Z" fill="#E8E3DC" />
              <Path d="M14 12 H58 Q64 12 64 18 V26 H34 L30 20 H14Z" fill="#C45D3E" />
              <Path d="M34 26 L26 42" stroke="#A04826" strokeWidth={5} strokeLinecap="round" />
              <Path d="M39 44 V62" stroke="#F0D292" strokeWidth={4} strokeLinecap="round" />
            </G>
          )}
        </Art>
      </Part>
    </>
  );
}

function Sky({ sky, k, running }: { sky: NonNullable<SceneSpec['sky']>; k: number; running: boolean }) {
  const spin = useLoop(sky === 'wait' ? 6000 : 14000, running, { rest: sky === 'wait' ? 0.12 : 0 });
  if (sky === 'shade') {
    return (
      <>
        <Part k={k} x={258} y={10} w={40} h={40}><Art k={k} w={40} h={40}><Circle cx={20} cy={20} r={12} fill="#F4C64A" /></Art></Part>
        <Part k={k} x={34} y={0} w={250} h={52}>
          <Art k={k} w={250} h={52}>
            <Path d="M0 30 Q0 8 24 8 H226 Q250 8 250 30Z" fill="#5C8A5C" />
            {[0, 1, 2, 3, 4].map((i) => <Path key={i} d={`M${i * 50} 30 q25 24 50 0Z`} fill={i % 2 ? '#7DAE7D' : '#5C8A5C'} />)}
          </Art>
        </Part>
      </>
    );
  }
  if (sky === 'sun') {
    return (
      <Part k={k} x={18} y={10} w={56} h={56} style={{ transform: [{ rotate: spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) }] }}>
        <Art k={k} w={56} h={56}>
          {[0, 45, 90, 135, 180, 225, 270, 315].map((r) => (
            <Rect key={r} x={26} y={2} width={4} height={10} rx={2} fill="#F4C64A" transform={`rotate(${r} 28 28)`} />
          ))}
          <Circle cx={28} cy={28} r={13} fill="#F4C64A" />
        </Art>
      </Part>
    );
  }
  // Sun by day, moon by night, crossing in turn.
  const body = (from: number, to: number, child: React.ReactNode) => {
    const mid = (from + to) / 2;
    const r = [from, from + 0.06, mid, to - 0.06, to];
    const pad = [...(from > 0 ? [0] : []), ...r, ...(to < 1 ? [1] : [])];
    const fill = (vals: number[]) => [...(from > 0 ? [vals[0]] : []), ...vals, ...(to < 1 ? [vals[4]] : [])];
    return (
      <Part
        k={k} x={12} y={16} w={38} h={38}
        style={{
          opacity: spin.interpolate({ inputRange: pad, outputRange: fill([0, 1, 1, 1, 0]) }),
          transform: [
            { translateX: spin.interpolate({ inputRange: pad, outputRange: fill([0, 30, 129, 228, 258].map((n) => n * k)) }) },
            { translateY: spin.interpolate({ inputRange: pad, outputRange: fill([26, 14, -10, 14, 26].map((n) => n * k)) }) },
          ],
        }}
      >
        {child}
      </Part>
    );
  };
  return (
    <>
      {body(0, 0.5, <Art k={k} w={38} h={38}><Circle cx={19} cy={19} r={18} fill="#FBE7A8" /><Circle cx={19} cy={19} r={12} fill="#F4C64A" /></Art>)}
      {body(0.5, 1, <Art k={k} w={38} h={38}><Path d="M25 5 A15 15 0 1 0 34 27 A12 12 0 0 1 25 5Z" fill="#8C9CC0" /></Art>)}
    </>
  );
}

function Steam({ k, y, running }: { k: number; y: number; running: boolean }) {
  const v = useLoop(2600, running, { rest: 0.4 });
  return (
    <Part
      k={k} x={120} y={y} w={80} h={36}
      style={{
        opacity: v.interpolate({ inputRange: [0, 0.3, 0.7, 1], outputRange: [0, 0.8, 0.5, 0] }),
        transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [10 * k, -22 * k] }) }],
      }}
    >
      <Art k={k} w={80} h={36}>
        <Path d="M14 34 q-8 -8 0 -16 t0 -16 M40 34 q-8 -8 0 -16 t0 -16 M66 34 q-8 -8 0 -16 t0 -16" stroke="#A9B4AC" strokeWidth={3.4} fill="none" strokeLinecap="round" />
      </Art>
    </Part>
  );
}

function Worms({ n, k, running }: { n: number; k: number; running: boolean }) {
  const v = useLoop(1700, running);
  return (
    <>
      {[{ x: 110, y: 128 }, { x: 178, y: 118 }, { x: 144, y: 138 }].slice(0, n).map((p, i) => (
        <Part
          key={i} k={k} x={p.x} y={p.y} w={32} h={32}
          style={{
            transform: [
              { translateX: v.interpolate({ inputRange: WAVE, outputRange: (i % 2 ? [0, -5, 0, 5, 0] : [0, 5, 0, -5, 0]).map((m) => m * k) }) },
              { rotate: v.interpolate({ inputRange: WAVE, outputRange: ['0deg', '9deg', '0deg', '-9deg', '0deg'] }) },
            ],
          }}
        >
          <ItemArt name="worm" size={32 * k} />
        </Part>
      ))}
    </>
  );
}

/* ---------------------------------------------------------------- Scene ---- */

export function Scene({
  spec,
  accent,
  tint,
  still,
  style,
}: {
  spec: SceneSpec;
  accent: string;
  tint: string;
  /** Hold one frame. For lists, where six moving pictures is noise. */
  still?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const [width, setWidth] = useState(0);
  const reduced = useReducedMotion();
  const running = !still && !reduced && width > 0;
  const breathe = useLoop(3600, running);
  const id = `v${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const k = width / W;
  const plant = spec.vessel === 'plant';
  const level = (spec.layers ?? []).reduce((sum, l) => sum + l.h, 0);
  const surface = IN.bottom - level * (IN.bottom - IN.top);

  return (
    <View
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      // Decorative: the step's title and text say everything the picture does.
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      aria-hidden
      style={[{ width: '100%', aspectRatio: W / H, backgroundColor: tint, overflow: 'hidden' }, style]}
    >
      {width > 0 && (
        <>
          <Part k={k} x={0} y={0} w={W} h={H}>
            <Art k={k} w={W} h={H}>
              <Circle cx={160} cy={104} r={92} fill="#fff" opacity={0.5} />
              <Path d="M0 178 Q80 168 160 176 T320 174 V200 H0Z" fill={accent} opacity={0.18} />
            </Art>
          </Part>
          {!!spec.sky && <Sky sky={spec.sky} k={k} running={running} />}

          {plant && (
            <Part
              k={k} x={100} y={12} w={120} h={112}
              style={{
                transformOrigin: 'bottom',
                transform: [{ rotate: breathe.interpolate({ inputRange: WAVE, outputRange: ['0deg', '3deg', '0deg', '-3deg', '0deg'] }) }],
              }}
            >
              <Art k={k} w={120} h={112}><Foliage /></Art>
            </Part>
          )}

          <Part k={k} x={0} y={0} w={W} h={H}>
            <Art k={k} w={W} h={H}>
              {plant ? <PlantPot /> : <Vessel spec={spec} id={id} accent={accent} />}
            </Art>
          </Part>

          {!!spec.worms && <Worms n={spec.worms} k={k} running={running} />}
          {!!spec.steam && <Steam k={k} y={spec.cover ? 14 : 26} running={running} />}
          {!!spec.tool && <Tool tool={spec.tool} k={k} running={running} plant={plant} />}
          {!!spec.falling?.length && (
            <Falling items={spec.falling} k={k} to={plant ? 96 : Math.min(surface - 18, 140)} running={running} />
          )}

          {!!spec.cover && (
            <Part k={k} x={76} y={spec.cover === 'lid' ? 46 : 52} w={168} h={42}>
              <Art k={k} w={168} h={42}>
                {spec.cover === 'lid' ? (
                  <G>
                    <Rect x={70} y={0} width={28} height={9} rx={4.5} fill="#2A4F3D" />
                    <Path d="M6 26 Q8 7 30 7 H138 Q160 7 162 26Z" fill="#376650" />
                  </G>
                ) : (
                  <G>
                    <Path d="M4 14 Q84 -6 164 14 L160 34 Q150 26 140 34 T118 34 T96 34 T74 34 T52 34 T30 34 T8 34Z" fill="#E9D9B8" />
                    <Path d="M5 21 Q84 4 163 21" stroke="#B98548" strokeWidth={3} fill="none" />
                  </G>
                )}
              </Art>
            </Part>
          )}

          {/* In a worm bin the worms are the characters, so the bin has no face. */}
          {!!spec.mood && !spec.worms && (
            <Part
              k={k} x={130} y={plant ? 142 : 132} w={60} h={36}
              style={{ transform: [{ translateY: breathe.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, 2.5 * k, 0] }) }] }}
            >
              <Art k={k} w={60} h={36}><Face mood={spec.mood} /></Art>
            </Part>
          )}
        </>
      )}
    </View>
  );
}
