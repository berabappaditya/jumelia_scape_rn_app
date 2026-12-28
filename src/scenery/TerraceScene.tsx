import React, { useState } from 'react';
import { Animated, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, Pattern, Rect, Stop } from 'react-native-svg';
import type { Ritu } from '../components/garden';
import { Sway, useLoop } from '../motion';
import { ink, SCENE, type SceneTone } from './palette';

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
 * Everything still is one SVG that never redraws. Everything moving is a small
 * layer on top of it.
 */

/** Height of the parapet the plants stand behind the lip of. */
export const LEDGE = 30;

/* -------------------------------------------------------------- backdrop ---- */

/** Drawn on a 390-wide grid, anchored to the bottom and cropped at the top. */
const Backdrop = ({ tone, id, drop }: { tone: SceneTone; id: string; drop: number }) => (
  <>
    <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" preserveAspectRatio="none" viewBox="0 0 10 100">
      <Defs>
        <LinearGradient id={`sky-${id}`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={tone.skyTop} />
          <Stop offset="0.85" stopColor={tone.skyBottom} />
        </LinearGradient>
      </Defs>
      <Rect width="10" height="100" fill={`url(#sky-${id})`} />
    </Svg>
    <Svg
      style={[StyleSheet.absoluteFill, { transform: [{ translateY: drop }] }]}
      width="100%"
      height="100%"
      viewBox="0 0 390 200"
      preserveAspectRatio="xMidYMax slice"
    >
      {/* Far rooftops, with the black water tanks every Indian skyline has. */}
      <Path
        fill={tone.far}
        d="M-60 200V128H-30V118H-8V128H14V110H46V134H70V96H84V88H104V96H118V126H148V114H186V136H206V102H222V92H244V102H258V130H290V116H330V104H352V134H376V112H408V126H450V200Z"
      />
      <Path
        fill={tone.far}
        d="M22 110V99Q22 97 24 97H34Q36 97 36 99V110ZM156 114V103Q156 101 158 101H170Q172 101 172 103V114ZM300 116V105Q300 103 302 103H314Q316 103 316 105V116Z"
      />
      {/* A coconut palm and a neem break the straight roofline. */}
      <G stroke={tone.near} strokeLinecap="round" fill="none">
        <Path d="M352 172Q348 134 358 104" strokeWidth={4} />
        <Path
          strokeWidth={4.5}
          d="M358 104Q344 92 328 102M358 104Q350 86 334 84M358 104Q360 84 372 78M358 104Q374 92 388 98M358 104Q376 104 386 116M358 104Q342 106 334 118"
        />
      </G>
      <Path
        fill={tone.near}
        d="M-60 200V150H-20V142H8Q10 122 30 124Q40 108 56 118Q74 114 76 130Q88 136 82 148H112V156H146V146H196V158H226V150H262V158H300V148H340V156H450V200Z"
      />
      <Path fill={tone.near} d="M156 146V134Q156 132 158 132H174Q176 132 176 134V146Z" />
      <G fill={tone.skyBottom} opacity={0.55}>
        <Path d="M124 164h6v8h-6ZM206 164h6v8h-6ZM238 158h6v8h-6ZM312 158h6v8h-6ZM-0 152h6v8h-6Z" />
      </G>
    </Svg>
  </>
);

/** The terrace wall: a lime-washed lip over a pierced jaali. Fixed height. */
const Parapet = () => (
  <View style={s.parapet}>
    <Svg width="100%" height="100%">
      <Defs>
        <Pattern id="jaali" width={26} height={22} patternUnits="userSpaceOnUse">
          <Rect width={26} height={22} fill={ink.terracotta} />
          <Path d="M13 2Q20 6 20 11Q20 16 13 20Q6 16 6 11Q6 6 13 2Z" fill={ink.terracottaDeep} />
          <Circle cx={0} cy={11} r={2.4} fill={ink.terracottaDeep} />
          <Circle cx={26} cy={11} r={2.4} fill={ink.terracottaDeep} />
        </Pattern>
      </Defs>
      <Rect y={8} width="100%" height={22} fill="url(#jaali)" />
      <Rect width="100%" height={9} fill="#F7DDC0" />
      <Rect y={9} width="100%" height={2} fill={ink.terracottaDeep} opacity={0.5} />
    </Svg>
  </View>
);

/* ---------------------------------------------------------------- movers ---- */

const Sun = ({ colour, size, style }: { colour: string; size: number; style?: StyleProp<ViewStyle> }) => {
  const turn = useLoop(60000);
  const rotate = turn.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  return (
    <View style={[{ width: size, height: size }, style]}>
      <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ rotate }] }]}>
        <Svg width="100%" height="100%" viewBox="-50 -50 100 100">
          {Array.from({ length: 12 }, (_, i) => (
            <Path
              key={i}
              d="M-3.5 -31L0 -46L3.5 -31Z"
              transform={`rotate(${i * 30})`}
              fill={colour}
              opacity={i % 2 ? 0.55 : 0.9}
            />
          ))}
        </Svg>
      </Animated.View>
      <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" viewBox="-50 -50 100 100">
        <Circle r={26} fill={colour} opacity={0.35} />
        <Circle r={21} fill={colour} />
      </Svg>
    </View>
  );
};

