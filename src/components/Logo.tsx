import React from 'react';
import { Text, View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { colors, fonts } from '../theme';

/**
 * "Neural H" mark — same geometry as hrconnect-frontend/src/components/brand/HRConnectLogo.tsx.
 */
type Variant = 'light' | 'dark' | 'brand' | 'mono';
const MARK: Record<Variant, { tile: string; fg: string; accent: string }> = {
  light: { tile: '#6C3845', fg: '#FFFFFF', accent: '#D9C8CC' },
  dark: { tile: '#F6EEF0', fg: '#6C3845', accent: '#B97A8A' },
  brand: { tile: '#FFFFFF', fg: '#6C3845', accent: '#B97A8A' },
  mono: { tile: '#1B1620', fg: '#FFFFFF', accent: '#FFFFFF' },
};

export function HRConnectMark({ size = 40, variant = 'light' }: { size?: number; variant?: Variant }) {
  const c = MARK[variant];
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48">
      <Rect width={48} height={48} rx={13} fill={c.tile} />
      <Path d="M14 13V35M34 13V35M14 24H34" fill="none" stroke={c.fg} strokeWidth={2.4} strokeLinecap="round" />
      <Circle cx={14} cy={13} r={3.4} fill={c.fg} />
      <Circle cx={14} cy={35} r={3.4} fill={c.fg} />
      <Circle cx={34} cy={13} r={3.4} fill={c.fg} />
      <Circle cx={34} cy={35} r={3.4} fill={c.fg} />
      <Circle cx={24} cy={24} r={4.4} fill={c.accent} />
    </Svg>
  );
}

export function HRConnectWordmark({ size = 20, inverse = false }: { size?: number; inverse?: boolean }) {
  return (
    <Text style={{ fontFamily: fonts.brand, fontSize: size, letterSpacing: -0.4, color: inverse ? colors.white : colors.foreground }}>
      HRConnect<Text style={{ color: inverse ? colors.secondary : colors.primary }}>.AI</Text>
    </Text>
  );
}

export function HRConnectLogo({ size = 20, inverse = false }: { size?: number; inverse?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: size * 0.45 }} accessibilityLabel="HRConnect.AI">
      <HRConnectMark size={size * 1.9} variant={inverse ? 'brand' : 'light'} />
      <HRConnectWordmark size={size} inverse={inverse} />
    </View>
  );
}
