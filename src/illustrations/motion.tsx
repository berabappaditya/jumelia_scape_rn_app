import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Image, Platform, StyleSheet, View } from 'react-native';
import Svg from 'react-native-svg';
import { SCENE_H, SCENE_W } from './parts';
import { SPRITES, type SpriteName } from './sprites';

/**
 * Movement for scenes.
 *
 * A scene has one clock, which runs from 0 to 1 and starts again. Every moving
 * layer follows a `Track` along that clock, so a scene can tell a story in order:
 * the blades close, then the branch falls, then the new bud opens. Layers are
 * plain views moved by the native driver; nothing is redrawn while it moves.
 *
 * Painted pieces are `Image` views and not SVG images on purpose. Android's SVG
 * image does not smooth a picture it scales, and these are always scaled.
 *
 * With reduced motion on, or in a thumbnail, the clock stands still at the
 * scene's `pose`: the moment that explains it best.
 */

/** Positions along the clock, and the value of each property there. Units are scene units and degrees. */
export type Track = {
  at: number[];
  x?: number[];
  y?: number[];
  r?: number[];
  /** Scale, both ways or sideways only. */
  s?: number[];
  sx?: number[];
  o?: number[];
  /** What it turns and scales about. */
  origin?: [number, number];
};

/** One painted piece, placed by its own origin. */
export type Piece = {
  sprite: SpriteName;
  x: number;
  y: number;
  s?: number;
  /** Extra sideways scale; -1 mirrors it. */
  sx?: number;
  sy?: number;
  r?: number;
  o?: number;
  /** Show only this window of the scene: x, y, width, height. */
  clip?: [number, number, number, number];
};

/** Pieces from back to front. `ink` is line work and labels, drawn over them. */
export type SceneLayer = { pieces?: Piece[]; ink?: React.ReactNode; track?: Track };

/* ---------------------------------------------------------------- tracks --- */

const STEPS = 16;
const steps = Array.from({ length: STEPS + 1 }, (_, i) => i / STEPS);
const wave = (cycles: number, phase: number, size: number) => steps.map((t) => size * Math.sin((t * cycles + phase) * Math.PI * 2));

/** Leaning in the wind. `cycles` must be whole, or the loop would jump. */
export const sway = (origin: [number, number], deg = 1, phase = 0, cycles = 1): Track => ({ at: steps, r: wave(cycles, phase, deg), origin });
/** There and back, smoothly. */
export const nudge = (dx: number, dy: number, cycles = 2): Track => {
  const k = steps.map((t) => (1 - Math.cos(t * cycles * Math.PI * 2)) / 2);
  return { at: steps, x: k.map((v) => v * dx), y: k.map((v) => v * dy) };
};
export const pulse = (origin: [number, number], size = 0.06, cycles = 2, phase = 0): Track => ({
  at: steps,
  s: wave(cycles, phase, size).map((v) => 1 + v),
  origin,
});
/** `n` falls, one after another, between `from` and `to` on the clock. */
export const fall = (dy: number, { from = 0, to = 1, n = 3, dx = 0 }: { from?: number; to?: number; n?: number; dx?: number } = {}): Track => {
  const at: number[] = [0];
  const y: number[] = [0];
  const o: number[] = [0];
  const d = (to - from) / n;
  for (let i = 0; i < n; i++) {
    const t0 = from + i * d;
    // Speeds up as it drops, and is gone before the next one starts.
    for (const [f, k, a] of [[0.01, 0, 0], [0.12, 0.02, 1], [0.45, 0.2, 1], [0.7, 0.5, 1], [0.9, 0.86, 1], [0.99, 1, 0]]) {
      at.push(t0 + f * d);
      y.push(k * dy);
      o.push(a);
    }
  }
  at.push(1);
  y.push(dy);
  o.push(0);
  return { at, y, o, ...(dx ? { x: y.map((v) => (v / dy) * dx) } : {}) };
};
/** Fades and settles in at `t`, and stays until the loop closes. */
export const enter = (t: number, { dy = 0, dx = 0, d = 0.08, out = 0.97 }: { dy?: number; dx?: number; d?: number; out?: number } = {}): Track => ({
  at: [0, t, t + d, out, 1],
  o: [0, 0, 1, 1, 0],
  x: [dx, dx, 0, 0, 0],
  y: [dy, dy, 0, 0, 0],
});
/** The reverse: there from the start, gone after `t`. */
export const leave = (t: number, d = 0.08): Track => ({ at: [0, 0.03, t, t + d, 0.999, 1], o: [0, 1, 1, 0, 0, 0] });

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

