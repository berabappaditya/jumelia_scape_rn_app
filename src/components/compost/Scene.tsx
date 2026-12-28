import React, { useState } from 'react';
import { Animated, Image, View, type ImageSourcePropType, type StyleProp, type ViewStyle } from 'react-native';
import type { ItemName, Material, Scene as SceneSpec } from '../../content/compost';
import { Still } from '../../motion';
import { Butterfly } from '../../scenery/Butterfly';
import { PottedPlant } from '../../scenery/plants';
import { ItemArt } from './items';
import { useLoop, useReducedMotion } from './motion';

/**
 * One illustrated moment of a compost guide.
 *
 * Built on a 320 × 200 stage from a small spec: a cut-away vessel, layers inside
 * it, things falling in, a tool, and the sky. Thirty-odd steps share this one
 * component, so a new recipe needs data and not a new drawing. The parts are
 * painted by `tools/art/composting.mjs`.
 *
 * The vessel is cut away on purpose. What matters in composting is what is
 * happening inside the bin, which is the part a photo cannot show. It is drawn
 * in two halves, and everything that is inside it goes between them.
 */

const W = 320;
const H = 200;

const ART = {
  stage: require('../../../assets/compost/stage.webp'),
  paddle: require('../../../assets/compost/paddle.webp'),
  fork: require('../../../assets/compost/fork.webp'),
  sieve: require('../../../assets/compost/sieve.webp'),
  strainer: require('../../../assets/compost/strainer.webp'),
  squeeze: require('../../../assets/compost/squeeze.webp'),
  can: require('../../../assets/compost/can.webp'),
  sprayer: require('../../../assets/compost/sprayer.webp'),
  dropsWater: require('../../../assets/compost/drops-water.webp'),
  dropsGold: require('../../../assets/compost/drops-gold.webp'),
  spray: require('../../../assets/compost/spray.webp'),
  sifting: require('../../../assets/compost/sifting.webp'),
  steam: require('../../../assets/compost/steam.webp'),
  lid: require('../../../assets/compost/lid.webp'),
  cloth: require('../../../assets/compost/cloth.webp'),
  awning: require('../../../assets/compost/awning.webp'),
  moon: require('../../../assets/compost/moon.webp'),
  halo: require('../../../assets/scenery/halo.webp'),
  sun: require('../../../assets/scenery/sun.webp'),
} satisfies Record<string, ImageSourcePropType>;

const VESSEL: Record<Exclude<SceneSpec['vessel'], 'plant'>, { back: ImageSourcePropType; front: ImageSourcePropType }> = {
  bin: { back: require('../../../assets/compost/bin-back.webp'), front: require('../../../assets/compost/bin-front.webp') },
  crate: { back: require('../../../assets/compost/crate-back.webp'), front: require('../../../assets/compost/crate-front.webp') },
  drum: { back: require('../../../assets/compost/drum-back.webp'), front: require('../../../assets/compost/drum-front.webp') },
};

const FILL: Record<Material, ImageSourcePropType> = {
  dry: require('../../../assets/compost/fill-dry.webp'),
  half: require('../../../assets/compost/fill-half.webp'),
  scraps: require('../../../assets/compost/fill-scraps.webp'),
  bedding: require('../../../assets/compost/fill-bedding.webp'),
  soil: require('../../../assets/compost/fill-soil.webp'),
  compost: require('../../../assets/compost/fill-compost.webp'),
  slurry: require('../../../assets/compost/fill-slurry.webp'),
  brew: require('../../../assets/compost/fill-brew.webp'),
  gold: require('../../../assets/compost/fill-gold.webp'),
  water: require('../../../assets/compost/fill-water.webp'),
};
const LIQUID: Material[] = ['slurry', 'brew', 'gold', 'water'];

/** Inside of the cut-away vessel: `WINDOW` in the art script. */
const IN = { l: 98, w: 124, top: 72, bottom: 174 };
/** A material's picture is this deep, with its surface this far from its top. */
const FILL_H = 110;
const SURFACE = 6;

/** Places a piece of the stage, scaled to the measured width. */
const Part = ({
  k, x, y, w, h, style, children,
}: {
  k: number; x: number; y: number; w: number; h: number; style?: any; children?: React.ReactNode;
}) => (
  <Animated.View style={[{ position: 'absolute', left: x * k, top: y * k, width: w * k, height: h * k }, style]}>
    {children}
  </Animated.View>
);

