import { resolveScheme } from '../../src/theme/resolveScheme';

describe('resolveScheme (data-model.md "Appearance → active scheme")', () => {
  it('light and dark ignore the phone', () => {
    expect(resolveScheme('light', 'dark')).toBe('light');
    expect(resolveScheme('dark', 'light')).toBe('dark');
  });

  it('auto follows the phone', () => {
    expect(resolveScheme('auto', 'light')).toBe('light');
    expect(resolveScheme('auto', 'dark')).toBe('dark');
  });

  it('auto with an unknown phone scheme is light', () => {
    expect(resolveScheme('auto', null)).toBe('light');
    expect(resolveScheme('auto', undefined)).toBe('light');
    expect(resolveScheme('auto', 'unspecified')).toBe('light');
  });
});
