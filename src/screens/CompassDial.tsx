import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import Svg, { Circle, G, Line, Path, Rect, Text as SvgText } from 'react-native-svg';
import { toArabicDigits } from '../lib/digits';
import { angleDiff } from '../qibla/qibla';
import { useTheme } from '../theme/ThemeProvider';

type Props = {
  /** Qibla from true north, degrees. */
  qibla: number;
  /** Phone heading from true north, or null (no compass yet / none): north stays up. */
  heading: number | null;
  size: number;
};

const TICKS = Array.from({ length: 24 }, (_, i) => i * 15);

/**
 * The S05 dial: the card turns by −heading so «ش» points to true north, and the gold needle with
 * the Kaaba mark sits at the qibla angle on it, so it points at the qibla. Rotation follows the
 * shortest arc (359° → 1° turns 2°) and runs on the native driver (SC-006).
 */
export function CompassDial({ qibla, heading, size }: Props) {
  const { colors } = useTheme();
  const rotation = useRef(new Animated.Value(0)).current;
  const current = useRef(0);

  useEffect(() => {
    const target = heading === null ? 0 : -heading;
    const next = current.current + angleDiff(target, current.current);
    current.current = next;
    Animated.timing(rotation, {
      toValue: next,
      duration: 120,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start();
  }, [heading, rotation]);

  const rotate = rotation.interpolate({
    inputRange: [-360, 360],
    outputRange: ['-360deg', '360deg'],
    extrapolate: 'extend',
  });

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={`بوصلة القبلة، الاتجاه ${toArabicDigits(Math.round(qibla))} درجة`}
      style={[styles.box, { width: size, height: size }]}>
      <Animated.View style={{ transform: [{ rotate }] }} testID="compass-dial">
        <Svg width={size} height={size} viewBox="0 0 300 300">
          <Circle cx={150} cy={150} r={140} fill={colors.card} stroke={colors.border} strokeWidth={2} />
          <Circle cx={150} cy={150} r={104} fill={colors.tint} />
          {TICKS.map(deg =>
            deg % 90 === 0 ? (
              <Line
                key={deg}
                x1={150}
                y1={14}
                x2={150}
                y2={30}
                stroke={colors.gold}
                strokeWidth={2}
                transform={`rotate(${deg} 150 150)`}
              />
            ) : (
              <Line
                key={deg}
                x1={150}
                y1={14}
                x2={150}
                y2={24}
                stroke={colors.border}
                strokeWidth={1.5}
                transform={`rotate(${deg} 150 150)`}
              />
            ),
          )}
          <SvgText x={150} y={52} textAnchor="middle" fontSize={16} fontWeight="700" fill={colors.ink}>
            ش
          </SvgText>
          <SvgText x={150} y={262} textAnchor="middle" fontSize={14} fill={colors.muted}>
            ج
          </SvgText>
          <SvgText x={252} y={155} textAnchor="middle" fontSize={14} fill={colors.muted}>
            ق
          </SvgText>
          <SvgText x={48} y={155} textAnchor="middle" fontSize={14} fill={colors.muted}>
            غ
          </SvgText>
          <G transform={`rotate(${qibla} 150 150)`}>
            <Path
              d="M150 58 L162 150 L150 140 L138 150 Z"
              fill={colors.gold}
              stroke={colors.primary}
              strokeWidth={1.5}
            />
            <Path d="M150 242 L160 150 L150 158 L140 150 Z" fill={colors.border} />
            <Rect x={138} y={30} width={24} height={24} rx={3} fill={colors.inkbg} />
            <Rect x={138} y={36} width={24} height={3} fill={colors.gold} />
          </G>
          <Circle cx={150} cy={150} r={7} fill={colors.primary} />
        </Svg>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { alignSelf: 'center' },
});
