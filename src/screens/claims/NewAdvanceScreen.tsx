import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Banner, Button, Field, Input, Screen } from '../../components/ui';
import { Attachments } from '../../components/Attachments';
import { toast } from '../../components/feedback';
import { useApp } from '../../context/AppContext';
import type { AppStackParamList } from '../../navigation/types';

/** "Request Advance" / "Edit Advance" — POST /advances, PATCH /advances/:id */
export default function NewAdvanceScreen({ navigation, route }: NativeStackScreenProps<AppStackParamList, 'NewAdvance'>) {
  const { advances, employee, saveAdvance } = useApp();
  const editing = route.params?.id ? advances.find((a) => a.id === route.params!.id) : undefined;
  const [name, setName] = useState(editing?.name ?? '');
  const [amount, setAmount] = useState(editing ? String(editing.amount) : '');
  const [purpose, setPurpose] = useState(editing?.purpose ?? '');
  const [files, setFiles] = useState<string[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    navigation.setOptions({ title: editing ? 'Edit Advance' : 'Request Advance' });
  }, [editing, navigation]);

  const submit = () => {
    const e: Record<string, string> = {};
    if (!name.trim()) e.name = 'This field is required.';
    if (!(parseFloat(amount) > 0)) e.amount = 'Enter an amount greater than 0.';
    if (!purpose.trim()) e.purpose = 'This field is required.';
    setErrors(e);
    if (Object.keys(e).length) return;
    saveAdvance({ id: editing?.id, name: name.trim(), amount: parseFloat(amount), purpose: purpose.trim() });
    toast(editing ? 'Advance updated' : 'Advance requested', 'It will be paid with payroll once approved.');
    navigation.goBack();
  };

  return (
    <Screen
      footer={
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Button variant="outline" title="Cancel" onPress={() => navigation.goBack()} style={{ flex: 1 }} />
          <Button title={editing ? 'Update' : 'Submit Request'} onPress={submit} style={{ flex: 2 }} />
        </View>
      }
    >
      <Banner>Advances are paid through payroll. Settle them later by filing expense claims with “Adjust against advance”.</Banner>
      <Field label="Advance Name" required error={errors.name}>
        <Input value={name} onChangeText={setName} placeholder="e.g., Client Visit - Riyadh" />
      </Field>
      <Field label={`Amount (${employee.payCurrency})`} required error={errors.amount}>
        <Input icon="dollar-sign" value={amount} onChangeText={(t) => setAmount(t.replace(/[^0-9.]/g, ''))} placeholder="0.00" keyboardType="decimal-pad" />
      </Field>
      <Field label="Purpose" required error={errors.purpose}>
        <Input value={purpose} onChangeText={setPurpose} placeholder="Describe the business purpose..." multiline />
      </Field>
      <Field label="Supporting documents">
        <Attachments value={files} onChange={setFiles} />
      </Field>
    </Screen>
  );
}
