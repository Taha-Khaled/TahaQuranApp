import type { PrayerKey } from '../prayer/times';

/**
 * The line under the prayer's name on its adhan screen (S15, spec FR-010, docs/spec.md «شاشة
 * الأذان»). Sacred text (constitution II): shown exactly as written here, never changed at
 * runtime; tests/unit/adhanLines.test.ts checks every character against docs/spec.md.
 */
export type AdhanLine = { text: string; source?: string };

export const ADHAN_LINES: Readonly<Record<PrayerKey, AdhanLine>> =
  Object.freeze({
    fajr: { text: 'الصلاة خير من النوم' },
    dhuhr: {
      text: '﴿إِنَّ ٱلصَّلَوٰةَ كَانَتۡ عَلَى ٱلۡمُؤۡمِنِينَ كِتَٰبٗا مَّوۡقُوتٗا﴾',
      source: 'النساء ١٠٣',
    },
    asr: {
      text: '﴿حَٰفِظُواْ عَلَى ٱلصَّلَوَٰتِ وَٱلصَّلَوٰةِ ٱلۡوُسۡطَىٰ﴾',
      source: 'البقرة ٢٣٨',
    },
    maghrib: {
      text: '﴿فَسُبۡحَٰنَ ٱللَّهِ حِينَ تُمۡسُونَ وَحِينَ تُصۡبِحُونَ﴾',
      source: 'الروم ١٧',
    },
    isha: {
      text: '﴿وَأَقِمِ ٱلصَّلَوٰةَ طَرَفَيِ ٱلنَّهَارِ وَزُلَفٗا مِّنَ ٱلَّيۡلِ﴾',
      source: 'هود ١١٤',
    },
  });
