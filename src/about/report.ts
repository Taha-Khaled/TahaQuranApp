import { Linking, Platform } from 'react-native';
import { APP_VERSION } from '../config/buildFlags';
import { toArabicDigits } from '../lib/digits';

/** «بلّغ عن خطأ» (feature 7, research R11, spec FR-024). */
export const SUPPORT_EMAIL = 'taha.app.support@gmail.com';
export const REPORT_SUBJECT = 'طه - بلاغ أو اقتراح';
/** Edge case «No email app» of the spec. */
export const NO_EMAIL_MESSAGE = `مفيش تطبيق إيميل على الموبايل، ابعتلنا على ${SUPPORT_EMAIL}`;

type AndroidConstants = { Brand?: string; Model?: string; Release?: string };

/** Two empty lines for the user's text, then the app version, the phone model and Android. */
export function reportBody(
  constants: AndroidConstants = Platform.constants as AndroidConstants,
  version: string = APP_VERSION,
): string {
  const phone = [constants.Brand, constants.Model].filter(Boolean).join(' ');
  return [
    '',
    '',
    '—',
    `نسخة التطبيق: ${toArabicDigits(version).replace(/\./g, '٫')}`,
    `الموبايل: ${phone}`,
    `أندرويد: ${constants.Release ?? ''}`,
  ].join('\n');
}

export function reportUrl(body: string = reportBody()): string {
  return `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(
    REPORT_SUBJECT,
  )}&body=${encodeURIComponent(body)}`;
}

/** Opens the user's email app; `false` when there is none (the caller shows the message). */
export async function openReport(): Promise<boolean> {
  try {
    await Linking.openURL(reportUrl());
    return true;
  } catch {
    return false;
  }
}
