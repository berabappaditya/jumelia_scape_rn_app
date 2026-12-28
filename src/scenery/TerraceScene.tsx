import React, { useMemo, useState } from 'react';
import { Animated, Image, StyleSheet, View, type ImageSourcePropType, type StyleProp, type ViewStyle } from 'react-native';
import type { Ritu } from '../components/garden';
import { along, Breeze, useLoop } from '../motion';
import { Butterfly } from './Butterfly';
import { SKY } from './palette';

/**
 * An Indian rooftop, in whichever ritu it is now.
 *
 * The sky, the light and what moves through the air belong to the season: kites
 * in Shishira, falling palash petals in Vasanta, rain in Varsha, kash grass in
 * Sharad. The rooftop itself stays put, because it is the reader's own.
 *
 * ⚠️ The same limit applies here as to `care/ritu.ts`: the scene shows a season
 * and must never suggest a care action timed to it.
 *
 * Every part is a painted layer from `tools/art/scenery.mjs`. Only their place
 * and opacity change, so the whole scene moves without redrawing anything.
 */

/** Height of the parapet the plants stand behind the lip of. */
export const LEDGE = 30;

const SKY_ART: Record<Ritu, ImageSourcePropType> = {
  vasant: require('../../assets/scenery/sky-vasant.webp'),
  grishma: require('../../assets/scenery/sky-grishma.webp'),
  varsha: require('../../assets/scenery/sky-varsha.webp'),
  sharad: require('../../assets/scenery/sky-sharad.webp'),
  hemant: require('../../assets/scenery/sky-hemant.webp'),
  shishir: require('../../assets/scenery/sky-shishir.webp'),
};

const CITY_ART: Record<Ritu, ImageSourcePropType> = {
  vasant: require('../../assets/scenery/city-vasant.webp'),
  grishma: require('../../assets/scenery/city-grishma.webp'),
  varsha: require('../../assets/scenery/city-varsha.webp'),
  sharad: require('../../assets/scenery/city-sharad.webp'),
  hemant: require('../../assets/scenery/city-hemant.webp'),
  shishir: require('../../assets/scenery/city-shishir.webp'),
};

/** A small round picture of each ritu, for choosing between them. */
export const RITU_ART: Record<Ritu, ImageSourcePropType> = {
  vasant: require('../../assets/scenery/ritu-vasant.webp'),
  grishma: require('../../assets/scenery/ritu-grishma.webp'),
  varsha: require('../../assets/scenery/ritu-varsha.webp'),
  sharad: require('../../assets/scenery/ritu-sharad.webp'),
  hemant: require('../../assets/scenery/ritu-hemant.webp'),
  shishir: require('../../assets/scenery/ritu-shishir.webp'),
};

const ART = {
  palm: require('../../assets/scenery/palm.webp'),
  wall: require('../../assets/scenery/wall.webp'),
  halo: require('../../assets/scenery/halo.webp'),
  sun: require('../../assets/scenery/sun.webp'),
  cloudA: require('../../assets/scenery/cloud-a.webp'),
  cloudB: require('../../assets/scenery/cloud-b.webp'),
  monsoon: require('../../assets/scenery/monsoon.webp'),
  rainNear: require('../../assets/scenery/rain-near.webp'),
  rainFar: require('../../assets/scenery/rain-far.webp'),
  splash: require('../../assets/scenery/splash.webp'),
  mist: require('../../assets/scenery/mist.webp'),
  bird: require('../../assets/scenery/bird.webp'),
  kiteA: require('../../assets/scenery/kite-a.webp'),
  kiteB: require('../../assets/scenery/kite-b.webp'),
  kiteTail: require('../../assets/scenery/kite-tail.webp'),
  kashA: require('../../assets/scenery/kash-a.webp'),
  kashB: require('../../assets/scenery/kash-b.webp'),
  palash: require('../../assets/scenery/branch-palash.webp'),
  mango: require('../../assets/scenery/branch-mango.webp'),
} satisfies Record<string, ImageSourcePropType>;

