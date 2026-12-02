import React from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { HRConnectLogo } from '../../components/Logo';
import { T } from '../../components/ui';
import { colors, fonts } from '../../theme';

export function AuthLayout({
  title,
  subtitle,
  children,
  footerText,
  footerAction,
  onFooter,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footerText?: string;
  footerAction?: string;
  onFooter?: () => void;
}) {
  return (
    <View style={{ flex: 1, backgroundColor: colors.primary }}>
      {/* plum hero band with neural-dot texture */}
      <View style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 300, overflow: 'hidden' }}>
        {Array.from({ length: 18 }).map((_, i) => (
          <View
            key={i}
            style={{
              position: 'absolute',
              left: `${(i * 37) % 100}%`,
              top: (i * 53) % 260,
              width: 6 + (i % 3) * 3,
              height: 6 + (i % 3) * 3,
              borderRadius: 8,
              backgroundColor: 'rgba(217,200,204,0.18)',
            }}
          />
        ))}
      </View>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
            <View style={{ paddingHorizontal: 24, paddingTop: 28, paddingBottom: 32 }}>
              <HRConnectLogo size={20} inverse />
              <Text style={{ color: colors.secondary, fontFamily: fonts.regular, fontSize: 13.5, marginTop: 14 }}>Your workplace, in your pocket.</Text>
            </View>
            <View style={{ flex: 1, backgroundColor: colors.background, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 24, gap: 18 }}>
              <View style={{ gap: 6 }}>
                <T variant="h1">{title}</T>
                <T variant="caption" style={{ fontSize: 14 }}>
                  {subtitle}
                </T>
              </View>
              {children}
              {footerText ? (
                <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 4, marginTop: 4 }}>
                  <T variant="caption" style={{ fontSize: 13.5 }}>
                    {footerText}
                  </T>
                  <Pressable onPress={onFooter} hitSlop={8}>
                    <Text style={{ color: colors.primary, fontFamily: fonts.semibold, fontSize: 13.5 }}>{footerAction}</Text>
                  </Pressable>
                </View>
              ) : null}
              <SafeAreaView edges={['bottom']} />
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}
