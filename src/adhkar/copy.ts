import { Platform, ToastAndroid } from 'react-native';
import { toArabicDigits } from '../lib/digits';
import TahaClipboard from './NativeTahaClipboard';

/** FR-021: the dhikr text, then «حصن المسلم · N». */
export function copyText(number: number, text: string): string {
  return `${text}\nحصن المسلم · ${toArabicDigits(number)}`;
}

/**
 * «نسخ» (research R7). From Android 13 (API 33) the system shows its own confirmation, so «اتنسخ»
 * is shown only below it.
 */
export function copyDhikr(number: number, text: string): void {
  TahaClipboard.copy(copyText(number, text));
  if (Platform.OS === 'android' && Number(Platform.Version) < 33) {
    ToastAndroid.show('اتنسخ', ToastAndroid.SHORT);
  }
}