const Fill = ({ source }: { source: ImageSourcePropType }) => (
  <Image source={source} style={{ width: '100%', height: '100%' }} fadeDuration={0} />
);

/* -------------------------------------------------------------- filling ---- */

/** Top layer first, so each lower one overlaps it with its own uneven surface. */
const Layers = ({ layers, k }: { layers: NonNullable<SceneSpec['layers']>; k: number }) => {
  let floor = IN.bottom;
  const placed = layers.map((layer) => {
    const h = layer.h * (IN.bottom - IN.top);
    floor -= h;
    return { ...layer, h, y: floor };
  });
  return (
    <>
      {placed.reverse().map(({ m, h, y }, i) => (
        <Part
          key={i} k={k} x={IN.l} y={y - SURFACE} w={IN.w} h={Math.min(h + SURFACE * 2.4, IN.bottom + 2 - y + SURFACE)}
          style={{ overflow: 'hidden', opacity: LIQUID.includes(m) ? 0.93 : 1 }}
        >
          <Image source={FILL[m]} style={{ width: IN.w * k, height: FILL_H * k }} fadeDuration={0} />
        </Part>
      ))}
    </>
  );
};

/* ------------------------------------------------------------ animation ---- */

const FALL_MS = 1300;
const ITEM = 38;

/** These come in a jar or a bowl, which is tipped out and never dropped in. */
const POURED: Partial<Record<ItemName, string>> = {
  urine: '#E3B033', ghee: '#F6C640', milk: '#FFFDF6', curd: '#FFFDF6', coconut: '#D9EEF0', besan: '#F3D36C', feed: '#B27A2C',
};

function Falling({ items, k, to, running }: { items: ItemName[]; k: number; to: number; running: boolean }) {
  const total = items.length * FALL_MS + 500;
  const v = useLoop(total, running, { rest: 0 });
  return (
    <>
      {items.map((name, i) => {
        if (!running) {
          // Still frame: line them up above the vessel instead of hiding them.
          const n = items.length;
          return (
            <Part key={i} k={k} x={160 - ITEM / 2 + (i - (n - 1) / 2) * 36} y={14 + (i % 2) * 7} w={ITEM} h={ITEM}>
              <ItemArt name={name} size={ITEM * k} />
            </Part>
          );
        }
        const x = 160 - ITEM / 2 + (items.length === 1 ? 0 : ((i % 3) - 1) * 30);
        const at = (p: number) => ((i + p) * FALL_MS) / total;
        // It hangs, then drops faster and faster, and settles into the heap.
        const pts = [0, at(0.001), at(0.18), at(0.42), at(0.55), at(0.67), at(0.76), at(0.84), at(0.999), 1];
        const travel = (to - 6) * k;
        const turn = i % 2 ? -1 : 1;
        const pour = POURED[name];
        if (pour) {
          const beat = [0, at(0.001), at(0.18), at(0.4), at(0.84), at(0.999), 1];
          return (
            <React.Fragment key={i}>
              <Part
                k={k} x={x - 8} y={30} w={ITEM} h={28.5}
                style={{
                  opacity: v.interpolate({ inputRange: [0, at(0.36), at(0.44), at(0.8), at(0.92), 1], outputRange: [0, 0, 1, 1, 0, 0] }),
                  transform: [{ translateY: v.interpolate({ inputRange: [0, at(0.36), at(0.92), 1], outputRange: [0, 0, Math.min(to - 10, 80) * k, 0] }) }],
                }}
              >
                <Image source={ART.dropsWater} tintColor={pour} style={{ width: '100%', height: '100%' }} fadeDuration={0} />
              </Part>
              <Part
                k={k} x={x + 14} y={4} w={ITEM} h={ITEM}
                style={{
                  opacity: v.interpolate({ inputRange: beat, outputRange: [0, 0, 1, 1, 1, 0, 0] }),
                  transform: [{ rotate: v.interpolate({ inputRange: beat, outputRange: ['0deg', '0deg', '0deg', '-104deg', '-112deg', '-70deg', '0deg'] }) }],
                }}
              >
                <ItemArt name={name} size={ITEM * k} />
              </Part>
            </React.Fragment>
          );
        }
        return (
          <Part
            key={i} k={k} x={x} y={4} w={ITEM} h={ITEM}
            style={{
              opacity: v.interpolate({ inputRange: pts, outputRange: [0, 0, 1, 1, 1, 1, 1, 1, 0, 0] }),
              transform: [
                { translateY: v.interpolate({ inputRange: pts, outputRange: [0, 0, 0, 3 * k, travel * 0.16, travel * 0.46, travel * 0.82, travel, travel + 7 * k, travel] }) },
                { rotate: v.interpolate({ inputRange: pts, outputRange: [-14, -14, -14, -8, 2, 16, 30, 38, 40, 40].map((d) => `${d * turn}deg`) }) },
                { scale: v.interpolate({ inputRange: pts, outputRange: [0.4, 0.4, 1, 1, 1, 1, 1, 0.94, 0.9, 0.9] }) },
              ],
            }}
          >
            <ItemArt name={name} size={ITEM * k} />
          </Part>
        );
      })}
    </>
  );
}

