import React, { useState } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthLayout } from './AuthLayout';
import { Button, Field, Input } from '../../components/ui';
import { toast } from '../../components/feedback';
import { useApp } from '../../context/AppContext';
import type { AuthStackParamList } from '../../navigation/types';

/** Mirrors ActivateAccountPage.tsx — POST /auth/activate-account */
export default function ActivateAccountScreen({ navigation, route }: NativeStackScreenProps<AuthStackParamList, 'ActivateAccount'>) {
  const { activateAccount } = useApp();
  const [email, setEmail] = useState(route.params?.email ?? '');
  const [temp, setTemp] = useState(route.params?.currentPassword ?? '');
  const [pw, setPw] = useState('');
  const [pw2, setPw2] = useState('');
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (!email || !temp) return setError('This field is required.');
    if (pw.length < 8) return setError('Password must be at least 8 characters long.');
    if (pw !== pw2) return setError('Please make sure both password fields match.');
    setError(undefined);
    setBusy(true);
    const r = await activateAccount(email, temp, pw);
    setBusy(false);
    if (!r.ok) toast('Activation failed', r.error, 'error');
    else toast('Account activated', 'Welcome to HRConnect.AI');
  };

  return (
    <AuthLayout
      title="Activate Account"
      subtitle="Set your own password to finish activating your account."
      footerText="Already activated?"
      footerAction="Sign In"
      onFooter={() => navigation.navigate('Login', { email })}
    >
      <Field label="Work Email">
        <Input icon="mail" value={email} onChangeText={setEmail} placeholder="you@company.com" autoCapitalize="none" keyboardType="email-address" />
      </Field>
      <Field label="Temporary Password">
        <Input icon="key" value={temp} onChangeText={setTemp} placeholder="From your invitation email" secureTextEntry />
      </Field>
      <Field label="New Password">
        <Input icon="lock" value={pw} onChangeText={setPw} placeholder="Min 8 characters" secureTextEntry />
      </Field>
      <Field label="Confirm New Password" error={error}>
        <Input icon="lock" value={pw2} onChangeText={setPw2} placeholder="Re-enter new password" secureTextEntry />
      </Field>
      <Button title={busy ? 'Activating...' : 'Activate & Sign In'} loading={busy} onPress={submit} />
    </AuthLayout>
  );
}
