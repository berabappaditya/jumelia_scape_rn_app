import React from 'react';
import { Image, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { Butterfly } from './Butterfly';
import { PottedPlant } from './plants';
import { ink, tintFor } from './palette';

const WALL = require('../../assets/scenery/wall.webp');

/**
 * One plant on its own ledge, with text beside it. The band is the plant's own
 * colour, so each plant page is recognisable before a word of it is read.
 */
export const PlantStage = ({
  plantId,
  children,
  style,
}: {
  plantId: string;
  /** Keep about 150pt clear on the right for the plant. */
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) => (
  <View style={[{ backgroundColor: tintFor(plantId), minHeight: 176, overflow: 'hidden' }, style]}>
    <View style={[StyleSheet.absoluteFill, { pointerEvents: 'none' }]}>
      <Svg style={s.light} width={230} height={230} viewBox="0 0 230 230">
        <Circle cx={115} cy={115} r={112} fill={ink.white} opacity={0.35} />
        <Circle cx={115} cy={115} r={82} fill={ink.white} opacity={0.45} />
      </Svg>
      <View style={s.ledge}><Image source={WALL} style={s.wall} fadeDuration={0} /></View>
      <View style={s.plant}><PottedPlant plantId={plantId} width={136} /></View>
      <View style={s.air}><Butterfly kind="amber" size={20} left={0} top={0} range={0.6} /></View>
    </View>
    {children}
  </View>
);

const s = StyleSheet.create({
  light: { position: 'absolute', right: -40, top: -30 },
  ledge: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 14, overflow: 'hidden' },
  wall: { width: 480, height: 34 },
  plant: { position: 'absolute', right: 8, bottom: 5 },
  air: { position: 'absolute', right: 128, bottom: 112 },
});
