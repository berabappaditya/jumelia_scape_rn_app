import React, { createContext, useContext, useEffect, useMemo, useRef, useSyncExternalStore } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Platform,
  Pressable,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { motion } from './theme';

/**
 * Motion helpers, on React Native's own Animated API.
 *
 * Two rules every animation in the app follows:
 *
 *  - It moves only `transform` and `opacity`, so it runs on the native thread and
 *    a scrolling list never waits for a swaying leaf.
 *  - It stops when the phone's "reduce motion" setting is on. Nothing here ever
 *    carries information, so a still picture loses nothing.
 */

/** The web build has no native driver and warns on every animation if asked. */
export const nativeDriver = Platform.OS !== 'web';

/* --------------------------------------------------------- reduce motion ---- */

/** `undefined` until the platform answers, so nothing starts and then stops. */
let reduceMotion: boolean | undefined;
let listening = false;
const subscribers = new Set<() => void>();

const setReduceMotion = (value: boolean) => {
  reduceMotion = value;
  subscribers.forEach((notify) => notify());
};

const subscribe = (notify: () => void) => {
  subscribers.add(notify);
  if (!listening) {
    listening = true;
    AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion, () => setReduceMotion(false));
    AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
  }
  return () => {
    subscribers.delete(notify);
  };
};

export const useReduceMotion = () => useSyncExternalStore(subscribe, () => reduceMotion, () => true);

/* ----------------------------------------------------------------- loops ---- */

/** Set to true around a drawing to hold every loop inside it at rest. */
export const Still = createContext(false);

/**
 * A value that runs 0 → 1 forever.
 *
 * `swing` returns to 0 the way it came, for anything that rocks. Without it the
 * value jumps back to 0, for anything that falls, drifts or turns full circle.
 * At rest the value is 0, so 0 must always be a presentable pose.
 */
export function useLoop(
  duration: number,
  { delay = 0, swing = false, active = true }: { delay?: number; swing?: boolean; active?: boolean } = {}
): Animated.Value {
  const value = useRef(new Animated.Value(0)).current;
  const reduced = useReduceMotion();
  const still = useContext(Still);

  useEffect(() => {
    if (reduced !== false || still || !active) {
      value.setValue(0);
      return;
    }
    const leg = (toValue: number) =>
      Animated.timing(value, {
        toValue,
        duration: swing ? duration / 2 : duration,
        easing: swing ? Easing.inOut(Easing.sin) : Easing.linear,
        useNativeDriver: nativeDriver,
        isInteraction: false,
      });
    const loop = Animated.loop(swing ? Animated.sequence([leg(1), leg(0)]) : leg(1));
    const timer = setTimeout(() => loop.start(), delay);
    return () => {
      clearTimeout(timer);
      loop.stop();
    };
  }, [active, delay, duration, reduced, still, swing, value]);

  return value;
}

/** Rocks its children about `origin`, like a stem in a light wind. */
export const Sway = ({
  children,
  degrees = 2.5,
  duration = 4200,
  delay = 0,
  origin = '50% 100%',
  style,
}: {
  children: React.ReactNode;
  degrees?: number;
  duration?: number;
  delay?: number;
  origin?: string;
  style?: StyleProp<ViewStyle>;
}) => {
  const value = useLoop(duration, { swing: true, delay });
  const rotate = value.interpolate({ inputRange: [0, 1], outputRange: [`${-degrees}deg`, `${degrees}deg`] });
  return (
    <Animated.View style={[style, { transformOrigin: origin, transform: [{ rotate }] }]}>{children}</Animated.View>
  );
};

/**
 * Follows a curve instead of a straight line: `path` gives the pose at any point
 * of the loop, and the native thread plays it back. `phase` starts part-way
 * round, so a flock or a fall of petals is already spread out on the first frame
 * and stays spread out when motion is off.
 *
 * Where the end of `path` does not meet its start, the jump is instant, so hide
 * it with opacity or keep it off the screen.
 */
