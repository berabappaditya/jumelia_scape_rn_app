import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, StyleSheet } from 'react-native';
import Svg from 'react-native-svg';
import { SCENE_H, SCENE_W } from './parts';

/**
 * Movement for scenes.
 *
 * Moving parts live in their own transparent layer stacked over the still
 * drawing, and the layer is what moves. Animating a plain view runs on the
 * native driver; animating SVG attributes would re-render the drawing on the JS
 * thread every frame, which a budget Android phone will not keep up with.
 *
 * Every motion here shows the action being taught: which way the can tips, where
 * the finger goes. With reduced motion on, layers hold a readable pose.
 */
export type Motion =
  /** There and back, like a finger testing soil. */
  | { kind: 'push'; dx?: number; dy?: number; ms?: number; delay?: number }
  /** Falls and fades, then again: drops, granules. */
  | { kind: 'fall'; dy: number; dx?: number; ms?: number; delay?: number }
  | { kind: 'pulse'; ms?: number; origin?: [number, number] }
  | { kind: 'sway'; deg?: number; origin: [number, number]; ms?: number };

export function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    let live = true;
    AccessibilityInfo.isReduceMotionEnabled().then((v) => live && setReduced(v)).catch(() => {});
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduced);
    return () => {
      live = false;
      sub.remove();
    };
  }, []);
  return reduced;
}

export function Layer({ motion, width, still, children }: { motion?: Motion; width: number; still?: boolean; children: React.ReactNode }) {
  const v = useRef(new Animated.Value(0)).current;
  const kind = motion?.kind;
  const ms = motion?.ms ?? (kind === 'fall' ? 1100 : 1300);
  const delay = motion && 'delay' in motion ? motion.delay ?? 0 : 0;

  useEffect(() => {
    if (!kind || still) {
      v.setValue(kind === 'fall' ? 0.5 : 0);
      return;
    }
    const native = Platform.OS !== 'web';
    const go = (toValue: number, easing: (n: number) => number) =>
      Animated.timing(v, { toValue, duration: ms, easing, useNativeDriver: native });
    v.setValue(0);
    const cycle =
      kind === 'fall'
        ? go(1, Easing.in(Easing.quad))
        : Animated.sequence([go(1, Easing.inOut(Easing.quad)), go(0, Easing.inOut(Easing.quad))]);
    let loop: Animated.CompositeAnimation | undefined;
    const timer = setTimeout(() => {
      loop = Animated.loop(cycle);
      loop.start();
    }, delay);
    return () => {
      clearTimeout(timer);
      loop?.stop();
    };
  }, [kind, ms, delay, still, v]);

  const k = width / SCENE_W;
  const range = (a: number, b: number) => v.interpolate({ inputRange: [0, 1], outputRange: [a, b] });
  const pivot = (o?: [number, number]) => ({ transformOrigin: [(o?.[0] ?? SCENE_W / 2) * k, (o?.[1] ?? SCENE_H / 2) * k, 0] });

  const style = !motion
    ? undefined
    : motion.kind === 'push'
      ? { transform: [{ translateX: range(0, (motion.dx ?? 0) * k) }, { translateY: range(0, (motion.dy ?? 0) * k) }] }
      : motion.kind === 'fall'
        ? {
            opacity: v.interpolate({ inputRange: [0, 0.15, 0.8, 1], outputRange: [0, 1, 1, 0] }),
            transform: [{ translateX: range(0, (motion.dx ?? 0) * k) }, { translateY: range(0, motion.dy * k) }],
          }
        : motion.kind === 'pulse'
          ? { transform: [{ scale: range(1, 1.07) }], ...pivot(motion.origin) }
          : {
              transform: [
                { rotate: v.interpolate({ inputRange: [0, 1], outputRange: [`${-(motion.deg ?? 2)}deg`, `${motion.deg ?? 2}deg`] }) },
              ],
              ...pivot(motion.origin),
            };

  return (
    <Animated.View style={[StyleSheet.absoluteFill, { pointerEvents: 'none' }, style as object]}>
      <Svg width="100%" height="100%" viewBox={`0 0 ${SCENE_W} ${SCENE_H}`}>
        {children}
      </Svg>
    </Animated.View>
  );
}