export function useClock(ms: number, pose: number, still: boolean) {
  const clock = useRef(new Animated.Value(pose)).current;
  useEffect(() => {
    if (still) {
      clock.setValue(pose);
      return;
    }
    clock.setValue(0);
    const loop = Animated.loop(
      Animated.timing(clock, { toValue: 1, duration: ms, easing: Easing.linear, useNativeDriver: Platform.OS !== 'web' })
    );
    loop.start();
    return () => loop.stop();
  }, [clock, ms, pose, still]);
  return clock;
}

/* ---------------------------------------------------------------- pieces --- */

export function Sprite({ sprite, x, y, s = 1, sx = 1, sy = 1, r = 0, o, clip, k }: Piece & { k: number }) {
  const { src, box } = SPRITES[sprite];
  const [w, h] = [Math.abs(s * sx), s * sy];
  const [ox, oy] = [-box[0] * w * k, -box[1] * h * k];
  const [cx, cy] = clip ?? [0, 0];
  const img = (
    <Image
      source={src}
      resizeMode="stretch"
      fadeDuration={0}
      style={{
        position: 'absolute',
        left: (x - cx) * k - ox,
        top: (y - cy) * k - oy,
        width: box[2] * w * k,
        height: box[3] * h * k,
        opacity: o,
        transformOrigin: [ox, oy, 0],
        transform: [{ rotate: `${r}deg` }, { scaleX: sx < 0 ? -1 : 1 }],
      }}
    />
  );
  if (!clip) return img;
  return <View style={{ position: 'absolute', overflow: 'hidden', left: cx * k, top: cy * k, width: clip[2] * k, height: clip[3] * k }}>{img}</View>;
}

export function Layer({ layer, clock, width }: { layer: SceneLayer; clock: Animated.Value; width: number }) {
  const { track, pieces, ink } = layer;
  const k = width / SCENE_W;
  const style = useMemo(() => {
    if (!track) return undefined;
    const follow = (values: number[], unit = 1) => clock.interpolate({ inputRange: track.at, outputRange: values.map((v) => v * unit) });
    const [ox, oy] = track.origin ?? [SCENE_W / 2, SCENE_H / 2];
    return {
      transformOrigin: [ox * k, oy * k, 0],
      ...(track.o ? { opacity: follow(track.o) } : {}),
      transform: [
        ...(track.x ? [{ translateX: follow(track.x, k) }] : []),
        ...(track.y ? [{ translateY: follow(track.y, k) }] : []),
        ...(track.r ? [{ rotate: clock.interpolate({ inputRange: track.at, outputRange: track.r.map((v) => `${v}deg`) }) }] : []),
        ...(track.s ? [{ scale: follow(track.s) }] : []),
        ...(track.sx ? [{ scaleX: follow(track.sx) }] : []),
      ],
    };
  }, [track, clock, k]);

  return (
    <Animated.View style={[StyleSheet.absoluteFill, { pointerEvents: 'none' }, style as object]}>
      {pieces?.map((p, i) => <Sprite key={i} {...p} k={k} />)}
      {!!ink && (
        <Svg width="100%" height="100%" viewBox={`0 0 ${SCENE_W} ${SCENE_H}`} style={StyleSheet.absoluteFill}>
          {ink}
        </Svg>
      )}
    </Animated.View>
  );
}