const FALL = {
  palash: require('../../assets/scenery/fall-palash.webp'),
  pink: require('../../assets/scenery/fall-pink.webp'),
  shiuli: require('../../assets/scenery/fall-shiuli.webp'),
  amber: require('../../assets/scenery/fall-amber.webp'),
  rust: require('../../assets/scenery/fall-rust.webp'),
  olive: require('../../assets/scenery/fall-olive.webp'),
} satisfies Record<string, ImageSourcePropType>;

const TAU = Math.PI * 2;

const Art = ({ source, width, height, style }: { source: ImageSourcePropType; width: number; height: number; style?: object }) => (
  <Image source={source} style={[{ width, height }, style]} fadeDuration={0} />
);

/* -------------------------------------------------------------- backdrop ---- */

/**
 * Sky at the back, then whatever is in it, then the city. The paintings are
 * 480 × 260, and the palm's crown hangs in the city's at (424, 116).
 */
const Backdrop = ({ ritu, width, height, children }: { ritu: Ritu; width: number; height: number; children: React.ReactNode }) => {
  // Always at least as wide as the screen. A short scene lowers the roofs, to
  // keep open sky behind the title; a tall one is topped up with sky colour.
  const w = Math.max(width, 390);
  const h = (w * 260) / 480;
  const drop = Math.max(0, 200 - height) * 0.9;
  const k = w / 480;
  const place = { position: 'absolute', left: (width - w) / 2, bottom: LEDGE - 6 - drop } as const;
  return (
    <>
      <Art source={SKY_ART[ritu]} width={w} height={h} style={place} />
      {children}
      <View style={place}>
        <Art source={CITY_ART[ritu]} width={w} height={h} />
        <Breeze
          origin="50% 50%" degrees={2.4} duration={11000}
          style={{ position: 'absolute', left: (424 - 64) * k, top: (116 - 54) * k }}
        >
          <Art source={ART.palm} width={128 * k} height={108 * k} />
        </Breeze>
      </View>
    </>
  );
};

/** The terrace wall repeats every 480, and never stretches. */
const Wall = ({ width }: { width: number }) => (
  <View style={s.wall}>
    {Array.from({ length: Math.ceil(width / 480) }, (_, i) => (
      <Art key={i} source={ART.wall} width={480} height={34} />
    ))}
  </View>
);

/* ------------------------------------------------------------------- sky ---- */

const Sun = ({ size }: { size: number }) => {
  const turn = useLoop(90000);
  const breath = useLoop(7000, { swing: true });
  const rotate = turn.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  const scale = breath.interpolate({ inputRange: [0, 1], outputRange: [1, 1.12] });
  return (
    <View style={{ position: 'absolute', top: 2, right: 10, width: size, height: size }}>
      <Animated.View style={{ transform: [{ rotate }, { scale }] }}>
        <Art source={ART.halo} width={size} height={size} />
      </Animated.View>
      <Art source={ART.sun} width={size * 0.36} height={size * 0.36} style={{ position: 'absolute', left: size * 0.32, top: size * 0.32 }} />
    </View>
  );
};

/** Crosses the whole sky and comes round again, never turning back. */
const Cloud = ({
  source, width, top, sky, duration, phase, opacity,
}: {
  source: ImageSourcePropType; width: number; top: number; sky: number; duration: number; phase: number; opacity: number;
}) => {
  const drift = useLoop(duration);
  const translateX = useMemo(() => along(drift, (t) => -width + t * (sky + width), phase), [drift, phase, sky, width]);
  return (
    <Animated.View style={{ position: 'absolute', top, left: 0, opacity, transform: [{ translateX }] }}>
      <Art source={source} width={width} height={width * 0.45} />
    </Animated.View>
  );
};

const Monsoon = ({ width }: { width: number }) => {
  const drift = useLoop(38000, { swing: true });
  const w = Math.max(width, 390) + 130;
  const translateX = drift.interpolate({ inputRange: [0, 1], outputRange: [-110, -20] });
  return (
    <Animated.View style={{ position: 'absolute', top: -52, left: 0, opacity: 0.62, transform: [{ translateX }] }}>
      <Art source={ART.monsoon} width={w} height={110} />
    </Animated.View>
  );
};

/* ------------------------------------------------------------------- air ---- */

