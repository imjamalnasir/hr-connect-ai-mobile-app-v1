import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Button, Card, Field, Input, Row, T } from '../../components/ui';
import { Screen } from '../../components/ui';
import { toast } from '../../components/feedback';
import { useApp } from '../../context/AppContext';
import { colors } from '../../theme';

function strength(pw: string) {
  if (pw.length >= 12 && /[A-Za-z]/.test(pw) && /\d/.test(pw)) return { label: 'Strong', value: 1, color: colors.success };
  if (pw.length >= 8 && /[A-Za-z]/.test(pw) && /\d/.test(pw)) return { label: 'Medium', value: 0.66, color: colors.warning };
  return { label: 'Weak', value: 0.33, color: colors.destructive };
}

/** "Settings" — AccountSettingsPage.tsx / ChangePasswordCard.tsx (PATCH /users/me/password). */
export default function AccountSettingsScreen() {
  const { session, employee, changePassword } = useApp();
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const s = strength(next);
  const eye = (
    <Pressable onPress={() => setShow((v) => !v)} hitSlop={8}>
      <Feather name={show ? 'eye-off' : 'eye'} size={18} color={colors.mutedForeground} />
    </Pressable>
  );

  const submit = async () => {
    if (next.length < 8) return toast('Password too short', 'At least 8 characters, with letters and numbers', 'error');
    if (next !== confirmPw) return toast("Passwords don't match", undefined, 'error');
    setBusy(true);
    const r = await changePassword(current, next);
    setBusy(false);
    if (!r.ok) return toast(r.error === 'Choose a different password' ? r.error : 'Change failed', r.error === 'Choose a different password' ? undefined : r.error, 'error');
    toast('Password updated');
    setCurrent('');
    setNext('');
    setConfirmPw('');
  };

  return (
    <Screen>
      <T variant="caption">Manage your account preferences and password.</T>
      <Card style={{ gap: 14 }}>
        <View>
          <T variant="h3">Change password</T>
          <T variant="caption">
            Signed in as {session?.user.email} · {employee.employeeCode}
          </T>
        </View>
        <Field label="Current password">
          <Input icon="lock" value={current} onChangeText={setCurrent} secureTextEntry={!show} right={eye} />
        </Field>
        <Field label="New password" hint="At least 8 characters, with letters and numbers">
          <Input icon="lock" value={next} onChangeText={setNext} secureTextEntry={!show} />
        </Field>
        {next ? (
          <Row gap={10}>
            <View style={{ flex: 1, height: 6, borderRadius: 3, backgroundColor: colors.muted, overflow: 'hidden' }}>
              <View style={{ width: `${s.value * 100}%`, height: '100%', backgroundColor: s.color }} />
            </View>
            <T variant="caption" color={s.color}>
              {s.label}
            </T>
          </Row>
        ) : null}
        <Field label="Confirm new password">
          <Input icon="lock" value={confirmPw} onChangeText={setConfirmPw} secureTextEntry={!show} />
        </Field>
        {confirmPw && confirmPw === next ? (
          <Row gap={6}>
            <Feather name="check-circle" size={14} color={colors.success} />
            <T variant="caption" color={colors.success}>
              Passwords match
            </T>
          </Row>
        ) : null}
        <Button title="Update password" loading={busy} onPress={submit} disabled={!current || !next || !confirmPw} />
      </Card>
    </Screen>
  );
}
