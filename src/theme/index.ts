/**
 * HRConnect.AI mobile theme.
 * Colours mirror hrconnect-frontend/src/index.css (HSL tokens converted to hex):
 *   --primary 345 31.71% 32.16%  -> #6C3845 (plum)
 *   --secondary 345.88 18.28% 81.76% -> #D9C8CC
 *   --destructive #BA4136, --success 152 69% 40%, --warning 38 92% 50%, --info 213 94% 55%
 */
export const colors = {
  primary: '#6C3845',
  primaryDark: '#4F2832',
  primarySoft: '#F4ECEE', // accent 346 20% 94%
  secondary: '#D9C8CC',
  accentNode: '#B97A8A',
  background: '#F6F6F8', // 240 10% 97%
  card: '#FFFFFF',
  foreground: '#17171C', // 240 10% 10%
  ink: '#251F21',
  muted: '#F1EEEF', // 346 12% 94%
  mutedForeground: '#65656F', // 240 5% 42%
  border: '#E8E2E4', // 346 12% 90%
  destructive: '#BA4136',
  destructiveSoft: '#FBECEA',
  success: '#1FAD6B',
  successSoft: '#E6F6EE',
  warning: '#F59E0B',
  warningSoft: '#FEF4E2',
  info: '#2A85F5',
  infoSoft: '#E8F1FE',
  white: '#FFFFFF',
};

export const fonts = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
  brand: 'Sora_700Bold',
};

export const radius = { sm: 8, md: 12, lg: 14, xl: 20, pill: 999 };
export const space = (n: number) => n * 4;

export type Tone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger' | 'info';

export const toneColors: Record<Tone, { bg: string; fg: string }> = {
  neutral: { bg: colors.muted, fg: colors.mutedForeground },
  primary: { bg: colors.primarySoft, fg: colors.primary },
  success: { bg: colors.successSoft, fg: '#127A4A' },
  warning: { bg: colors.warningSoft, fg: '#A15F00' },
  danger: { bg: colors.destructiveSoft, fg: colors.destructive },
  info: { bg: colors.infoSoft, fg: '#1D5FB4' },
};