const WAVE = [0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875, 1];
const SIN = WAVE.map((t) => Math.sin(t * Math.PI * 2));

type ToolName = NonNullable<SceneSpec['tool']>;
/** These work inside the vessel, so its front and its filling cover them. */
const INSIDE: ToolName[] = ['stir', 'fork'];

function Tool({ tool, k, running, plant, surface }: { tool: ToolName; k: number; running: boolean; plant: boolean; surface: number }) {
  const v = useLoop(tool === 'stir' ? 2600 : 2400, running);
  const drops = useLoop(900, running, { rest: 0.5 });
  const swing = (n: number, lag = 0) =>
    v.interpolate({ inputRange: WAVE, outputRange: WAVE.map((t) => Math.sin((t + lag) * Math.PI * 2) * n * k) });
  const tilt = (n: number, from = 0) => v.interpolate({ inputRange: WAVE, outputRange: SIN.map((q) => `${from + q * n}deg`) });

  /** Two runs of the same drops, half a beat apart, so the pour never breaks. */
  const pour = ({ source, x, y, w, h, fall, slide = 0 }: {
    source: ImageSourcePropType; x: number; y: number; w: number; h: number; fall: number; slide?: number;
  }) => (
    <>
      {(running ? [0, 0.5] : [0.5]).map((lag) => {
        const seam = lag ? [0, 0.5, 0.5001, 1] : [0, 1];
        const run = (a: number, b: number) =>
          running
            ? drops.interpolate({ inputRange: seam, outputRange: lag ? [(a + b) / 2, b, a, (a + b) / 2] : [a, b] })
            : (a + b) / 2;
        const fade = lag
          ? { inputRange: [0, 0.3, 0.5, 0.7, 1], outputRange: [1, 0.9, 0, 1, 1] }
          : { inputRange: [0, 0.2, 0.8, 1], outputRange: [0, 1, 0.9, 0] };
        return (
          <Part
            key={lag} k={k} x={x} y={y} w={w} h={h}
            style={{ opacity: running ? drops.interpolate(fade) : 1, transform: [{ translateY: run(0, fall * k) }, { translateX: run(0, slide * k) }] }}
          >
            <Fill source={source} />
          </Part>
        );
      })}
    </>
  );

  switch (tool) {
    case 'stir':
      return (
        <Part k={k} x={130} y={Math.min(surface + 30, 170) - 136} w={60} h={136} style={{ transform: [{ translateX: swing(24) }, { translateY: swing(3, 0.25) }, { rotate: tilt(-9) }] }}>
          <Fill source={ART.paddle} />
        </Part>
      );
    case 'fork':
      return (
        <Part k={k} x={130} y={surface + 26 - 126} w={60} h={126} style={{ transform: [{ translateY: swing(11) }, { rotate: tilt(10, 6) }] }}>
          <Fill source={ART.fork} />
        </Part>
      );
    case 'sieve':
      return (
        <>
          {pour({ source: ART.sifting, x: 112, y: 50, w: 96, h: 34, fall: 48 })}
          <Part k={k} x={98} y={10} w={124} h={44} style={{ transform: [{ translateX: swing(9) }, { rotate: tilt(2) }] }}>
            <Fill source={ART.sieve} />
          </Part>
        </>
      );
    case 'strain':
      return (
        <>
          {pour({ source: ART.dropsGold, x: 140, y: 96, w: 40, h: 30, fall: 18 })}
          <Part k={k} x={76} y={52} w={168} h={60} style={{ transform: [{ translateY: swing(1.5) }] }}>
            <Fill source={ART.strainer} />
          </Part>
        </>
      );
    case 'squeeze':
      return (
        <>
          {pour({ source: ART.dropsWater, x: 128, y: 64, w: 40, h: 30, fall: 44 })}
          <Part
            k={k} x={112} y={2} w={140} h={74}
            style={{ transform: [{ scale: v.interpolate({ inputRange: WAVE, outputRange: SIN.map((q) => 0.97 + 0.03 * q) }) }, { rotate: tilt(1.5) }] }}
          >
            <Fill source={ART.squeeze} />
          </Part>
        </>
      );
    case 'can':
      return (
        <>
          {pour({ source: ART.dropsWater, x: plant ? 170 : 134, y: plant ? 92 : 34, w: 40, h: 30, fall: plant ? 24 : 40 })}
          {/* On a plant it waters the soil, not the flowers. */}
          <Part k={k} x={plant ? 206 : 164} y={plant ? 48 : -10} w={110} h={84} style={{ transformOrigin: '60% 60%', transform: [{ rotate: tilt(3, -24) }] }}>
            <Fill source={ART.can} />
          </Part>
        </>
      );
    case 'spray':
      return (
        <>
          {pour({ source: ART.spray, x: plant ? 190 : 150, y: plant ? 32 : 16, w: 48, h: 36, fall: 6, slide: -26 })}
          <Part k={k} x={plant ? 230 : 196} y={plant ? 28 : 12} w={62} h={110} style={{ transform: [{ rotate: tilt(1.5, -3) }] }}>
            <Fill source={ART.sprayer} />
          </Part>
        </>
      );
  }
}

