import { CalculationMethod, Madhab, type CalculationParameters } from 'adhan';

/** data-model.md «Method» and «Madhab». The only place their ids and Arabic names live. */
export type MethodId = 'egyptian' | 'ummAlQura' | 'mwl' | 'karachi' | 'isna';
export type MadhabId = 'jumhur' | 'hanafi';

export type MethodInfo = {
  id: MethodId;
  /** Full name: S26 list and the S04 footer. */
  name: string;
  /** Settings row value (S11). */
  shortName: string;
  /** S26 second line. */
  region: string;
  params: () => CalculationParameters;
};

export type MadhabInfo = {
  id: MadhabId;
  name: string;
  /** S27 second line. */
  line: string;
  adhan: (typeof Madhab)[keyof typeof Madhab];
};

/** In S26 order. */
export const METHODS: readonly MethodInfo[] = [
  {
    id: 'egyptian',
    name: 'الهيئة المصرية العامة للمساحة',
    shortName: 'الهيئة المصرية',
    region: 'مصر · الافتراضي',
    params: () => CalculationMethod.Egyptian(),
  },
  {
    id: 'ummAlQura',
    name: 'أم القرى',
    shortName: 'أم القرى',
    region: 'السعودية',
    params: () => CalculationMethod.UmmAlQura(),
  },
  {
    id: 'mwl',
    name: 'رابطة العالم الإسلامي',
    shortName: 'رابطة العالم الإسلامي',
    region: 'أوروبا وأغلب الدول',
    params: () => CalculationMethod.MuslimWorldLeague(),
  },
  {
    id: 'karachi',
    name: 'جامعة العلوم الإسلامية بكراتشي',
    shortName: 'جامعة كراتشي',
    region: 'باكستان والهند وبنجلاديش',
    params: () => CalculationMethod.Karachi(),
  },
  {
    id: 'isna',
    name: 'الجمعية الإسلامية لأمريكا الشمالية',
    shortName: 'أمريكا الشمالية',
    region: 'أمريكا وكندا',
    params: () => CalculationMethod.NorthAmerica(),
  },
];

/** In S27 order. */
export const MADHABS: readonly MadhabInfo[] = [
  {
    id: 'jumhur',
    name: 'الجمهور',
    line: 'الشافعي والمالكي والحنبلي · الافتراضي',
    adhan: Madhab.Shafi,
  },
  { id: 'hanafi', name: 'الحنفي', line: 'العصر بيتأخر شوية', adhan: Madhab.Hanafi },
];

export const DEFAULT_METHOD: MethodId = 'egyptian';
export const DEFAULT_MADHAB: MadhabId = 'jumhur';

export const METHOD_IDS: readonly MethodId[] = METHODS.map(m => m.id);
export const MADHAB_IDS: readonly MadhabId[] = MADHABS.map(m => m.id);

export function methodInfo(id: MethodId): MethodInfo {
  return METHODS.find(m => m.id === id) ?? (METHODS[0] as MethodInfo);
}

export function madhabInfo(id: MadhabId): MadhabInfo {
  return MADHABS.find(m => m.id === id) ?? (MADHABS[0] as MadhabInfo);
}
