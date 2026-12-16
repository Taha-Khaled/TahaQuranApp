import React from 'react';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';
import type { PrayerKey } from '../prayer/times';
import { ADHAN_ART, type ArtNode } from './adhanArtData';

const ELEMENTS = { circle: Circle, g: G, path: Path, rect: Rect } as const;

function renderNode(node: ArtNode, key: number): React.ReactNode {
  const { tag, children, ...attrs } = node;
  const Element = ELEMENTS[tag as keyof typeof ELEMENTS];
  if (!Element) {
    return null;
  }
  return (
    <Element key={key} {...(attrs as object)}>
      {children?.map(renderNode)}
    </Element>
  );
}

/** The S15 sky, sun or moon, stars and mosque of each prayer (research R5), fixed colors. */
export function AdhanArt({
  prayer,
  label,
}: {
  prayer: PrayerKey;
  label: string;
}) {
  const art = ADHAN_ART[prayer];
  return (
    <Svg
      width={300}
      height={206}
      viewBox={art.viewBox}
      accessible
      accessibilityRole="image"
      accessibilityLabel={label}
    >
      {art.children.map(renderNode)}
    </Svg>
  );
}
