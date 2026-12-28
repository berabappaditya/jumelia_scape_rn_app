import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Ellipse, Path } from 'react-native-svg';
import { Sway } from '../motion';
import { ink } from './palette';

/** The terrace cat, asleep on the wall. Only the tail is awake. */
export const Cat = ({ width = 58 }: { width?: number }) => (
  <View
    style={{ width, height: width * 0.66 }}
    accessibilityElementsHidden
    importantForAccessibility="no-hide-descendants"
  >
    <Sway style={StyleSheet.absoluteFill} origin="86% 72%" degrees={9} duration={2600}>
      <Svg width="100%" height="100%" viewBox="0 0 60 40">
        <Path d="M50 32Q60 30 57 20Q55 14 58 10" stroke={ink.marigoldDeep} strokeWidth={4.4} strokeLinecap="round" fill="none" />
      </Svg>
    </Sway>
    <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" viewBox="0 0 60 40">
      <Path d="M14 40Q8 22 26 18Q50 12 54 32Q54 40 48 40Z" fill={ink.marigold} />
      <Path d="M32 17Q34 23 31 27M39 17Q42 23 39 27M46 20Q48 25 46 28" stroke={ink.marigoldDeep} strokeWidth={2.4} strokeLinecap="round" fill="none" />
      <Path d="M5 17L8 24L15 21ZM26 17L23 24L16 21Z" fill={ink.marigoldDeep} />
      <Ellipse cx={15.5} cy={29} rx={11.5} ry={9.5} fill={ink.marigold} />
      <Path d="M9 29q2 2 4 0M18 29q2 2 4 0" stroke={ink.disc} strokeWidth={1.4} strokeLinecap="round" fill="none" />
      <Path d="M14.2 32L16.8 32L15.5 33.7Z" fill={ink.roseDeep} />
      <Path d="M8 40Q8 36 14 36.5Q20 36 20 40Z" fill={ink.chalk} />
    </Svg>
  </View>
);
