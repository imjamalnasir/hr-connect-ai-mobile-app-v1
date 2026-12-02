import React, { useEffect, useRef, useState } from 'react';
import { Alert, Animated, Platform, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, fonts } from '../theme';

/* ---------- Toasts (mirror the web app's toast titles/messages) ---------- */
type ToastMsg = { id: number; title: string; message?: string; tone: 'success' | 'error' | 'info' };
let listener: ((t: ToastMsg) => void) | null = null;
let n = 0;

export function toast(title: string, message?: string, tone: ToastMsg['tone'] = 'success') {
  listener?.({ id: ++n, title, message, tone });
}

export function ToastHost() {
  const [msg, setMsg] = useState<ToastMsg | null>(null);
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    listener = (t) => {
      setMsg(t);
      anim.setValue(0);
      Animated.sequence([
        Animated.timing(anim, { toValue: 1, duration: 180, useNativeDriver: Platform.OS !== 'web' }),
        Animated.delay(2600),
        Animated.timing(anim, { toValue: 0, duration: 200, useNativeDriver: Platform.OS !== 'web' }),
      ]).start(({ finished }) => finished && setMsg(null));
    };
    return () => {
      listener = null;
    };
  }, [anim]);
  if (!msg) return null;
  const icon = msg.tone === 'success' ? 'check-circle' : msg.tone === 'error' ? 'alert-circle' : 'info';
  const tint = msg.tone === 'success' ? colors.success : msg.tone === 'error' ? colors.destructive : colors.info;
  return (
    <SafeAreaView edges={['top']} pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, right: 0, alignItems: 'center' }}>
      <Animated.View
        style={{
          opacity: anim,
          transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [-20, 0] }) }],
          marginTop: 8,
          marginHorizontal: 16,
          maxWidth: 420,
          alignSelf: 'stretch',
          backgroundColor: colors.foreground,
          borderRadius: 14,
          padding: 14,
          flexDirection: 'row',
          gap: 10,
          shadowColor: '#000',
          shadowOpacity: 0.2,
          shadowRadius: 12,
          shadowOffset: { width: 0, height: 4 },
          elevation: 6,
        }}
      >
        <Feather name={icon as any} size={18} color={tint} style={{ marginTop: 1 }} />
        <View style={{ flex: 1 }}>
          <Text style={{ color: colors.white, fontFamily: fonts.semibold, fontSize: 14 }}>{msg.title}</Text>
          {msg.message ? <Text style={{ color: '#D7D3D6', fontFamily: fonts.regular, fontSize: 12.5, marginTop: 2 }}>{msg.message}</Text> : null}
        </View>
      </Animated.View>
    </SafeAreaView>
  );
}

/* ---------- Confirm dialog (Alert on native, window.confirm on web where Alert is a no-op) ---------- */
export function confirm(title: string, message: string, confirmText = 'Delete', destructive = true): Promise<boolean> {
  if (Platform.OS === 'web') {
    // eslint-disable-next-line no-alert
    return Promise.resolve(typeof window !== 'undefined' ? window.confirm(`${title}\n\n${message}`) : true);
  }
  return new Promise((resolve) => {
    Alert.alert(title, message, [
      { text: 'Cancel', style: 'cancel', onPress: () => resolve(false) },
      { text: confirmText, style: destructive ? 'destructive' : 'default', onPress: () => resolve(true) },
    ]);
  });
}
