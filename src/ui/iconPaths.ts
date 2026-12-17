/**
 * 24×24 stroke icons copied from docs/design/tokens.json (icons_svg_24x24_stroke).
 * Each icon is a list of SVG elements. Add icons here as features need them.
 */
export type IconElement =
  | { type: 'path'; d: string; fill?: boolean }
  | { type: 'circle'; cx: number; cy: number; r: number }
  | {
      type: 'rect';
      x: number;
      y: number;
      width: number;
      height: number;
      rx: number;
      fill?: boolean;
    };

export const iconPaths = {
  home: [{ type: 'path', d: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z' }],
  book: [
    { type: 'path', d: 'M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z' },
    { type: 'path', d: 'M5 17a3 3 0 0 1 3-3h11' },
  ],
  clock: [
    { type: 'circle', cx: 12, cy: 12, r: 8 },
    { type: 'path', d: 'M12 8v4l3 2' },
  ],
  open: [
    { type: 'path', d: 'M3 5h6a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H3z' },
    { type: 'path', d: 'M21 5h-6a3 3 0 0 0-3 3v12a2 2 0 0 1 2-2h7z' },
  ],
  beads: [
    { type: 'circle', cx: 12, cy: 5, r: 2 },
    { type: 'circle', cx: 18, cy: 9, r: 2 },
    { type: 'circle', cx: 18, cy: 16, r: 2 },
    { type: 'circle', cx: 12, cy: 20, r: 2 },
    { type: 'circle', cx: 6, cy: 16, r: 2 },
    { type: 'circle', cx: 6, cy: 9, r: 2 },
  ],
  gear: [
    { type: 'circle', cx: 12, cy: 12, r: 3 },
    {
      type: 'path',
      d: 'M12 2.5l2 2.6 3.2-.6.9 3.1 3 1.4-1.2 3 1.2 3-3 1.4-.9 3.1-3.2-.6-2 2.6-2-2.6-3.2.6-.9-3.1-3-1.4 1.2-3-1.2-3 3-1.4.9-3.1 3.2.6z',
    },
  ],
  /** Points right: «رجوع» and «اليوم السابق» in RTL. */
  back: [{ type: 'path', d: 'M9 6l6 6-6 6' }],
  /** Points left: «اليوم التالي» and the end of a link row in RTL (S04). */
  forward: [{ type: 'path', d: 'M15 6l-6 6 6 6' }],
  compass: [
    { type: 'circle', cx: 12, cy: 12, r: 9 },
    { type: 'path', d: 'M15.5 8.5l-2 5-5 2 2-5z' },
  ],
  warning: [
    { type: 'path', d: 'M12 3l10 18H2z' },
    { type: 'path', d: 'M12 10v4' },
    { type: 'path', d: 'M12 17.5v.5' },
  ],
  kaaba: [
    { type: 'path', d: 'M4 8l8-4 8 4v11H4z' },
    { type: 'path', d: 'M4 11h16' },
  ],
  pin: [
    { type: 'path', d: 'M12 21s-7-6.5-7-12a7 7 0 0 1 14 0c0 5.5-7 12-7 12z' },
    { type: 'circle', cx: 12, cy: 9, r: 2.5 },
  ],
  search: [
    { type: 'circle', cx: 11, cy: 11, r: 7 },
    { type: 'path', d: 'M20 20l-4-4' },
  ],
  check: [
    { type: 'circle', cx: 12, cy: 12, r: 9 },
    { type: 'path', d: 'M8 12.5l2.5 2.5L16 9.5' },
  ],
  /** «طريقة الحساب» row (S11). */
  calc: [
    { type: 'rect', x: 5, y: 3, width: 14, height: 18, rx: 2 },
    { type: 'path', d: 'M8 7h8M8 12h2M14 12h2M8 16h2M14 16h2' },
  ],
  /** «قفل» on the bottom lists (S26, S27). */
  close: [{ type: 'path', d: 'M6 6l12 12M18 6L6 18' }],
  /** A prayer's bell with the adhan sound (S04, feature 4). */
  bell: [
    { type: 'path', d: 'M6 16v-5a6 6 0 0 1 12 0v5l2 2H4z' },
    { type: 'path', d: 'M10 21a2 2 0 0 0 4 0' },
  ],
  /** A silent prayer, and every bell while notifications are off (S31). */
  belloff: [
    { type: 'path', d: 'M6 16v-5a6 6 0 0 1 9-5.2M18 11v5l2 2H8' },
    { type: 'path', d: 'M10 21a2 2 0 0 0 4 0' },
    { type: 'path', d: 'M3 3l18 18' },
  ],
  /** «صوت الأذان» (S11, S22). */
  speaker: [
    { type: 'path', d: 'M4 10v4h4l5 4V6L8 10z' },
    { type: 'path', d: 'M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11' },
  ],
  /** Voice preview (S24), filled. */
  play: [{ type: 'path', d: 'M8 5v14l11-7z', fill: true }],
  /** A playing preview, filled. */
  stop: [
    { type: 'rect', x: 7, y: 7, width: 10, height: 10, rx: 1.5, fill: true },
  ],
  /** S03 surah name: opens the index (feature 5; from docs/design/html/S03QuranPage.html). */
  chevronDown: [{ type: 'path', d: 'M6 9l6 6 6-6' }],
  /** S03 header bookmark button while the page has no bookmark (feature 5). */
  bookmark: [{ type: 'path', d: 'M6 4h12v16l-6-4-6 4z' }],
  /** S03 header button while the page has a bookmark, and the S40 rows; filled. */
  bookmarkFilled: [
    { type: 'path', d: 'M6 4h12v16l-6-4-6 4z', fill: true },
    { type: 'path', d: 'M6 4h12v16l-6-4-6 4z' },
  ],
  // Feature 6 (S09, S35): favorite, copy and reset on a dhikr card.
  heart: [
    {
      type: 'path',
      d: 'M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z',
    },
  ],
  heartFilled: [
    {
      type: 'path',
      d: 'M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z',
      fill: true,
    },
    {
      type: 'path',
      d: 'M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z',
    },
  ],
  copy: [
    { type: 'rect', x: 8, y: 8, width: 12, height: 12, rx: 2 },
    {
      type: 'path',
      d: 'M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2',
    },
  ],
  reset: [
    { type: 'path', d: 'M4 12a8 8 0 1 0 2.5-5.8' },
    { type: 'path', d: 'M4 4v5h5' },
  ],
  // Feature 6: Home «أذكار الصباح» / «أذكار المساء».
  sun: [
    { type: 'circle', cx: 12, cy: 12, r: 4 },
    {
      type: 'path',
      d: 'M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
    },
  ],
  moon: [{ type: 'path', d: 'M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z' }],
  /** S11 «عن التطبيق والمصادر» (feature 7, tokens.json `star`). */
  star: [
    {
      type: 'path',
      d: 'M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z',
    },
  ],
  /** S36 «المصادر» while open. */
  chevronUp: [{ type: 'path', d: 'M6 15l6-6 6 6' }],
} satisfies Record<string, IconElement[]>;

export type IconName = keyof typeof iconPaths;
