import type { Scheme } from './resolveScheme';

/** Colors from docs/design/tokens.json (data-model.md, Theme table). */
export type Colors = {
  bg: string;
  card: string;
  border: string;
  primary: string;
  gold: string;
  goldbg: string;
  ink: string;
  inkbg: string;
  muted: string;
  nav: string;
  tint: string;
  strip: string;
  deep: string;
  /** Border of the main button: none in light (same as its fill), #6B5528 in dark (S20, S21). */
  goldline: string;
};

export const colors: Record<Scheme, Colors> = {
  light: {
    bg: '#FAF6EC',
    card: '#FFFFFF',
    border: '#EADFC7',
    primary: '#8A6420',
    gold: '#C9A04A',
    goldbg: '#C9A04A',
    ink: '#241A0D',
    inkbg: '#241A0D',
    muted: '#5E5442',
    nav: '#76705F',
    tint: '#F5EBD2',
    strip: '#F2E6C8',
    deep: '#4A3818',
    goldline: '#C9A04A',
  },
  dark: {
    bg: '#121316',
    card: '#1C1D21',
    border: '#2C2D33',
    primary: '#E0B866',
    gold: '#E0B866',
    goldbg: '#3A2E17',
    ink: '#EDEAE3',
    inkbg: '#2A2214',
    muted: '#A9A599',
    nav: '#8C887D',
    tint: '#26241F',
    strip: '#24211A',
    deep: '#D8C08A',
    goldline: '#6B5528',
  },
};
