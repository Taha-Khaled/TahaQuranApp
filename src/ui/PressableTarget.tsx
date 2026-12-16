import React from 'react';
import {
  Pressable,
  type AccessibilityRole,
  type AccessibilityState,
  type GestureResponderEvent,
  type Insets,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

/** Minimum hit area in dp (project spec: «مساحتها 44 على الأقل (48dp في أندرويد)»). */
export const MIN_HIT = 48;

type Props = {
  /** Drawn width in dp, as in the design (e.g. 44). */
  width: number;
  /** Drawn height in dp, as in the design (e.g. 44). */
  height: number;
  /** Arabic label read by screen readers. Required (FR-011). */
  accessibilityLabel: string;
  accessibilityRole?: AccessibilityRole;
  accessibilityState?: AccessibilityState;
  onPress?: (e: GestureResponderEvent) => void;
  style?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
};

/** Touch area for a full-width-or-wider 44dp-high button: 48dp high. */
export const HIT_44: Insets = { top: 2, bottom: 2 };

/** Extra touch area on each side so the hit area is at least MIN_HIT×MIN_HIT. */
export function hitSlopFor(width: number, height: number): Insets {
  const h = Math.max(0, Math.ceil((MIN_HIT - width) / 2));
  const v = Math.max(0, Math.ceil((MIN_HIT - height) / 2));
  return { left: h, right: h, top: v, bottom: v };
}

/**
 * A tappable element drawn at its design size with a hit area of at least 48×48dp that does not
 * change the layout (research R13).
 */
export function PressableTarget({
  width,
  height,
  accessibilityLabel,
  accessibilityRole = 'button',
  accessibilityState,
  onPress,
  style,
  children,
}: Props) {
  return (
    <Pressable
      accessible
      accessibilityLabel={accessibilityLabel}
      accessibilityRole={accessibilityRole}
      accessibilityState={accessibilityState}
      hitSlop={hitSlopFor(width, height)}
      onPress={onPress}
      style={[{ width, height }, style]}
    >
      {children}
    </Pressable>
  );
}