export function along(value: Animated.Value, path: (t: number) => number, phase?: number): Animated.AnimatedInterpolation<number>;
export function along(value: Animated.Value, path: (t: number) => number, phase: number, unit: 'deg'): Animated.AnimatedInterpolation<string>;
export function along(value: Animated.Value, path: (t: number) => number, phase = 0, unit?: 'deg') {
  const start = ((phase % 1) + 1) % 1;
  const seam = 1 - start;
  const points: [number, number][] = [];
  for (let i = 0; i <= 32; i++) {
    const at = i / 32;
    if (Math.abs(at - seam) > 0.0005) points.push([at, path((at + start) % 1)]);
  }
  if (start > 0) points.push([seam - 0.0002, path(1)], [seam + 0.0002, path(0)]);
  else points.push([1, path(1)]);
  points.sort((a, b) => a[0] - b[0]);
  const inputRange = points.map(([at]) => at);
  const poses = points.map(([, pose]) => pose);
  return unit
    ? value.interpolate({ inputRange, outputRange: poses.map((v) => `${v.toFixed(3)}${unit}`) })
    : value.interpolate({ inputRange, outputRange: poses });
}

const TAU = Math.PI * 2;

/** Wind is never one even swing: a slow lean, with quicker shivers on top. */
const gust = (t: number) =>
  0.62 * Math.sin(TAU * t) + 0.28 * Math.sin(TAU * 2 * t + 1.1) + 0.16 * Math.sin(TAU * 5 * t + 2.4);

/**
 * Moves its children as a plant moves in wind. Neighbours given slightly later
 * phases bend one after another, so a gust can be seen crossing the terrace.
 */
export const Breeze = ({
  children,
  degrees = 2,
  phase = 0,
  duration = 9000,
  origin = '50% 100%',
  style,
}: {
  children: React.ReactNode;
  degrees?: number;
  phase?: number;
  duration?: number;
  origin?: string;
  style?: StyleProp<ViewStyle>;
}) => {
  const wind = useLoop(duration);
  const rotate = useMemo(() => along(wind, (t) => degrees * gust(t), phase, 'deg'), [degrees, phase, wind]);
  return (
    <Animated.View style={[style, { transformOrigin: origin, transform: [{ rotate }] }]}>{children}</Animated.View>
  );
};

/* -------------------------------------------------------------- entrance ---- */

/**
 * Fades and lifts its children into place once, on mount. `index` staggers a run
 * of siblings; the stagger is capped so a long list never makes anyone wait.
 */
export const Enter = ({
  children,
  index = 0,
  style,
}: {
  children: React.ReactNode;
  index?: number;
  style?: StyleProp<ViewStyle>;
}) => {
  const value = useRef(new Animated.Value(0)).current;
  const reduced = useReduceMotion();

  useEffect(() => {
    if (reduced === undefined) return;
    if (reduced) {
      value.setValue(1);
      return;
    }
    const entrance = Animated.timing(value, {
      toValue: 1,
      duration: motion.durSlow,
      delay: Math.min(index, 6) * 50,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: nativeDriver,
    });
    entrance.start();
    return () => entrance.stop();
  }, [index, reduced, value]);

  return (
    <Animated.View
      style={[
        style,
        {
          opacity: value,
          transform: [{ translateY: value.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
};

/* ----------------------------------------------------------------- press ---- */

/** A Pressable that dips under the finger and springs back. */
export const PressScale = ({
  children,
  style,
  scaleTo = motion.pressScale,
  onPressIn,
  onPressOut,
  ...rest
}: Omit<PressableProps, 'style' | 'children'> & {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  scaleTo?: number;
}) => {
  const scale = useRef(new Animated.Value(1)).current;
  const reduced = useReduceMotion();
  const to = (toValue: number) => {
    if (reduced) return;
    Animated.spring(scale, { toValue, speed: 40, bounciness: 9, useNativeDriver: nativeDriver }).start();
  };
  return (
    <Pressable
      {...rest}
      onPressIn={(e) => {
        to(scaleTo);
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        to(1);
        onPressOut?.(e);
      }}
    >
      <Animated.View style={[style, { transform: [{ scale }] }]}>{children}</Animated.View>
    </Pressable>
  );
};
