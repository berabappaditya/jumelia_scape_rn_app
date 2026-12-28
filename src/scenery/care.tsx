import React, { useMemo } from 'react';
import { Animated, Image, StyleSheet, View, type ImageSourcePropType } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { Icon, IconTile } from '../components/icon';
import { along, Breeze, Still, useLoop } from '../motion';
import { colour } from '../theme';
import type { IconName } from '../icons';

/**
 * Small moving pictures of the five care jobs, and of the weather.
 *
 * They show the action the words beside them describe, so someone skimming knows
 * at a glance whether today is a watering day or a cutting day. The words still
 * carry the instruction.
 */

export type CareKind = 'water' | 'light' | 'feed' | 'prune' | 'repot';

const TILE: Record<CareKind, string> = {
  water: '#D8EEF5',
  light: '#FFEDBF',
  feed: '#E3F0D3',
  prune: '#FCE1D6',
  repot: '#F1E3D2',
};

const ART = {
  sprout: require('../../assets/care/sprout.webp'),
  can: require('../../assets/care/can.webp'),
  scoop: require('../../assets/care/scoop.webp'),
  granules: require('../../assets/care/granules.webp'),
  drops: require('../../assets/care/drops.webp'),
  bladeBehind: require('../../assets/care/blade-behind.webp'),
  bladeFront: require('../../assets/care/blade-front.webp'),
  cutting: require('../../assets/care/cutting.webp'),
  pot: require('../../assets/care/pot.webp'),
  rootball: require('../../assets/care/rootball.webp'),
  cloud: require('../../assets/care/cloud.webp'),
  cloudRain: require('../../assets/care/cloud-rain.webp'),
  bolt: require('../../assets/care/bolt.webp'),
  halo: require('../../assets/scenery/halo.webp'),
  sun: require('../../assets/scenery/sun.webp'),
} satisfies Record<string, ImageSourcePropType>;

const Layer = ({ source }: { source: ImageSourcePropType }) => (
  <Image source={source} style={[StyleSheet.absoluteFill, s.fill]} fadeDuration={0} />
);

/** Places a painting inside a tile. All measures are on its 64 × 64 grid. */
const place = (size: number, x: number, y: number, w: number, h: number) =>
  ({ position: 'absolute', left: (x * size) / 64, top: (y * size) / 64, width: (w * size) / 64, height: (h * size) / 64 }) as const;

/** Two runs half a beat apart, so the stream never breaks. */
const Stream = ({ size, source, reach = 0.26, duration = 1200 }: { size: number; source: ImageSourcePropType; reach?: number; duration?: number }) => {
  const fall = useLoop(duration);
  const runs = useMemo(() => [0.3, 0.8].map((phase) => ({
    opacity: along(fall, (t) => Math.min(1, t * 6, (1 - t) * 4), phase),
    transform: [{ translateY: along(fall, (t) => size * (t * t * reach + t * 0.06), phase) }],
  })), [fall, reach, size]);
  return (
    <>
      {runs.map((pose, i) => (
        <Animated.View key={i} style={[StyleSheet.absoluteFill, pose]}><Layer source={source} /></Animated.View>
      ))}
    </>
  );
};

const Sprout = () => (
  <Breeze style={StyleSheet.absoluteFill} origin="33% 82%" degrees={2.4} duration={7000}><Layer source={ART.sprout} /></Breeze>
);

const Water = ({ size }: { size: number }) => {
  const tip = useLoop(3200, { swing: true });
  return (
    <>
      <Sprout />
      <Stream size={size} source={ART.drops} />
      <Animated.View
        style={[
          place(size, 21, -1, 45, 34.4),
          {
            transformOrigin: '70% 60%',
            transform: [{ rotate: tip.interpolate({ inputRange: [0, 1], outputRange: ['-14deg', '-24deg'] }) }],
          },
        ]}
      >
        <Layer source={ART.can} />
      </Animated.View>
    </>
  );
};

const Light = ({ size }: { size: number }) => {
  const turn = useLoop(40000);
  const breath = useLoop(4200, { swing: true });
  return (
    <>
      <Animated.View
        style={[
          place(size, -4, -4, 72, 72),
          {
            transform: [
              { rotate: turn.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) },
              { scale: breath.interpolate({ inputRange: [0, 1], outputRange: [1, 1.12] }) },
            ],
          },
        ]}
      >
        <Layer source={ART.halo} />
      </Animated.View>
      <View style={place(size, 18, 18, 28, 28)}><Layer source={ART.sun} /></View>
    </>
  );
};

const Feed = ({ size }: { size: number }) => {
  const shake = useLoop(1500, { swing: true });
  return (
    <>
      <Sprout />
      <Stream size={size} source={ART.granules} duration={1000} />
      <Animated.View
        style={[
          place(size, 11, -17, 58, 58),
          {
            transformOrigin: '80% 40%',
            transform: [{ rotate: shake.interpolate({ inputRange: [0, 0.4, 0.7, 1], outputRange: ['-2deg', '4deg', '0deg', '6deg'] }) }],
          },
        ]}
      >
        <Layer source={ART.scoop} />
      </Animated.View>
    </>
  );
};

const Prune = ({ size }: { size: number }) => {
  const snip = useLoop(2200, { swing: true });
  // Held open, then one quick close: a cut is a decision, not a flutter.
  const half = (open: number) => ({
    transformOrigin: '50% 51.8%',
    transform: [{ rotate: snip.interpolate({ inputRange: [0, 0.55, 0.9, 1], outputRange: [`${open}deg`, `${open}deg`, '0deg', '0deg'] }) }],
  });
  return (
    <>
      <Layer source={ART.cutting} />
      <View style={[place(size, 22, 6, 31, 62), { transform: [{ rotate: '-32deg' }] }]}>
        <Animated.View style={[StyleSheet.absoluteFill, half(-15)]}><Layer source={ART.bladeBehind} /></Animated.View>
        <Animated.View style={[StyleSheet.absoluteFill, half(13)]}><Layer source={ART.bladeFront} /></Animated.View>
      </View>
    </>
  );
};

