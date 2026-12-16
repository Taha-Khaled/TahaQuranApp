import { I18nManager } from 'react-native';
import { getCountries, getCountry, getRegionCode } from '../../src/places/places';

const codes = (region: string | null) => getCountries(region).map(c => c.code);

describe('getCountries', () => {
  test('unknown or null region keeps the data order, مصر first', () => {
    expect(codes(null)[0]).toBe('EG');
    expect(codes('ZZ')).toEqual(codes(null));
  });

  test('region country comes first and is not repeated', () => {
    const list = codes('SA');
    expect(list[0]).toBe('SA');
    expect(list[1]).toBe('EG');
    expect(list.filter(c => c === 'SA')).toHaveLength(1);
    expect(list).toHaveLength(codes(null).length);
  });

  test('EG region keeps مصر first once', () => {
    const list = codes('EG');
    expect(list[0]).toBe('EG');
    expect(list.filter(c => c === 'EG')).toHaveLength(1);
  });

  test('IL region shows فلسطين first', () => {
    const list = codes('IL');
    expect(list[0]).toBe('PS');
    expect(list).not.toContain('IL');
    expect(getCountries('IL')[0]?.name).toBe('فلسطين');
  });

  test('lower-case region works', () => {
    expect(codes('de')[0]).toBe('DE');
  });

  test('getCountry finds by code', () => {
    expect(getCountry('EG')?.name).toBe('مصر');
    expect(getCountry('IL')).toBeUndefined();
  });
});

describe('getRegionCode', () => {
  const spy = jest.spyOn(I18nManager, 'getConstants');
  afterAll(() => spy.mockRestore());

  test.each([
    ['ar_EG', 'EG'],
    ['en-US', 'US'],
    ['ar_SA_#u-nu-arab', 'SA'],
    ['ar', null],
  ])('%s → %s', (locale, expected) => {
    spy.mockReturnValue({
      ...I18nManager.getConstants(),
      localeIdentifier: locale,
    } as ReturnType<typeof I18nManager.getConstants>);
    expect(getRegionCode()).toBe(expected);
  });
});
