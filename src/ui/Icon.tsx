import React from 'react';
import Svg, { Circle, Path } from 'react-native-svg';
import { iconPaths, type IconName } from './iconPaths';

type Props = {
  name: IconName;
  size?: number;
  color: string;
};

/** Draws a design icon: 24×24 viewBox, stroke 2, round caps and joins (research R12). */
export function Icon({ name, size = 24, color }: Props) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      accessible={false}
      importantForAccessibility="no-hide-descendants">
      {iconPaths[name].map((el, i) =>
        el.type === 'path' ? (
          <Path key={i} d={el.d} />
        ) : (
          <Circle key={i} cx={el.cx} cy={el.cy} r={el.r} />
        ),
      )}
    </Svg>
  );
}
