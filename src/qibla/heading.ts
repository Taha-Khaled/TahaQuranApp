import { angleDiff, normalize } from './qibla';

/**
 * Exponential smoothing on the circle (research R5): moves a fraction `alpha` of the shortest way
 * from the previous heading to the new reading, so 359° → 1° moves 2°, not 358°.
 */
export function smoothHeading(previous: number | null, reading: number, alpha = 0.2): number {
  if (previous === null) {
    return normalize(reading);
  }
  return normalize(previous + alpha * angleDiff(reading, previous));
}