/** One thing drifting down across the scene, sliding from side to side as it goes. */
const Falling = ({
  source, left, height, duration, phase, size, turns,
}: {
  source: ImageSourcePropType; left: number; height: number; duration: number; phase: number; size: number; turns: number;
}) => {
  const fall = useLoop(duration);
  const pose = useMemo(() => {
    const swing = (t: number) => Math.sin(TAU * (t * 2.5 + phase));
    return {
      opacity: along(fall, (t) => Math.min(1, t * 14, (1 - t) * 8), phase),
      transform: [
        // It hangs at the end of each slide, then slips down through the middle.
        { translateY: along(fall, (t) => -20 + t * height + 5 * Math.abs(swing(t)), phase) },
        { translateX: along(fall, (t) => 17 * swing(t) - 26 * t, phase) },
        { rotate: along(fall, (t) => turns * 360 * t + 34 * swing(t), phase, 'deg') },
        { scaleX: along(fall, (t) => 0.62 + 0.38 * Math.cos(TAU * t * 3), phase) },
      ],
    };
  }, [fall, height, phase, turns]);
  return (
    <Animated.View style={[{ position: 'absolute', top: 0, left }, pose]}>
      <Art source={source} width={size} height={size} />
    </Animated.View>
  );
};

/** Clear of the left side, where the title is. */
const FALL_SPOTS = [
  { x: 0.52, duration: 12000, phase: 0.12, size: 15, turns: 0.6 },
  { x: 0.58, duration: 14500, phase: 0.55, size: 19, turns: -0.4 },
  { x: 0.65, duration: 11000, phase: 0.82, size: 13, turns: 0.9 },
  { x: 0.72, duration: 13000, phase: 0.32, size: 18, turns: -0.7 },
  { x: 0.8, duration: 15500, phase: 0.68, size: 16, turns: 0.5 },
  { x: 0.88, duration: 12500, phase: 0.02, size: 20, turns: -0.5 },
  { x: 0.96, duration: 14000, phase: 0.45, size: 14, turns: 0.8 },
];

const FallingRun = ({ width, height, art }: { width: number; height: number; art: ImageSourcePropType[] }) => (
  <>
    {FALL_SPOTS.map(({ x, ...spot }, i) => (
      <Falling key={x} {...spot} left={width * x} height={height} source={art[i % art.length]} />
    ))}
  </>
);

/** Slanting sheets of rain. The painting repeats every 240, and so does its fall. */
const Rain = ({ source, width, height, duration, opacity }: {
  source: ImageSourcePropType; width: number; height: number; duration: number; opacity: number;
}) => {
  const fall = useLoop(duration);
  const translateY = fall.interpolate({ inputRange: [0, 1], outputRange: [-240, 0] });
  const columns = Math.ceil((width + 120) / 480);
  const rows = Math.ceil((height + 80) / 240) + 1;
  return (
    <View style={{ position: 'absolute', top: -40, left: -60, width: columns * 480, opacity, transform: [{ rotate: '9deg' }] }}>
      <Animated.View style={{ flexDirection: 'row', flexWrap: 'wrap', transform: [{ translateY }] }}>
        {Array.from({ length: rows * columns }, (_, i) => <Art key={i} source={source} width={480} height={240} />)}
      </Animated.View>
    </View>
  );
};

/** Where a drop breaks on top of the wall. */
const Splash = ({ left, phase, bottom }: { left: number; phase: number; bottom: number }) => {
  const beat = useLoop(1300);
  const pose = useMemo(() => ({
    opacity: along(beat, (t) => (t < 0.45 ? Math.sin((Math.PI * t) / 0.45) : 0), phase),
    transform: [{ scale: along(beat, (t) => 0.35 + Math.min(t / 0.45, 1) * 0.75, phase) }],
  }), [beat, phase]);
  return (
    <Animated.View style={[{ position: 'absolute', left, bottom }, pose]}>
      <Art source={ART.splash} width={18} height={10.5} />
    </Animated.View>
  );
};

/** A loose flock crossing the sky, each bird beating at its own rate, then a gap. */
const FLOCK = [
  { x: 0, y: 6, size: 18, beat: 620 },
  { x: 24, y: -4, size: 15, beat: 560 },
  { x: 40, y: 13, size: 16, beat: 680 },
  { x: 62, y: 2, size: 12, beat: 520 },
  { x: 74, y: 20, size: 12, beat: 600 },
];

