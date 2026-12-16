import { Coordinates, Qibla } from 'adhan';

/** research R4. The qibla from true north, in degrees clockwise, 0 ≤ angle < 360. */
export function qiblaAngle(coords: { latitude: number; longitude: number }): number {
  const angle = Qibla(new Coordinates(coords.latitude, coords.longitude));
  return Number.isFinite(angle) ? normalize(angle) : 0;
}

/** Eight 45° sectors centered on north, north-east, … (S05: 136° → «الجنوب الشرقي»). */
const DIRECTIONS = [
  'الشمال',
  'الشمال الشرقي',
  'الشرق',
  'الجنوب الشرقي',
  'الجنوب',
  'الجنوب الغربي',
  'الغرب',
  'الشمال الغربي',
];

export function qiblaWords(angle: number): string {
  const sector = Math.round(normalize(angle) / 45) % 8;
  return `من الشمال ناحية ${DIRECTIONS[sector]}`;
}

/** Signed shortest difference a − b, in −180 … 180. */
export function angleDiff(a: number, b: number): number {
  const d = (((a - b) % 360) + 540) % 360;
  return d - 180;
}

export function normalize(angle: number): number {
  return ((angle % 360) + 360) % 360;
}

/** «إنت في اتجاه القبلة» shows within this many degrees (FR-012). */
export const ALIGNED_DEGREES = 5;

export function isAligned(heading: number, qibla: number): boolean {
  return Math.abs(angleDiff(heading, qibla)) <= ALIGNED_DEGREES;
}
