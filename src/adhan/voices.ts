import type { AdhanVoice } from '../settings/settings';

/** A voice on S24, or the Fajr recording (data-model.md «VoiceId and recordings»). */
export type VoiceId = AdhanVoice | 'fajr';

export type VoiceInfo = {
  id: VoiceId;
  title: string;
  line: string;
  /** APK asset name (assets/adhan); none for «تنبيه بسيط». */
  asset?: string;
  /** Real length of the recording, for «كتم الصوت» (FR-012); 0 for the tone. */
  durationMs: number;
};

/** In S24 order: the four choices for Dhuhr to Isha, then Fajr's own recording. */
export const VOICES: readonly VoiceInfo[] = [
  {
    id: 'adhan1',
    title: 'الأذان ١',
    line: '٣:٣٠ دقيقة',
    asset: 'adhan_1.m4a',
    durationMs: 209501,
  },
  {
    id: 'adhan2',
    title: 'الأذان ٢',
    line: '٣:٠٠ دقايق',
    asset: 'adhan_2.m4a',
    durationMs: 179001,
  },
  {
    id: 'adhan3',
    title: 'الأذان ٣',
    line: '٤:٢٠ دقيقة',
    asset: 'adhan_3.m4a',
    durationMs: 259600,
  },
  {
    id: 'tone',
    title: 'تنبيه بسيط',
    line: 'صوت الإشعارات العادي في موبايلك',
    durationMs: 0,
  },
  {
    id: 'fajr',
    title: 'أذان الفجر',
    line: '٣:١٢ دقيقة · فيه «الصلاة خير من النوم»',
    asset: 'adhan_fajr.m4a',
    durationMs: 192200,
  },
];

export function voiceInfo(id: VoiceId): VoiceInfo {
  const found = VOICES.find(v => v.id === id);
  if (found === undefined) {
    throw new Error(`Unknown voice ${id}`);
  }
  return found;
}
