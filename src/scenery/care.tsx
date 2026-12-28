import React from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import Svg, { Circle, G, Path } from 'react-native-svg';
import { Icon, IconTile } from '../components/icon';
import { Still, useLoop } from '../motion';
import { colour } from '../theme';
import type { IconName } from '../icons';
import { ink } from './palette';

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

const Layer = ({ children }: { children: React.ReactNode }) => (
  <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" viewBox="0 0 64 64">
    {children}
  </Svg>
);

const Sprout = () => (
  <G>
    <Path d="M20 54Q20 46 20 40" stroke={ink.stem} strokeWidth={2.6} strokeLinecap="round" />
    <Path d="M20 44Q8 44 8 34Q19 33 20 44Z" fill={ink.leafDeep} />
    <Path d="M20 42Q20 30 32 31Q32 42 20 42Z" fill={ink.leaf} />
  </G>
);

const Ground = () => <Path d="M4 58Q6 52 20 52Q36 52 38 58Z" fill={ink.soil} />;

/** Drops or granules falling in a repeating line. `size` is the tile's size. */
const Drip = ({ size, colour, round, delay }: { size: number; colour: string; round?: boolean; delay: number }) => {
  const fall = useLoop(1100, { delay });
  return (
    <Animated.View
      style={[
        StyleSheet.absoluteFill,
        {
          opacity: fall.interpolate({ inputRange: [0, 0.12, 0.8, 1], outputRange: [0, 1, 1, 0] }),
          transform: [
            { translateY: fall.interpolate({ inputRange: [0, 1], outputRange: [0, size * 0.34] }) },
          ],
        },
      ]}
    >
      <Layer>
        {round ? (
          <G fill={colour}>
            <Circle cx={16} cy={24} r={1.9} />
            <Circle cx={22} cy={20} r={1.9} />
            <Circle cx={27} cy={26} r={1.9} />
          </G>
        ) : (
          <Path d="M13 22q-3 5 0 6q3 -1 0 -6ZM21 19q-3 5 0 6q3 -1 0 -6ZM27 25q-3 5 0 6q3 -1 0 -6Z" fill={colour} />
        )}
      </Layer>
    </Animated.View>
  );
};

const Water = ({ size }: { size: number }) => {
  const tip = useLoop(2600, { swing: true });
  return (
    <>
      <Layer><Ground /><Sprout /></Layer>
      <Drip size={size} colour={ink.water} delay={0} />
      <Drip size={size} colour={ink.water} delay={550} />
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          {
            transformOrigin: '75% 30%',
            transform: [{ rotate: tip.interpolate({ inputRange: [0, 1], outputRange: ['-4deg', '-16deg'] }) }],
          },
        ]}
      >
        <Layer>
          <Path d="M42 22L25 12" stroke={ink.glazeDeep} strokeWidth={4} strokeLinecap="round" />
          <Path d="M27 7L20 16" stroke={ink.glazeDeep} strokeWidth={4} strokeLinecap="round" />
          <Path d="M56 14Q65 18 57 29" stroke={ink.glazeDeep} strokeWidth={3} fill="none" strokeLinecap="round" />
          <Path d="M39 13H57L58 32Q58 34 56 34H40Q38 34 38 32Z" fill={ink.glaze} />
          <Path d="M39 19H57.5L57.8 23H38.5Z" fill={ink.waterLight} />
        </Layer>
      </Animated.View>
    </>
  );
};

const Light = () => {
  const turn = useLoop(14000);
  return (
    <>
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          { transform: [{ rotate: turn.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) }] },
        ]}
      >
        <Layer>
          {Array.from({ length: 10 }, (_, i) => (
            <Path key={i} d="M29 14L32 4L35 14Z" transform={`rotate(${i * 36} 32 32)`} fill={ink.marigoldDeep} />
          ))}
        </Layer>
      </Animated.View>
      <Layer>
        <Circle cx={32} cy={32} r={14.5} fill={ink.sun} />
        <Path d="M26 31q2 -2.5 4 0M34 31q2 -2.5 4 0M27.5 36q4.5 4 9 0" stroke={ink.terracottaDeep} strokeWidth={1.8} strokeLinecap="round" fill="none" />
      </Layer>
    </>
  );
};

