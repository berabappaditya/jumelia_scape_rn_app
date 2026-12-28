import React from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { PottedPlant } from './plants';
import { ink, tintFor } from './palette';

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
  <View style={[{ backgroundColor: tintFor(plantId), minHeight: 158, overflow: 'hidden' }, style]}>
    <View style={[StyleSheet.absoluteFill, { pointerEvents: 'none' }]}>
      <Svg style={s.light} width={230} height={230} viewBox="0 0 230 230">
        <Circle cx={115} cy={115} r={112} fill={ink.white} opacity={0.35} />
        <Circle cx={115} cy={115} r={82} fill={ink.white} opacity={0.45} />
      </Svg>
      <View style={s.ledge}>
        <Svg width="100%" height="100%" viewBox="0 0 100 14" preserveAspectRatio="none">
          <Path d="M0 0H100V14H0Z" fill={ink.terracottaLight} />
          <Path d="M0 0H100V5H0Z" fill="#F7DDC0" />
        </Svg>
      </View>
      <View style={s.plant}><PottedPlant plantId={plantId} width={114} /></View>
    </View>
    {children}
  </View>
);

const s = StyleSheet.create({
  light: { position: 'absolute', right: -40, top: -30 },
  ledge: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 12 },
  plant: { position: 'absolute', right: 20, bottom: 8 },
});