const Repot = ({ size }: { size: number }) => {
  const hop = useLoop(3400, { swing: true });
  return (
    <>
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          {
            transform: [
              { translateY: hop.interpolate({ inputRange: [0, 0.25, 1], outputRange: [size * 0.1, size * 0.1, -size * 0.07] }) },
              { rotate: hop.interpolate({ inputRange: [0, 0.25, 1], outputRange: ['0deg', '0deg', '5deg'] }) },
            ],
          },
        ]}
      >
        <Layer source={ART.rootball} />
      </Animated.View>
      <Layer source={ART.pot} />
    </>
  );
};

/**
 * `stop` is for a "do not": the picture greys out, holds still and is struck
 * through. Scissors happily snipping beside "Do not cut" would tell anyone who
 * reads the picture first to do the one thing the words forbid.
 */
export const CareArt = ({ kind, size = 44, stop = false }: { kind: CareKind; size?: number; stop?: boolean }) => (
  <View
    style={{ width: size, height: size, borderRadius: size * 0.28, backgroundColor: stop ? colour.accentSoft : TILE[kind], overflow: 'hidden', flexShrink: 0 }}
    accessibilityElementsHidden
    importantForAccessibility="no-hide-descendants"
  >
    <Still.Provider value={stop}>
      <View style={[StyleSheet.absoluteFill, stop && { opacity: 0.45 }]}>
        {kind === 'water' && <Water size={size} />}
        {kind === 'light' && <Light size={size} />}
        {kind === 'feed' && <Feed size={size} />}
        {kind === 'prune' && <Prune size={size} />}
        {kind === 'repot' && <Repot size={size} />}
      </View>
    </Still.Provider>
    {stop && (
      <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" viewBox="0 0 64 64">
        <Circle cx={32} cy={32} r={24} stroke={colour.accent} strokeWidth={5} fill="none" />
        <Path d="M15 15L49 49" stroke={colour.accent} strokeWidth={5} strokeLinecap="round" />
      </Svg>
    )}
  </View>
);

/**
 * The season's pruning note, pictured. A note with no operation is a hold, which
 * is how the care engine reads it too. Training means tying in and not cutting,
 * so it must not get the scissors either.
 */
export const PruneArt = ({ operation, size }: { operation?: string; size: number }) =>
  operation === 'training' ? (
    <IconTile name="garden" tone="calm" size={size} />
  ) : (
    <CareArt kind="prune" size={size} stop={!operation} />
  );

/* --------------------------------------------------------------- weather ---- */

const SUNNY: IconName[] = ['weatherClear', 'weatherMainlyClear', 'weatherPartlyCloudy', 'weatherDrizzle', 'weatherShowers'];
const CLEAR: IconName[] = ['weatherClear'];
const WET: IconName[] = ['weatherDrizzle', 'weatherRain', 'weatherRainHeavy', 'weatherShowers', 'weatherThunder'];

/** Readings with no drawing. Showing a plain cloud for snow would misreport it. */
const UNDRAWN: IconName[] = ['weatherSnow', 'weatherHail', 'weatherUnknown'];

/** Today's sky: a sun, a cloud, rain, or whichever of them the reading calls for. */
export const WeatherArt = ({ icon, size = 52 }: { icon: IconName; size?: number }) => {
  const sunny = SUNNY.includes(icon);
  const clear = CLEAR.includes(icon);
  const wet = WET.includes(icon);
  const turn = useLoop(40000, { active: sunny });
  const drift = useLoop(7000, { swing: true, active: !clear });
  const flash = useLoop(4600, { active: icon === 'weatherThunder' });
  if (UNDRAWN.includes(icon)) return <Icon name={icon} size={size * 0.75} color={colour.text2} />;
  return (
    <View
      style={{ width: size, height: size }}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {sunny && (
        <View style={clear ? StyleSheet.absoluteFill : place(size, 17, -7, 50, 50)}>
          <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ rotate: turn.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) }, { scale: 1.2 }] }]}>
            <Layer source={ART.halo} />
          </Animated.View>
          <Image source={ART.sun} style={s.sunDisc} fadeDuration={0} />
        </View>
      )}
      {wet && <View style={place(size, 10, 24, 46, 46)}><Stream size={size * 0.72} source={ART.drops} /></View>}
      {icon === 'weatherThunder' && (
        <Animated.View
          style={[place(size, 25, 34, 17, 25.5), { opacity: flash.interpolate({ inputRange: [0, 0.6, 0.63, 0.66, 0.7, 1], outputRange: [1, 1, 0.2, 1, 1, 1] }) }]}
        >
          <Layer source={ART.bolt} />
        </Animated.View>
      )}
      {!clear && (
        <Animated.View
          style={[
            place(size, 1, 17, 60, 24.4),
            { transform: [{ translateX: drift.interpolate({ inputRange: [0, 1], outputRange: [-size * 0.03, size * 0.05] }) }] },
          ]}
        >
          <Layer source={wet ? ART.cloudRain : ART.cloud} />
        </Animated.View>
      )}
    </View>
  );
};

const s = StyleSheet.create({
  fill: { width: '100%', height: '100%' },
  sunDisc: { position: 'absolute', left: '29%', top: '29%', width: '42%', height: '42%' },
});
