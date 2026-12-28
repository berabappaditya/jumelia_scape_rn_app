import React, { useMemo, useState } from 'react';
import { View } from 'react-native';
import { colour } from '../theme';
import { Layer, useClock, useReducedMotion } from './motion';
import { SCENE_H, SCENE_W } from './parts';
import type { PlantKind } from './plants';
import { buildScene, type SceneSpec } from './scenes';

/**
 * One illustration, scaled to its container's width.
 *
 * `label` is what a screen reader says. The step's own text always repeats what
 * the picture shows, so inside a lesson the drawing is decorative and unlabelled.
 */
export function Scene({
  spec,
  plant,
  animated = true,
  radius = 0,
  label,
}: {
  spec: SceneSpec;
  plant: PlantKind;
  /** Off for thumbnails: eight tiles moving at once is noise, and battery. */
  animated?: boolean;
  radius?: number;
  label?: string;
}) {
  const [width, setWidth] = useState(0);
  const reduced = useReducedMotion();
  const { layers, ms = 5200, pose = 0.5 } = useMemo(() => buildScene(spec, plant), [spec, plant]);
  const clock = useClock(ms, pose, !animated || reduced);
  return (
    <View
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      accessible={!!label}
      accessibilityRole={label ? 'image' : undefined}
      accessibilityLabel={label}
      importantForAccessibility={label ? 'yes' : 'no-hide-descendants'}
      style={{ width: '100%', aspectRatio: SCENE_W / SCENE_H, borderRadius: radius, overflow: 'hidden', backgroundColor: colour.surface2 }}
    >
      {width > 0 && layers.map((l, i) => <Layer key={i} layer={l} clock={clock} width={width} />)}
    </View>
  );
}

export type { SceneSpec, PlantKind };