const Feed = ({ size }: { size: number }) => {
  const shake = useLoop(700, { swing: true });
  return (
    <>
      <Layer><Ground /><Sprout /></Layer>
      <Drip size={size} colour={ink.marigoldDeep} round delay={0} />
      <Drip size={size} colour={ink.marigoldDeep} round delay={550} />
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          {
            transformOrigin: '80% 25%',
            transform: [{ rotate: shake.interpolate({ inputRange: [0, 1], outputRange: ['-3deg', '5deg'] }) }],
          },
        ]}
      >
        <Layer>
          <Path d="M40 15L58 9" stroke={ink.terracottaDeep} strokeWidth={5} strokeLinecap="round" />
          <Path d="M18 15Q28 6 42 11L43 18Q32 24 20 20Z" fill={ink.terracotta} />
          <Path d="M18 15Q30 10 41 13Q32 20 19 18Z" fill={ink.soil} />
        </Layer>
      </Animated.View>
    </>
  );
};

const Prune = () => {
  const snip = useLoop(1500, { swing: true });
  const blade = (from: string, to: string) => ({
    transformOrigin: '50% 50%',
    transform: [{ rotate: snip.interpolate({ inputRange: [0, 0.6, 1], outputRange: [from, from, to] }) }],
  });
  return (
    <>
      <Layer>
        <Path d="M6 14Q20 22 34 12" stroke={ink.stem} strokeWidth={3} strokeLinecap="round" fill="none" />
        <Path d="M12 17Q4 26 10 32Q18 26 12 17Z" fill={ink.leaf} />
        <Path d="M20 17Q28 4 38 6Q34 17 20 17Z" fill={ink.leafDeep} />
      </Layer>
      <Animated.View style={[StyleSheet.absoluteFill, blade('0deg', '-15deg')]}>
        <Layer>
          <Path d="M32 32L18 16Q17 24 27 35Z" fill={ink.cementDeep} />
          <Path d="M32 32L42 45" stroke={ink.coralDeep} strokeWidth={4} strokeLinecap="round" />
          <Circle cx={45} cy={50} r={6} stroke={ink.coralDeep} strokeWidth={4} fill="none" />
        </Layer>
      </Animated.View>
      <Animated.View style={[StyleSheet.absoluteFill, blade('0deg', '15deg')]}>
        <Layer>
          <Path d="M32 32L16 20Q24 18 36 28Z" fill={ink.cement} />
          <Path d="M32 32L46 40" stroke={ink.coral} strokeWidth={4} strokeLinecap="round" />
          <Circle cx={52} cy={42} r={6} stroke={ink.coral} strokeWidth={4} fill="none" />
        </Layer>
      </Animated.View>
      <Layer><Circle cx={32} cy={32} r={2.4} fill={ink.disc} /></Layer>
    </>
  );
};