const Cloud = ({
  tone, width, top, left, duration, delay = 0,
}: {
  tone: SceneTone; width: number; top: number; left: `${number}%`; duration: number; delay?: number;
}) => {
  const drift = useLoop(duration, { swing: true, delay });
  const translateX = drift.interpolate({ inputRange: [0, 1], outputRange: [0, 46] });
  return (
    <Animated.View
      style={{ position: 'absolute', top, left, opacity: tone.cloudOpacity, transform: [{ translateX }] }}
    >
      <Svg width={width} height={width * 0.42} viewBox="0 0 100 42">
        <Path
          d="M16 42Q2 42 2 31Q2 21 14 20Q17 8 31 9Q39 0 52 3Q63 5 66 15Q82 12 87 24Q99 25 98 34Q97 42 86 42Z"
          fill={tone.cloud}
        />
      </Svg>
    </Animated.View>
  );
};

/** One thing drifting down across the scene, swinging as it goes. */
const Falling = ({
  children, left, height, duration, delay, sway = 26, spin = 300,
}: {
  children: React.ReactNode;
  left: `${number}%`;
  height: number;
  duration: number;
  delay: number;
  sway?: number;
  spin?: number;
}) => {
  const fall = useLoop(duration, { delay });
  return (
    <Animated.View
      style={{
        position: 'absolute',
        top: -14,
        left,
        // Hidden at 0, so one that has not started yet is not parked in the sky.
        opacity: fall.interpolate({ inputRange: [0, 0.06, 0.86, 1], outputRange: [0, 1, 1, 0] }),
        transform: [
          { translateY: fall.interpolate({ inputRange: [0, 1], outputRange: [0, height] }) },
          {
            translateX: fall.interpolate({
              inputRange: [0, 0.25, 0.5, 0.75, 1],
              outputRange: [0, sway, 0, sway, 4],
            }),
          },
          { rotate: fall.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${spin}deg`] }) },
        ],
      }}
    >
      {children}
    </Animated.View>
  );
};

/** Clear of the left third, where the title is. */
const FALL_SPOTS: { left: `${number}%`; duration: number; delay: number }[] = [
  { left: '38%', duration: 9000, delay: 0 },
  { left: '50%', duration: 11000, delay: 3600 },
  { left: '62%', duration: 9800, delay: 1500 },
  { left: '74%', duration: 12000, delay: 5200 },
  { left: '88%', duration: 10400, delay: 2600 },
];

const FallingRun = ({ height, draw }: { height: number; draw: (i: number) => React.ReactNode }) => (
  <>
    {FALL_SPOTS.map((spot, i) => (
      <Falling key={spot.left} {...spot} height={height}>
        {draw(i)}
      </Falling>
    ))}
  </>
);

/** Rain is one tall sheet sliding down by exactly its own repeat. */
const RainSheet = ({ height, duration, opacity, offset }: { height: number; duration: number; opacity: number; offset: number }) => {
  const TILE = 90;
  const fall = useLoop(duration);
  const translateY = fall.interpolate({ inputRange: [0, 1], outputRange: [0, TILE] });
  const id = `rain-${offset}`;
  return (
    <Animated.View
      style={{ position: 'absolute', left: 0, right: 0, top: -TILE, height: height + TILE, opacity, transform: [{ translateY }] }}
    >
      <Svg width="100%" height="100%">
        <Defs>
          <Pattern id={id} x={offset} width={64} height={TILE} patternUnits="userSpaceOnUse">
            <Path
              d="M10 8l-3 12M40 26l-3 12M24 52l-3 12M56 68l-3 12"
              stroke={ink.water}
              strokeWidth={1.8}
              strokeLinecap="round"
            />
          </Pattern>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#${id})`} />
      </Svg>
    </Animated.View>
  );
};

/** Birds crossing the whole sky, then a long gap before the next flight. */
const Birds = ({ width, top }: { width: number; top: number }) => {
  const fly = useLoop(24000, { delay: 600 });
  const translateX = fly.interpolate({ inputRange: [0, 0.75, 1], outputRange: [-60, width + 20, width + 20] });
  const translateY = fly.interpolate({ inputRange: [0, 0.4, 0.75, 1], outputRange: [10, -6, 4, 4] });
  return (
    <Animated.View style={{ position: 'absolute', top, left: 0, transform: [{ translateX }, { translateY }] }}>
      <Svg width={52} height={26} viewBox="0 0 52 26">
        <Path
          d="M4 14q4 -5 7 0q3 -5 7 0M22 7q4 -5 7 0q3 -5 7 0M32 19q4 -5 7 0q3 -5 7 0"
          stroke={ink.forest}
          strokeWidth={1.7}
          strokeLinecap="round"
          fill="none"
          opacity={0.65}
        />
      </Svg>
    </Animated.View>
  );
};

const Butterfly = ({ top, left, colour, delay }: { top: number; left: `${number}%`; colour: string; delay: number }) => {
  const flap = useLoop(420, { swing: true, delay });
  const wander = useLoop(9000, { swing: true, delay });
  const scaleX = flap.interpolate({ inputRange: [0, 1], outputRange: [1, 0.35] });
  return (
    <Animated.View
      style={{
        position: 'absolute', top, left,
        transform: [
          { translateX: wander.interpolate({ inputRange: [0, 1], outputRange: [0, 60] }) },
          { translateY: wander.interpolate({ inputRange: [0, 0.3, 0.7, 1], outputRange: [0, -14, 8, -6] }) },
          { rotate: '18deg' },
          { scaleX },
        ],
      }}
    >
      <Svg width={18} height={15} viewBox="0 0 18 15">
        <Path d="M9 7Q3 -2 1 3Q0 8 9 8Q1 9 3 13Q6 16 9 8Q12 16 15 13Q17 9 9 8Q18 8 17 3Q15 -2 9 7Z" fill={colour} />
        <Path d="M9 4V12" stroke={ink.forest} strokeWidth={1.4} strokeLinecap="round" />
      </Svg>
    </Animated.View>
  );
};

/** A patang with its tail and string, tugging in the winter wind. */
const Kite = ({
  top, left, size, colours, delay,
}: {
  top: number; left: `${number}%`; size: number; colours: [string, string]; delay: number;
}) => {
  const tug = useLoop(5200, { swing: true, delay });
  return (
    <Animated.View
      style={{
        position: 'absolute', top, left,
        transform: [
          { translateX: tug.interpolate({ inputRange: [0, 1], outputRange: [-8, 12] }) },
          { translateY: tug.interpolate({ inputRange: [0, 0.5, 1], outputRange: [4, -7, 2] }) },
          { rotate: tug.interpolate({ inputRange: [0, 1], outputRange: ['8deg', '22deg'] }) },
        ],
      }}
    >
      <Svg width={size} height={size * 2} viewBox="0 0 40 80">
        <Path d="M20 38Q10 58 2 80" stroke={ink.forest} strokeWidth={0.7} opacity={0.45} fill="none" />
        <Path d="M20 2L38 21L20 40L2 21Z" fill={colours[0]} />
        <Path d="M20 2L38 21L20 40Z" fill={colours[1]} />
        <Path d="M20 2V40M2 21Q20 8 38 21" stroke={ink.chalk} strokeWidth={1.1} fill="none" />
        <Path d="M20 38L13 50L20 47L27 50Z" fill={colours[0]} />
      </Svg>
    </Animated.View>
  );
};

/** Kash grass, the white plumes that mean Sharad in Bengal. */
const KashGrass = ({ style, delay, flip }: { style: StyleProp<ViewStyle>; delay: number; flip?: boolean }) => (
  <Sway style={style} degrees={5} duration={3600} delay={delay}>
    <Svg width={66} height={104} viewBox="0 0 66 104">
      <G transform={flip ? 'translate(66 0) scale(-1 1)' : undefined}>
        <Path
          d="M28 104Q24 60 12 34M33 104Q34 52 34 20M38 104Q44 64 54 42M30 104Q14 80 4 76M37 104Q52 84 62 82"
          stroke={ink.leaf} strokeWidth={1.8} fill="none" strokeLinecap="round"
        />
        <Path
          d="M13 38Q2 22 4 6Q16 16 16 36ZM34 26Q26 10 34 0Q42 12 36 26ZM52 46Q52 28 63 16Q66 34 56 47Z"
          fill={ink.white}
        />
        <Path d="M13 35Q9 22 6 12M34 24V6M54 44Q56 32 62 22" stroke="#E4DCCB" strokeWidth={1} fill="none" />
      </G>
    </Svg>
  </Sway>
);

/** A branch reaching in from the top right. Palash in Vasanta, mango in Grishma. */
const Branch = ({ kind }: { kind: 'palash' | 'mango' }) => (
  <Sway style={s.branch} degrees={1.8} duration={5200} origin="100% 0%">
    <Svg width={150} height={92} viewBox="0 0 150 92">
      <Path d="M150 6Q104 8 66 26Q40 36 18 34M96 14Q88 34 68 52M122 9Q120 30 112 44" stroke={ink.caudexShade} strokeWidth={4} strokeLinecap="round" fill="none" />
      {kind === 'palash'
        ? [[18, 32], [38, 32], [58, 27], [66, 52], [80, 38], [92, 16], [112, 44], [120, 22], [138, 10]].map(([x, y], i) => (
            <G key={i} transform={`translate(${x} ${y}) rotate(${i * 47})`}>
              <Path d="M0 2Q-9 -1 -9 -10Q-2 -9 0 0Q2 -12 10 -11Q9 -1 0 2Z" fill={i % 2 ? '#F2682C' : '#FF8A3D'} />
              <Path d="M0 2Q-4 7 -1 11Q4 8 0 2Z" fill="#D9481C" />
            </G>
          ))
        : (
          <>
            {[[20, 34, -120], [38, 34, -165], [50, 31, -30], [66, 50, -140], [74, 44, 160], [88, 28, -60], [110, 42, 170], [118, 30, 120], [136, 8, 150], [104, 12, -160]].map(([x, y, a], i) => (
              <G key={i} transform={`translate(${x} ${y}) rotate(${a})`}>
                <Path d="M0 0Q7 -12 0 -30Q-7 -12 0 0Z" fill={i % 2 ? ink.leaf : ink.leafDeep} />
              </G>
            ))}
            {[[46, 48], [84, 66], [114, 62]].map(([x, y], i) => (
              <G key={i} transform={`translate(${x} ${y})`}>
                <Path d="M0 -8V-20" stroke={ink.leafDeep} strokeWidth={1.6} />
                <Path d="M-1 -9Q10 -10 10 2Q9 13 0 13Q-10 11 -8 0Q-7 -8 -1 -9Z" fill={ink.marigold} />
                <Path d="M4 -8Q10 -5 10 2Q9 13 0 13Q8 4 4 -8Z" fill={ink.coral} opacity={0.6} />
              </G>
            ))}
          </>
        )}
    </Svg>
  </Sway>
);

const Petal = ({ colour, size = 12 }: { colour: string; size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 12 12">
    <Path d="M1 11Q0 2 11 1Q11 11 1 11Z" fill={colour} />
  </Svg>
);

/** Shiuli: white petals on an orange stalk, dropped before dawn. */
const Shiuli = () => (
  <Svg width={15} height={15} viewBox="-8 -8 16 16">
    {[0, 72, 144, 216, 288].map((a) => (
      <Ellipse key={a} cx={0} cy={-4.4} rx={2.3} ry={3.4} fill={ink.white} transform={`rotate(${a})`} />
    ))}
    <Circle r={2.1} fill="#F47B20" />
  </Svg>
);

const Mist = ({ bottom, delay }: { bottom: number; delay: number }) => {
  const drift = useLoop(16000, { swing: true, delay });
  return (
    <Animated.View
      style={{
        position: 'absolute', bottom, left: -60, right: -60, height: 26,
        transform: [{ translateX: drift.interpolate({ inputRange: [0, 1], outputRange: [-34, 34] }) }],
      }}
    >
      <Svg width="100%" height="100%" viewBox="0 0 500 26" preserveAspectRatio="none">
        <Path d="M0 16Q60 2 130 12Q210 24 280 10Q360 -2 430 12Q470 18 500 12V26H0Z" fill={ink.white} opacity={0.5} />
      </Svg>
    </Animated.View>
  );
};

const Season = ({ ritu, width, height }: { ritu: Ritu; width: number; height: number }) => {
  const bottom = LEDGE - 4;
  switch (ritu) {
    case 'vasant':
      return (
        <>
          <Branch kind="palash" />
          <FallingRun height={height} draw={(i) => <Petal colour={i % 2 ? '#F2682C' : '#FFB08A'} />} />
          <Butterfly top={height * 0.42} left="24%" colour={ink.marigold} delay={0} />
          <Butterfly top={height * 0.5} left="66%" colour={ink.magenta} delay={900} />
        </>
      );
    case 'grishma':
      return (
        <>
          <Branch kind="mango" />
          <Butterfly top={height * 0.48} left="30%" colour={ink.coral} delay={300} />
        </>
      );
    case 'varsha':
      return (
        <>
          <RainSheet height={height} duration={900} opacity={0.35} offset={20} />
          <RainSheet height={height} duration={640} opacity={0.7} offset={0} />
        </>
      );
    case 'sharad':
      return (
        <>
          <KashGrass style={{ position: 'absolute', left: -8, bottom }} delay={0} />
          <KashGrass style={{ position: 'absolute', right: -6, bottom }} delay={500} flip />
          <FallingRun height={height} draw={() => <Shiuli />} />
        </>
      );
    case 'hemant':
      return (
        <>
          <Mist bottom={bottom + 14} delay={0} />
          <Birds width={width} top={height * 0.36} />
          <FallingRun
            height={height}
            draw={(i) => <Petal size={13} colour={[ink.marigold, ink.coral, '#B98A3E'][i % 3]} />}
          />
        </>
      );
    case 'shishir':
      return (
        <>
          <Mist bottom={bottom + 12} delay={0} />
          <Kite top={height * 0.16} left="54%" size={34} colours={[ink.magenta, ink.marigold]} delay={0} />
          <Kite top={height * 0.34} left="38%" size={22} colours={[ink.water, ink.coral]} delay={900} />
          <Birds width={width} top={height * 0.4} />
        </>
      );
  }
};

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
  const [width, setWidth] = useState(390);
  const tone = SCENE[ritu];
  return (
    <View
      style={[{ minHeight: height, overflow: 'hidden', backgroundColor: tone.skyBottom }, style]}
      onLayout={(e) => setWidth(Math.round(e.nativeEvent.layout.width))}
    >
      <View
        style={[StyleSheet.absoluteFill, { pointerEvents: 'none' }]}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        {/* A short scene lowers the skyline, to keep sky behind the title. */}
        <Backdrop tone={tone} id={ritu} drop={Math.max(0, 200 - height) * 0.5} />
        <Sun colour={tone.sun} size={ritu === 'grishma' ? 118 : 92} style={s.sun} />
        <Cloud tone={tone} width={86} top={18} left="44%" duration={26000} />
        <Cloud tone={tone} width={58} top={86} left="22%" duration={32000} delay={400} />
        {ritu === 'varsha' && <Cloud tone={tone} width={120} top={-8} left="66%" duration={30000} />}
        <Season key={ritu} ritu={ritu} width={width} height={height} />
        <Parapet />
      </View>
      {children}
    </View>
  );
};

const s = StyleSheet.create({
  parapet: { position: 'absolute', left: 0, right: 0, bottom: 0, height: LEDGE },
  sun: { position: 'absolute', top: 6, right: 14 },
  branch: { position: 'absolute', top: 0, right: 0 },
});