const Bird = ({ x, y, size, beat }: (typeof FLOCK)[number]) => {
  const flap = useLoop(beat, { swing: true });
  const scaleY = flap.interpolate({ inputRange: [0, 1], outputRange: [1, -0.35] });
  return (
    <Animated.View style={{ position: 'absolute', left: x, top: y, transform: [{ scaleY }] }}>
      <Art source={ART.bird} width={size} height={(size * 14) / 30} />
    </Animated.View>
  );
};

const Birds = ({ width, top }: { width: number; top: number }) => {
  const fly = useLoop(26000);
  const transform = useMemo(() => [
    { translateX: along(fly, (t) => -100 + Math.min(1, t / 0.8) * (width + 120), 0.42) },
    { translateY: along(fly, (t) => 10 * Math.sin(TAU * t * 1.3) - 16 * t, 0.42) },
  ], [fly, width]);
  return (
    <Animated.View style={{ position: 'absolute', top, left: 0, width: 90, height: 34, transform }}>
      {FLOCK.map((bird) => <Bird key={bird.x} {...bird} />)}
    </Animated.View>
  );
};

/** A patang riding the winter wind in a slow figure of eight, its tail trailing. */
const Kite = ({ source, top, left, size, phase }: {
  source: ImageSourcePropType; top: number; left: number; size: number; phase: number;
}) => {
  const ride = useLoop(12000);
  const transform = useMemo(() => [
    { translateX: along(ride, (t) => 24 * Math.sin(TAU * t), phase) },
    { translateY: along(ride, (t) => 11 * Math.sin(TAU * 2 * t + 0.6), phase) },
    { rotate: along(ride, (t) => 14 + 13 * Math.sin(TAU * t + 1.2) + 3 * Math.sin(TAU * 6 * t), phase, 'deg') },
  ], [phase, ride]);
  return (
    <Animated.View style={{ position: 'absolute', top, left, transform }}>
      <Breeze origin="50% 0%" degrees={13} duration={3600} phase={phase} style={{ position: 'absolute', left: size * 0.3, top: size * 0.98 }}>
        <Art source={ART.kiteTail} width={size * 0.4} height={size * 1.2} />
      </Breeze>
      <Art source={source} width={size} height={size * 1.1} />
    </Animated.View>
  );
};

const Kash = ({ source, side, height, phase }: {
  source: ImageSourcePropType; side: 'left' | 'right'; height: number; phase: number;
}) => (
  <Breeze degrees={3.4} phase={phase} style={{ position: 'absolute', [side]: -height * 0.2, bottom: LEDGE - 3 }}>
    <Art source={source} width={(height * 130) / 195} height={height} />
  </Breeze>
);

const Branch = ({ source }: { source: ImageSourcePropType }) => (
  <Breeze origin="100% 12%" degrees={1.7} duration={10000} style={s.branch}>
    <Art source={source} width={188} height={121.5} />
  </Breeze>
);

const Mist = ({ bottom, duration, opacity }: { bottom: number; duration: number; opacity: number }) => {
  const drift = useLoop(duration, { swing: true });
  const translateX = drift.interpolate({ inputRange: [0, 1], outputRange: [-50, 30] });
  return (
    <Animated.View style={{ position: 'absolute', bottom, left: -80, right: -80, height: 56, opacity, transform: [{ translateX }] }}>
      <Image source={ART.mist} style={s.fill} resizeMode="stretch" fadeDuration={0} />
    </Animated.View>
  );
};

/* ---------------------------------------------------------------- ritus ---- */

