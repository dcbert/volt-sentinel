import React from 'react';
import {Dimensions, StyleSheet, View} from 'react-native';
import Svg, {Defs, Line, Pattern, Rect} from 'react-native-svg';
import {palette} from '../../theme/colors';

export function GridBackground() {
  const {width, height} = Dimensions.get('window');

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Svg width={width} height={height}>
        <Defs>
          <Pattern
            id="grid"
            width={32}
            height={32}
            patternUnits="userSpaceOnUse">
            <Line
              x1={0}
              y1={32}
              x2={32}
              y2={32}
              stroke={palette.gridLine}
              strokeWidth={1}
            />
            <Line
              x1={32}
              y1={0}
              x2={32}
              y2={32}
              stroke={palette.gridLine}
              strokeWidth={1}
            />
          </Pattern>
        </Defs>
        <Rect width={width} height={height} fill={palette.background} />
        <Rect width={width} height={height} fill="url(#grid)" />
      </Svg>
    </View>
  );
}