import React, { useMemo } from 'react';
import { Animated, Image, StyleSheet, View } from 'react-native';
import { along, useLoop } from '../motion';

const WING = {
  amber: require('../../assets/scenery/wing-amber.webp'),
  blue: require('../../assets/scenery/wing-blue.webp'),
};
const BODY = require('../../assets/scenery/butterfly-body.webp');

const TAU = Math.PI * 2;

/** Flutters in bursts, gliding with open wings between them. */
export const Butterfly = ({
  kind, size, left, top, phase = 0, range = 1,
}: {
  kind: keyof typeof WING;
  size: number;
  left: number;
  top: number;
  phase?: number;
  /** How far it wanders. 1 is about 40 points each way. */
  range?: number;
}) => {
  const beat = useLoop(1700);
  const roam = useLoop(17000);
  const open = useMemo(
    () => along(beat, (t) => (t < 0.72 ? 0.62 + 0.38 * Math.cos(TAU * 5 * (t / 0.72)) : 1 - 0.12 * Math.sin((Math.PI * (t - 0.72)) / 0.28)), phase),
    [beat, phase]
  );
  const flight = useMemo(() => [
    { translateX: along(roam, (t) => range * (38 * Math.sin(TAU * t) + 12 * Math.sin(TAU * 3 * t)), phase) },
    { translateY: along(roam, (t) => range * (14 * Math.sin(TAU * 2 * t + 0.8) + 6 * Math.sin(TAU * 5 * t)), phase) },
    { rotate: along(roam, (t) => 24 * Math.cos(TAU * t) + 10, phase, 'deg') },
  ], [phase, range, roam]);
  const box = { width: size, height: (size * 40) / 44 };
  return (
    <Animated.View style={[{ position: 'absolute', left, top }, box, { transform: flight }]}>
      <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ scaleX: open }] }]}>
        <Image source={WING[kind]} style={s.layer} fadeDuration={0} />
        <View style={[s.layer, s.mirror]}><Image source={WING[kind]} style={s.layer} fadeDuration={0} /></View>
      </Animated.View>
      <Image source={BODY} style={s.layer} fadeDuration={0} />
    </Animated.View>
  );
};

const s = StyleSheet.create({
  layer: { position: 'absolute', width: '100%', height: '100%' },
  mirror: { transform: [{ scaleX: -1 }] },
});
