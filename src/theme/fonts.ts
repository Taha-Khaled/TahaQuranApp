/**
 * Font family names registered natively in MainApplication.kt (research R6).
 * Each family is an Android XML font family, so fontWeight picks the right file.
 */
export const fonts = {
  ui: 'IBMPlexSansArabic',
  adhkar: 'Amiri',
} as const;

export type FontVariant = keyof typeof fonts;
