import type { TextStyle } from 'react-native';

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 20,
  xl: 24,
  section: 32,
  page: 20,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
} as const;

// useFonts ile yüklenen ağırlıklar (React Native'de her ağırlık ayrı font ailesidir)
export const fonts = {
  headline: 'Manrope_700Bold',
  headlineHeavy: 'Manrope_800ExtraBold',
  title: 'Manrope_600SemiBold',
  body: 'SourceSans3_400Regular',
  bodySemibold: 'SourceSans3_600SemiBold',
} as const;

const t = (fontFamily: string, fontSize: number, lineHeight: number, letterSpacing = 0): TextStyle => ({
  fontFamily, fontSize, lineHeight, letterSpacing,
});

export const typography = {
  displayLg: t(fonts.headlineHeavy, 28, 34, -0.4),
  headlineMd: t(fonts.headline, 24, 30, -0.2),
  headlineSm: t(fonts.headline, 20, 26, -0.1),
  titleLg: t(fonts.title, 18, 24),
  titleMd: t(fonts.title, 16, 22),
  titleSm: t(fonts.title, 14, 20),
  bodyLg: t(fonts.body, 16, 24),
  bodyMd: t(fonts.body, 14, 20),
  bodySm: t(fonts.body, 12, 16, 0.1),
  labelLg: t(fonts.title, 15, 20, 0.1),
  labelMd: t(fonts.title, 13, 18, 0.2),
  labelSm: t(fonts.title, 11, 14, 0.3),
} satisfies Record<string, TextStyle>;

export type TypographyVariant = keyof typeof typography;

/** Fiyat ve puanlar için sabit genişlikli rakamlar */
export const tabularNums: TextStyle = { fontVariant: ['tabular-nums'] };

export const motion = { stateChange: 100, surfaceEnter: 250, surfaceExit: 150 } as const;
