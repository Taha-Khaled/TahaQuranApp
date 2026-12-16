import React from 'react';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { iconPaths, type IconElement, type IconName } from './iconPaths';

type Props = {
  name: IconName;
  size?: number;
  color: string;
  /** Default 2; S21's large pin uses 1.6. */
  strokeWidth?: number;
};

/** Draws a design icon: 24×24 viewBox, stroke 2, round caps and joins (research R12). */
export function Icon({ name, size = 24, color, strokeWidth = 2 }: Props) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      accessible={false}
      importantForAccessibility="no-hide-descendants">
      {(iconPaths[name] as readonly IconElement[]).map((el, i) =>
        el.type === 'path' ? (
          el.fill ? (
            <Path key={i} d={el.d} fill={color} stroke="none" />
          ) : (
            <Path key={i} d={el.d} />
          )
        ) : el.type === 'circle' ? (
          <Circle key={i} cx={el.cx} cy={el.cy} r={el.r} />
        ) : (
          <Rect
            key={i}
            x={el.x}
            y={el.y}
            width={el.width}
            height={el.height}
            rx={el.rx}
            fill={el.fill ? color : undefined}
            stroke={el.fill ? 'none' : undefined}
          />
        ),
      )}
    </Svg>
  );
}