const Season = ({ ritu, width, height }: { ritu: Ritu; width: number; height: number }) => {
  switch (ritu) {
    case 'vasant':
      return (
        <>
          <Branch source={ART.palash} />
          <FallingRun width={width} height={height} art={[FALL.palash, FALL.pink]} />
          <Butterfly kind="amber" size={24} left={width * 0.3} top={height * 0.5} phase={0} />
          <Butterfly kind="blue" size={19} left={width * 0.62} top={height * 0.56} phase={0.45} />
        </>
      );
    case 'grishma':
      return (
        <>
          <Branch source={ART.mango} />
          <Birds width={width} top={height * 0.34} />
          <Butterfly kind="amber" size={22} left={width * 0.36} top={height * 0.52} phase={0.2} />
        </>
      );
    case 'varsha':
      return (
        <>
          <Monsoon width={width} />
          <Mist bottom={LEDGE} duration={21000} opacity={0.7} />
          <Rain source={ART.rainFar} width={width} height={height} duration={900} opacity={0.6} />
          <Rain source={ART.rainNear} width={width} height={height} duration={560} opacity={0.9} />
        </>
      );
    case 'sharad':
      return (
        <>
          <Kash source={ART.kashA} side="left" height={Math.min(138, height * 0.56)} phase={0} />
          <Kash source={ART.kashB} side="right" height={Math.min(156, height * 0.64)} phase={0.7} />
          <FallingRun width={width} height={height} art={[FALL.shiuli]} />
        </>
      );
    case 'hemant':
      return (
        <>
          <Mist bottom={LEDGE + 26} duration={24000} opacity={0.75} />
          <Birds width={width} top={height * 0.36} />
          <FallingRun width={width} height={height} art={[FALL.amber, FALL.rust, FALL.olive]} />
        </>
      );
    case 'shishir':
      return (
        <>
          <Birds width={width} top={height * 0.42} />
          <Kite source={ART.kiteB} top={height * 0.32} left={width * 0.42} size={25} phase={0.5} />
          <Kite source={ART.kiteA} top={height * 0.12} left={width * 0.54} size={42} phase={0} />
          <Mist bottom={LEDGE + 34} duration={20000} opacity={0.9} />
          <Mist bottom={LEDGE + 4} duration={27000} opacity={0.8} />
        </>
      );
  }
};

/** Clouds in each sky: how many, how strong. A rain sky has its own bank. */
const CLOUDS: Record<Ritu, number> = { vasant: 0.85, grishma: 0.55, varsha: 0, sharad: 1, hemant: 0.6, shishir: 0.75 };

/* ----------------------------------------------------------------- scene ---- */

export const TerraceScene = ({
  ritu,
  height = 200,
  children,
  style,
}: {
  ritu: Ritu;
  height?: number;
  /** Laid over the scene: the title, and whatever stands on the parapet. */
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) => {
  // Large text can make the scene taller than asked for.
  const [size, setSize] = useState({ width: 390, height });
  const { width } = size;
  const sky = CLOUDS[ritu];
  return (
    <View
      style={[{ minHeight: height, overflow: 'hidden', backgroundColor: SKY[ritu] }, style]}
      onLayout={(e) => {
        const next = { width: Math.round(e.nativeEvent.layout.width), height: Math.round(e.nativeEvent.layout.height) };
        setSize((now) => (now.width === next.width && now.height === next.height ? now : next));
      }}
    >
      <View
        style={[StyleSheet.absoluteFill, { pointerEvents: 'none' }]}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        <Backdrop ritu={ritu} width={width} height={size.height}>
          {ritu !== 'varsha' && <Sun size={ritu === 'grishma' ? 150 : 120} />}
          {sky > 0 && (
            <>
              <Cloud source={ART.cloudB} width={92} top={size.height * 0.3} sky={width} duration={150000} phase={0.42} opacity={sky * 0.75} />
              <Cloud source={ART.cloudA} width={132} top={6} sky={width} duration={96000} phase={0.55} opacity={sky} />
            </>
          )}
        </Backdrop>
        <Season key={ritu} ritu={ritu} width={width} height={size.height} />
        <Wall width={width} />
        {ritu === 'varsha' &&
          [0.06, 0.19, 0.33, 0.46, 0.58, 0.71, 0.83, 0.94].map((x, i) => (
            <Splash key={x} left={width * x} bottom={LEDGE - 9 + (i % 3) * 2} phase={(i * 0.37) % 1} />
          ))}
      </View>
      {children}
    </View>
  );
};

const s = StyleSheet.create({
  fill: { width: '100%', height: '100%' },
  wall: { position: 'absolute', left: 0, bottom: LEDGE - 34, flexDirection: 'row', height: 34 },
  branch: { position: 'absolute', top: -8, right: -8 },
});
