import { Platform } from 'react-native';

export const colors = {
  bg: '#080C18',
  bgSoft: '#0D1224',
  surface: 'rgba(255, 255, 255, 0.08)',
  surfaceStrong: 'rgba(255, 255, 255, 0.14)',
  border: 'rgba(255, 255, 255, 0.14)',
  borderSoft: 'rgba(255, 255, 255, 0.08)',
  cyan: '#38BDF8',
  violet: '#A855F7',
  text: '#FFFFFF',
  muted: '#94A3B8',
  danger: '#FB7185',
  success: '#34D399',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

export const radii = {
  sm: 12,
  md: 18,
  lg: 24,
  xl: 32,
  pill: 999,
};

export const fonts = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
  tabular: Platform.select({ ios: 'Menlo', default: 'monospace' }) as string,
};

export const glass = {
  backgroundColor: colors.surface,
  borderWidth: 1,
  borderColor: colors.border,
  borderRadius: radii.lg,
};
