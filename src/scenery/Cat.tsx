import React from 'react';
import { Animated, Image, StyleSheet, View } from 'react-native';
import { Breeze, useLoop } from '../motion';

const BODY = require('../../assets/scenery/cat.webp');
const TAIL = require('../../assets/scenery/cat-tail.webp');

/** The terrace cat, asleep on the wall: slow breaths, and a tail still awake. */
export const Cat = ({ width = 70 }: { width?: number }) => {
  const breath = useLoop(3800, { swing: true });
  const scaleY = breath.interpolate({ inputRange: [0, 1], outputRange: [1, 1.035] });
  return (
    <View
      style={{ width, height: width / 2 }}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Breeze style={StyleSheet.absoluteFill} origin="75% 84%" degrees={9} duration={6400}>
        <Image source={TAIL} style={s.layer} fadeDuration={0} />
      </Breeze>
      <Animated.View style={[StyleSheet.absoluteFill, { transformOrigin: '50% 100%', transform: [{ scaleY }] }]}>
        <Image source={BODY} style={s.layer} fadeDuration={0} />
      </Animated.View>
    </View>
  );
};

const s = StyleSheet.create({ layer: { position: 'absolute', width: '100%', height: '100%' } });
