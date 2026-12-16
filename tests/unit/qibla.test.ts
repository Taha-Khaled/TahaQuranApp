import { smoothHeading } from '../../src/qibla/heading';
import { angleDiff, isAligned, qiblaAngle, qiblaWords } from '../../src/qibla/qibla';

describe('qiblaAngle (SC-002: within 1° of the published value)', () => {
  it.each([
    ['Cairo', 30.0626, 31.2497, 136],
    ['Alexandria', 31.2018, 29.9158, 135],
    ['London', 51.5085, -0.1257, 119],
  ])('%s → %i°', (_city, latitude, longitude, expected) => {
    expect(Math.abs(qiblaAngle({ latitude, longitude }) - expected)).toBeLessThanOrEqual(1);
  });

  it('gives a number in Makkah itself', () => {
    const angle = qiblaAngle({ latitude: 21.4225, longitude: 39.8262 });
    expect(Number.isFinite(angle)).toBe(true);
    expect(angle).toBeGreaterThanOrEqual(0);
    expect(angle).toBeLessThan(360);
  });
});

describe('qiblaWords (eight directions)', () => {
  it.each([
    [136, 'من الشمال ناحية الجنوب الشرقي'],
    [0, 'من الشمال ناحية الشمال'],
    [22.4, 'من الشمال ناحية الشمال'],
    [22.6, 'من الشمال ناحية الشمال الشرقي'],
    [90, 'من الشمال ناحية الشرق'],
    [180, 'من الشمال ناحية الجنوب'],
    [225, 'من الشمال ناحية الجنوب الغربي'],
    [270, 'من الشمال ناحية الغرب'],
    [315, 'من الشمال ناحية الشمال الغربي'],
    [338, 'من الشمال ناحية الشمال'],
    [359.9, 'من الشمال ناحية الشمال'],
  ])('%d° → %s', (angle, words) => {
    expect(qiblaWords(angle)).toBe(words);
  });
});

describe('angleDiff and isAligned', () => {
  it.each([
    [10, 350, 20],
    [350, 10, -20],
    [136, 136, 0],
    [0, 180, -180],
    [720 + 5, 0, 5],
  ])('angleDiff(%d, %d) = %d', (a, b, d) => {
    expect(angleDiff(a, b)).toBeCloseTo(d);
  });

  it('is aligned within 5° only (FR-012)', () => {
    expect(isAligned(131, 136)).toBe(true);
    expect(isAligned(141, 136)).toBe(true);
    expect(isAligned(130.9, 136)).toBe(false);
    expect(isAligned(358, 2)).toBe(true);
  });
});

describe('smoothHeading', () => {
  it('starts at the first reading', () => {
    expect(smoothHeading(null, 370)).toBeCloseTo(10);
  });

  it('moves part of the way, the short way across north', () => {
    expect(smoothHeading(359, 9, 0.2)).toBeCloseTo(1);
    expect(smoothHeading(1, 351, 0.2)).toBeCloseTo(359);
    expect(smoothHeading(100, 200, 0.5)).toBeCloseTo(150);
  });

  it('settles on a steady reading', () => {
    let h: number | null = null;
    for (let i = 0; i < 60; i++) {
      h = smoothHeading(h, i === 0 ? 0 : 90);
    }
    expect(h).toBeCloseTo(90, 3);
  });
});