const Sun = ({ size, turn }: { size: number; turn?: Animated.AnimatedInterpolation<string> }) => (
  <View style={{ width: size, height: size }}>
    <Animated.View style={{ width: size, height: size, transform: turn ? [{ rotate: turn }] : [] }}><Fill source={ART.halo} /></Animated.View>
    <Image source={ART.sun} fadeDuration={0} style={{ position: 'absolute', left: size * 0.3, top: size * 0.3, width: size * 0.4, height: size * 0.4 }} />
  </View>
);

function Sky({ sky, k, running }: { sky: NonNullable<SceneSpec['sky']>; k: number; running: boolean }) {
  const spin = useLoop(sky === 'wait' ? 9000 : 40000, running, { rest: sky === 'wait' ? 0.12 : 0 });
  if (sky === 'shade') return <Part k={k} x={0} y={0} w={W} h={44}><Fill source={ART.awning} /></Part>;
  if (sky === 'sun') {
    return (
      <Part k={k} x={6} y={-2} w={78} h={78}>
        <Sun size={78 * k} turn={spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] })} />
      </Part>
    );
  }
  // Sun by day, moon by night, crossing in turn.
  const body = (from: number, child: React.ReactNode) => {
    const to = from + 0.5;
    const steps = [0, 0.06, 0.15, 0.25, 0.35, 0.44, 0.5].map((t) => from + t);
    const pad = [...(from > 0 ? [0] : []), ...steps, ...(to < 1 ? [1] : [])];
    const fill = (f: (t: number) => number) => pad.map((p) => f(Math.max(0, Math.min(1, (p - from) * 2))));
    return (
      <Part
        k={k} x={0} y={12} w={56} h={56}
        style={{
          opacity: spin.interpolate({ inputRange: pad, outputRange: fill((t) => Math.min(1, t * 8, (1 - t) * 8)) }),
          transform: [
            { translateX: spin.interpolate({ inputRange: pad, outputRange: fill((t) => t * 264 * k) }) },
            { translateY: spin.interpolate({ inputRange: pad, outputRange: fill((t) => (30 - 48 * Math.sin(Math.PI * t)) * k) }) },
          ],
        }}
      >
        {child}
      </Part>
    );
  };
  return (
    <>
      {body(0, <Sun size={56 * k} />)}
      {body(0.5, <Fill source={ART.moon} />)}
    </>
  );
}

function Steam({ k, y, running }: { k: number; y: number; running: boolean }) {
  const v = useLoop(4200, running, { rest: 0.4 });
  const late = running ? 0.5 : 0;
  return (
    <>
      {(late ? [0, late] : [0]).map((lag) => {
        // The second wisp is half a breath behind the first.
        const pts = lag ? [0, 0.25, 0.4999, 0.5, 0.7, 1] : [0, 0.25, 0.7, 1];
        const age = (p: number) => (lag ? (p < 0.5 ? p + 0.5 : p - 0.5) : p);
        const ages = pts.map(age);
        return (
          <Part
            key={lag} k={k} x={lag ? 134 : 112} y={y} w={72} h={54}
            style={{
              opacity: v.interpolate({ inputRange: pts, outputRange: ages.map((a) => Math.sin(Math.PI * a) * 0.9) }),
              transform: [
                { translateY: v.interpolate({ inputRange: pts, outputRange: ages.map((a) => (14 - 40 * a) * k) }) },
                { scale: v.interpolate({ inputRange: pts, outputRange: ages.map((a) => 0.75 + 0.5 * a) }) },
              ],
            }}
          >
            <Fill source={ART.steam} />
          </Part>
        );
      })}
    </>
  );
}