const Repot = ({ size }: { size: number }) => {
  const hop = useLoop(2400, { swing: true });
  return (
    <>
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          { transform: [{ translateY: hop.interpolate({ inputRange: [0, 1], outputRange: [0, -size * 0.12] }) }] },
        ]}
      >
        <Layer>
          <Path d="M32 32V20" stroke={ink.stem} strokeWidth={2.8} strokeLinecap="round" />
          <Path d="M32 24Q18 24 17 12Q31 11 32 24Z" fill={ink.leafDeep} />
          <Path d="M32 22Q32 8 47 9Q46 22 32 22Z" fill={ink.leaf} />
          <Path d="M20 31H44Q43 45 32 46Q21 45 20 31Z" fill={ink.soil} />
          <Path d="M25 36q3 3 1 7M33 35q-2 4 1 8M40 35q-1 4 -3 6" stroke={ink.caudex} strokeWidth={1.3} fill="none" strokeLinecap="round" />
        </Layer>
      </Animated.View>
      <Layer>
        <Path d="M15 40H49L46 58Q45.7 60 44 60H20Q18.3 60 18 58Z" fill={ink.terracotta} />
        <Path d="M21 50l3.5 -3.5l3.5 3.5l3.5 -3.5l3.5 3.5l3.5 -3.5l3.5 3.5" stroke={ink.chalk} strokeWidth={1.6} fill="none" strokeLinejoin="round" strokeLinecap="round" />
        <Path d="M13 37H51V43H13Z" fill={ink.terracottaLight} />
      </Layer>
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
        {kind === 'light' && <Light />}
        {kind === 'feed' && <Feed size={size} />}
        {kind === 'prune' && <Prune />}
        {kind === 'repot' && <Repot size={size} />}
      </View>
    </Still.Provider>
    {stop && (
      <Layer>
        <Circle cx={32} cy={32} r={24} stroke={colour.accent} strokeWidth={5} fill="none" />
        <Path d="M15 15L49 49" stroke={colour.accent} strokeWidth={5} strokeLinecap="round" />
      </Layer>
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
  const turn = useLoop(20000, { active: sunny });
  const drift = useLoop(6000, { swing: true, active: !clear });
  if (UNDRAWN.includes(icon)) return <Icon name={icon} size={size * 0.75} color={colour.text2} />;
  const cloud = wet ? '#8FA9B5' : '#BFD0D8';
  return (
    <View
      style={{ width: size, height: size }}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {sunny && (
        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            {
              transform: [
                { translateX: clear ? 0 : size * 0.14 },
                { translateY: clear ? 0 : -size * 0.12 },
                { rotate: turn.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) },
              ],
            },
          ]}
        >
          <Layer>
            {Array.from({ length: 10 }, (_, i) => (
              <Path key={i} d="M29.5 15L32 6L34.5 15Z" transform={`rotate(${i * 36} 32 32)`} fill={ink.marigold} />
            ))}
            <Circle cx={32} cy={32} r={13} fill={ink.sun} />
          </Layer>
        </Animated.View>
      )}
      {wet && (
        <>
          <WeatherDrops size={size} delay={0} />
          <WeatherDrops size={size} delay={500} />
        </>
      )}
      {!clear && (
        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            { transform: [{ translateX: drift.interpolate({ inputRange: [0, 1], outputRange: [-size * 0.03, size * 0.05] }) }] },
          ]}
        >
          <Layer>
            <Path d="M16 46Q5 46 5 36.5Q6 28 15 27.5Q18 17 29 18Q39 18 42 27Q55 25 56 36Q56 46 45 46Z" fill={cloud} />
            {icon === 'weatherThunder' && <Path d="M32 38L25 50H31L28 60L39 46H33L37 38Z" fill={ink.marigold} />}
          </Layer>
        </Animated.View>
      )}
    </View>
  );
};

const WeatherDrops = ({ size, delay }: { size: number; delay: number }) => {
  const fall = useLoop(1000, { delay });
  return (
    <Animated.View
      style={[
        StyleSheet.absoluteFill,
        {
          opacity: fall.interpolate({ inputRange: [0, 0.2, 0.8, 1], outputRange: [0, 1, 1, 0] }),
          transform: [{ translateY: fall.interpolate({ inputRange: [0, 1], outputRange: [0, size * 0.24] }) }],
        },
      ]}
    >
      <Layer>
        <Path d="M20 42l-2 6M32 40l-2 6M44 42l-2 6" stroke={ink.water} strokeWidth={3} strokeLinecap="round" />
      </Layer>
    </Animated.View>
  );
};
