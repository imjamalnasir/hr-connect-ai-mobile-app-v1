import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthLayout } from './AuthLayout';
import { Banner, Button, Field, Input } from '../../components/ui';
import { toast } from '../../components/feedback';
import { useApp } from '../../context/AppContext';
import { colors, fonts } from '../../theme';
import type { AuthStackParamList } from '../../navigation/types';

type Step = 'email' | 'otp' | 'password';

/** Mirrors ForgotPasswordPage.tsx — /auth/forgot-password → /auth/verify-otp → /auth/reset-password */
export default function ForgotPasswordScreen({ navigation, route }: NativeStackScreenProps<AuthStackParamList, 'ForgotPassword'>) {
  const { forgotPassword, verifyOtp, resetPassword } = useApp();
  const [step, setStep] = useState<Step>('email');
  const [email, setEmail] = useState(route.params?.email ?? '');
  const [otp, setOtp] = useState('');
  const [pw, setPw] = useState('');
  const [pw2, setPw2] = useState('');
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);

  const sendCode = async () => {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setError('Enter a valid email address.');
    setError(undefined);
    setBusy(true);
    await forgotPassword(email);
    setBusy(false);
    toast('Reset code sent', 'If an account exists for that address, a one-time code is on its way.');
    setStep('otp');
  };
  const verify = async () => {
    if (otp.length !== 6) return setError('Enter the 6-digit code.');
    setBusy(true);
    const r = await verifyOtp(email, otp);
    setBusy(false);
    if (!r.ok) {
      toast('OTP verification failed', r.error, 'error');
      return;
    }
    setError(undefined);
    setStep('password');
  };
  const update = async () => {
    if (pw.length < 8) return setError('Password must be at least 8 characters long.');
    if (pw !== pw2) return setError('Please make sure both password fields match.');
    setBusy(true);
    await resetPassword(pw);
    setBusy(false);
    toast('Password updated', 'You can now sign in with your new password.');
    navigation.navigate('Login', { email });
  };

  const footer = { footerText: 'Remember your password?', footerAction: 'Sign In', onFooter: () => navigation.navigate('Login', { email }) };

  if (step === 'email')
    return (
      <AuthLayout title="Forgot Password" subtitle="Enter your email address below to receive a password reset code" {...footer}>
        <Field label="Email Address" error={error}>
          <Input icon="mail" value={email} onChangeText={setEmail} placeholder="example@email.com" keyboardType="email-address" autoCapitalize="none" />
        </Field>
        <Button title={busy ? 'Sending...' : 'Send Reset Code'} loading={busy} onPress={sendCode} />
      </AuthLayout>
    );

  if (step === 'otp')
    return (
      <AuthLayout title="Reset Password" subtitle="Enter the 6-digit OTP sent to your email" {...footer}>
        <Field label="6-Digit Reset Code" error={error}>
          <Input
            icon="hash"
            value={otp}
            onChangeText={(t) => setOtp(t.replace(/\D/g, '').slice(0, 6))}
            placeholder="123456"
            keyboardType="number-pad"
            maxLength={6}
            style={{ letterSpacing: 6, fontSize: 18 }}
            textContentType="oneTimeCode"
          />
        </Field>
        <Banner>Demo: the code is 123456.</Banner>
        <Button title={busy ? 'Verifying...' : 'Verify OTP'} loading={busy} onPress={verify} />
        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 4 }}>
          <Text style={{ fontFamily: fonts.regular, color: colors.mutedForeground, fontSize: 13.5 }}>Didn't receive the code?</Text>
          <Pressable onPress={sendCode} hitSlop={8}>
            <Text style={{ fontFamily: fonts.semibold, color: colors.primary, fontSize: 13.5 }}>Resend OTP</Text>
          </Pressable>
        </View>
      </AuthLayout>
    );

  return (
    <AuthLayout title="Set New Password" subtitle="Choose a strong password for your account" {...footer}>
      <Field label="New Password">
        <Input icon="lock" value={pw} onChangeText={setPw} placeholder="Min 8 characters" secureTextEntry />
      </Field>
      <Field label="Confirm Password" error={error}>
        <Input icon="lock" value={pw2} onChangeText={setPw2} placeholder="Re-enter password" secureTextEntry />
      </Field>
      <Button title={busy ? 'Updating...' : 'Update Password'} loading={busy} onPress={update} />
    </AuthLayout>
  );
}
