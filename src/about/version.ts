import { APP_VERSION } from '../config/buildFlags';
import { toArabicDigits } from '../lib/digits';

/** «الإصدار ١٫٠» (feature 7, FR-019): the installed version, Arabic-Indic digits and separator. */
export function versionText(version: string = APP_VERSION): string {
  return `الإصدار ${toArabicDigits(version).replace(/\./g, '٫')}`;
}
