import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthLayout } from './AuthLayout';
import { Banner, Button, Field, Input, T } from '../../components/ui';
import { toast } from '../../components/feedback';
import { useApp } from '../../context/AppContext';
import { colors, fonts } from '../../theme';
import type { AuthStackParamList } from '../../navigation/types';
import { DEMO_PASSWORD } from '../../data/mock';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Mirrors hrconnect-frontend/src/pages/AuthPage.tsx — POST /auth/login */
export default function LoginScreen({ navigation, route }: NativeStackScreenProps<AuthStackParamList, 'Login'>) {
  const { login } = useApp();
  const [email, setEmail] = useState(route.params?.email ?? '');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    const e: typeof errors = {};
    if (!email.trim()) e.email = 'This field is required.';
    else if (!EMAIL_RE.test(email.trim())) e.email = 'Enter a valid email address.';
    if (!password) e.password = 'This field is required.';
    setErrors(e);
    if (Object.keys(e).length) return;
    setBusy(true);
    const res = await login(email, password);
    setBusy(false);
    if (res.ok) return;
    if ('requiresPasswordReset' in res) {
      navigation.navigate('ActivateAccount', { email: res.email, currentPassword: password });
      return;
    }
    toast('Invalid Credentials', res.error, 'error');
  };

  const fill = (addr: string) => {
    setEmail(addr);
    setPassword(DEMO_PASSWORD);
    setErrors({});
  };

  return (
    <AuthLayout title="Sign In" subtitle="Enter your work email and password to access HRConnect">
      <Field label="Email Address" error={errors.email}>
        <Input icon="mail" value={email} onChangeText={setEmail} placeholder="you@company.com" keyboardType="email-address" autoCapitalize="none" autoComplete="email" textContentType="username" />
      </Field>
      <Field label="Password" error={errors.password}>
        <Input
          icon="lock"
          value={password}
          onChangeText={setPassword}
          placeholder="••••••••"
          secureTextEntry={!show}
          textContentType="password"
          onSubmitEditing={submit}
          right={
            <Pressable onPress={() => setShow((s) => !s)} hitSlop={8} accessibilityLabel={show ? 'Hide password' : 'Show password'}>
              <Feather name={show ? 'eye-off' : 'eye'} size={18} color={colors.mutedForeground} />
            </Pressable>
          }
        />
      </Field>
      <Pressable onPress={() => navigation.navigate('ForgotPassword', { email })} style={{ alignSelf: 'flex-end', marginTop: -6 }} hitSlop={8}>
        <Text style={{ color: colors.primary, fontFamily: fonts.semibold, fontSize: 13.5 }}>Forgot password?</Text>
      </Pressable>
      <Button title={busy ? 'Signing in...' : 'Sign In'} onPress={submit} loading={busy} />

      <View style={{ gap: 8, marginTop: 6 }}>
        <T variant="label" color={colors.mutedForeground}>
          DEMO ACCOUNTS
        </T>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Button small variant="outline" icon="user" title="Employee" onPress={() => fill('employee@hrconnect.ai')} style={{ flex: 1 }} />
          <Button small variant="outline" icon="check-square" title="HR / Manager" onPress={() => fill('manager@hrconnect.ai')} style={{ flex: 1 }} />
        </View>
        <Banner>First sign-in? Use new@hrconnect.ai with temporary password Temp@1234 to see account activation.</Banner>
      </View>
    </AuthLayout>
  );
}