const WORMS = [{ x: 108, y: 126, a: -8 }, { x: 178, y: 116, a: 24 }, { x: 142, y: 142, a: 6 }];

function Worms({ n, k, running }: { n: number; k: number; running: boolean }) {
  const v = useLoop(3200, running);
  return (
    <>
      {WORMS.slice(0, n).map((p, i) => {
        const wave = (amount: number, base = 0) => WAVE.map((t) => base + Math.sin((t + i * 0.31) * Math.PI * 2) * amount);
        return (
          // Stretch and gather: a worm moves by growing long, then short.
          <Part
            key={i} k={k} x={p.x} y={p.y} w={34} h={34}
            style={{
              transform: [
                { rotate: `${p.a}deg` },
                { translateX: v.interpolate({ inputRange: WAVE, outputRange: wave(4 * k) }) },
                { scaleX: v.interpolate({ inputRange: WAVE, outputRange: wave(0.14, 1) }) },
                { scaleY: v.interpolate({ inputRange: WAVE, outputRange: wave(-0.12, 0.95) }) },
              ],
            }}
          >
            <ItemArt name="worm" size={34 * k} />
          </Part>
        );
      })}
    </>
  );
}

/* ---------------------------------------------------------------- Scene ---- */

export function Scene({
  spec,
  tint,
  still,
  style,
}: {
  spec: SceneSpec;
  tint: string;
  /** Hold one frame. For lists, where six moving pictures is noise. */
  still?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const [width, setWidth] = useState(0);
  const reduced = useReducedMotion();
  const running = !still && !reduced && width > 0;
  const k = width / W;
  const { vessel, layers = [], tool, falling = [], worms, cover, mood } = spec;
  const level = layers.reduce((sum, l) => sum + l.h, 0);
  const surface = IN.bottom - level * (IN.bottom - IN.top);
  const toolArt = tool && <Tool key={tool} tool={tool} k={k} running={running} plant={vessel === 'plant'} surface={surface} />;
  const drop = (to: number) => falling.length > 0 && <Falling items={falling} k={k} to={to} running={running} />;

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
        <Still.Provider value={!running}>
          <Part k={k} x={0} y={0} w={W} h={H}><Fill source={ART.stage} /></Part>
          {!!spec.sky && <Sky key={spec.sky} sky={spec.sky} k={k} running={running} />}

          {vessel === 'plant' ? (
            <>
              <Part k={k} x={90} y={16} w={140} h={175}><PottedPlant plantId="rosa" width={140 * k} /></Part>
              {drop(76)}
              {toolArt}
            </>
          ) : (
            <>
              <Part k={k} x={60} y={56} w={200} h={144}><Fill source={VESSEL[vessel].back} /></Part>
              {/* Whatever goes in passes behind the rim and sinks into the heap. */}
              {running && drop(Math.min(surface - 14, 136))}
              {!!tool && INSIDE.includes(tool) && toolArt}
              <Layers layers={layers} k={k} />
              {!!worms && <Worms n={worms} k={k} running={running} />}
              <Part k={k} x={60} y={56} w={200} h={144} style={{ pointerEvents: 'none' }}><Fill source={VESSEL[vessel].front} /></Part>
              {!running && drop(0)}
              {!!spec.steam && <Steam k={k} y={cover ? 0 : 18} running={running} />}
              {!!tool && !INSIDE.includes(tool) && toolArt}
              {cover === 'lid' && <Part k={k} x={70} y={34} w={180} h={44}><Fill source={ART.lid} /></Part>}
              {cover === 'cloth' && <Part k={k} x={70} y={50} w={180} h={52}><Fill source={ART.cloth} /></Part>}
            </>
          )}

          {/* A thriving plant or a finished batch brings a visitor. */}
          {mood === 'happy' && <Butterfly kind="amber" size={20 * k} left={58 * k} top={86 * k} range={0.45 * k} />}
        </Still.Provider>
      )}
    </View>
  );
}
