import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform } from 'react-native';

/**
 * Loops for the compost scenes.
 *
 * Everything animated is a transform or an opacity on a plain View, never an SVG
 * attribute. That keeps it on the native driver, so the JS thread stays free on
 * a 4 GB Android phone.
 */
const NATIVE = Platform.OS !== 'web';

/** True when the phone is set to reduce motion. Scenes then hold a still frame. */
export function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    let live = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((v) => live && setReduced(v))
      .catch(() => {});
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduced);
    return () => {
      live = false;
      sub?.remove?.();
    };
  }, []);
  return reduced;
}

/** A value running 0 → 1 forever. When not running it rests at `rest`. */
export function useLoop(ms: number, running: boolean, { delay = 0, rest = 0 } = {}) {
  const v = useRef(new Animated.Value(rest)).current;
  useEffect(() => {
    if (!running) {
      v.setValue(rest);
      return;
    }
    v.setValue(0);
    const loop = Animated.loop(
      Animated.timing(v, { toValue: 1, duration: ms, easing: Easing.linear, useNativeDriver: NATIVE, isInteraction: false })
    );
    const timer = setTimeout(() => loop.start(), delay);
    return () => {
      clearTimeout(timer);
      loop.stop();
    };
  }, [v, ms, running, delay, rest]);
  return v;
}

/** Plays 0 → 1 once each time `key` changes. */
export function useEnter(key: string | number, running: boolean, ms = 260) {
  const v = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (!running) {
      v.setValue(1);
      return;
    }
    v.setValue(0);
    const a = Animated.timing(v, { toValue: 1, duration: ms, easing: Easing.out(Easing.cubic), useNativeDriver: NATIVE });
    a.start();
    return () => a.stop();
  }, [key, running, ms, v]);
  return v;
}
