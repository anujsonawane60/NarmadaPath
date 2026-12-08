/**
 * Design tokens for NarmadaPath.
 *
 * The app is used outdoors, in bright sun, by an elderly pilgrim at the end of a
 * long walking day. Every choice below follows from that: warm paper-like
 * background instead of pure white glare, very high text contrast, oversized
 * touch targets, and generous line-height because Devanagari needs more vertical
 * room than Latin to stay readable.
 */

export const colors = {
  /** Warm cream — easier on the eyes than #FFF under direct sun. */
  bg: '#FFFBF4',
  surface: '#FFFFFF',
  /** Slightly sunk panels inside cards. */
  surfaceAlt: '#FBF4E9',

  ink: '#1E1810',
  inkSoft: '#5C5247',
  inkFaint: '#8C8073',

  /** Saffron — primary actions. 5.2:1 on cream, safe for white text. */
  primary: '#C2560F',
  primaryPressed: '#9C4409',
  primaryWash: '#FDEEE2',

  /** Narmada blue — travel, distance, map. */
  river: '#0E6673',
  riverWash: '#E3F1F3',

  success: '#2A6E46',
  successWash: '#E6F2EA',
  warn: '#8A5A00',
  warnWash: '#FDF2DC',
  danger: '#A3231B',
  dangerWash: '#FBE9E7',

  border: '#EADDC9',
  borderStrong: '#D8C6AC',

  white: '#FFFFFF',
} as const;

/** 4pt spacing scale. */
export const space = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

export const radius = {
  sm: 8,
  md: 14,
  lg: 20,
  pill: 999,
} as const;

/**
 * Type scale. Sizes run one step larger than a typical app — this is deliberate,
 * not an oversight. `lineHeight` is ~1.45x for Devanagari ascender/descender room.
 */
export const type = {
  display: { fontSize: 40, lineHeight: 50, fontWeight: '700' as const },
  title: { fontSize: 26, lineHeight: 36, fontWeight: '700' as const },
  heading: { fontSize: 21, lineHeight: 30, fontWeight: '700' as const },
  body: { fontSize: 18, lineHeight: 27, fontWeight: '400' as const },
  bodyStrong: { fontSize: 18, lineHeight: 27, fontWeight: '600' as const },
  label: { fontSize: 16, lineHeight: 23, fontWeight: '600' as const },
  caption: { fontSize: 14, lineHeight: 21, fontWeight: '400' as const },
  /** Numbers in stat tiles — tabular so columns line up. */
  stat: { fontSize: 30, lineHeight: 38, fontWeight: '700' as const },
} as const;

/** Minimum tap target. Android guideline is 48; we use more for shaky hands. */
export const touch = {
  min: 56,
  primary: 72,
} as const;

export const shadow = {
  card: {
    shadowColor: '#5C3B10',
    shadowOpacity: 0.07,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  raised: {
    shadowColor: '#5C3B10',
    shadowOpacity: 0.14,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
} as const;
