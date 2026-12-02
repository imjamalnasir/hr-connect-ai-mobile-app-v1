import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Button, Card, Field, Input, KV, Screen, T } from '../../components/ui';
import { Attachments } from '../../components/Attachments';
import { toast } from '../../components/feedback';
import { useApp } from '../../context/AppContext';
import { colors } from '../../theme';
import { fmtDate, fmtMoney } from '../../lib/format';
import type { AppStackParamList } from '../../navigation/types';

const MAX_TENURE = 36;

/** "New Loan" / "Edit Loan" — POST /loans, PATCH /loans/:id, POST /loans/:id/resubmit */
export default function ApplyLoanScreen({ navigation, route }: NativeStackScreenProps<AppStackParamList, 'ApplyLoan'>) {
  const { loans, saveLoan } = useApp();
  const editing = route.params?.id ? loans.find((l) => l.id === route.params!.id) : undefined;
  const [amount, setAmount] = useState(editing ? String(editing.principal) : '');
  const [months, setMonths] = useState(editing ? String(editing.schedule.filter((s) => s.installmentNumber > 0).length) : '');
  const [reason, setReason] = useState(editing?.reason ?? '');
  const [files, setFiles] = useState<string[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    navigation.setOptions({ title: editing ? (editing.status === 'rejected' ? 'Edit Rejected Loan' : 'Edit Loan') : 'New Loan' });
  }, [editing, navigation]);

  const p = parseFloat(amount) || 0;
  const m = parseInt(months, 10) || 0;
  const emi = p && m ? Math.ceil((p / m) * 100) / 100 : 0;
  const end = new Date();
  end.setMonth(end.getMonth() + m);

  const submit = () => {
    const e: Record<string, string> = {};
    if (!(p > 0)) e.amount = 'Enter a loan amount greater than 0.';
    if (!(m > 0)) e.months = 'This field is required.';
    else if (m > MAX_TENURE) e.months = `Tenure cannot exceed ${MAX_TENURE} months.`;
    if (!reason.trim()) e.reason = 'This field is required.';
    setErrors(e);
    if (Object.keys(e).length) return;
    saveLoan({ id: editing?.id, principal: p, months: m, reason: reason.trim() });
    toast(editing ? 'Loan updated' : 'Loan request submitted', 'HR will review it shortly.');
    navigation.goBack();
  };

  return (
    <Screen
      footer={
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Button variant="outline" title="Cancel" onPress={() => navigation.goBack()} style={{ flex: 1 }} />
          <Button title={editing ? 'Save Changes' : 'Submit Request'} onPress={submit} style={{ flex: 2 }} />
        </View>
      }
    >
      <Field label="Loan Amount (SAR)" required error={errors.amount}>
        <Input icon="dollar-sign" value={amount} onChangeText={(t) => setAmount(t.replace(/[^0-9.]/g, ''))} placeholder="0.00" keyboardType="decimal-pad" />
      </Field>
      <Field label="Tenure (months)" required error={errors.months} hint={`Maximum ${MAX_TENURE} months`}>
        <Input icon="clock" value={months} onChangeText={(t) => setMonths(t.replace(/\D/g, ''))} placeholder="12" keyboardType="number-pad" />
      </Field>
      <Card style={{ backgroundColor: colors.primarySoft, borderColor: 'transparent' }}>
        <KV label="Monthly EMI" value={emi ? fmtMoney(emi) : '—'} strong />
        <KV label="Total Payable" value={p ? fmtMoney(p) : '—'} />
        <KV label="Repayment Ends" value={m ? fmtDate(end.toISOString()) : '—'} />
        <T variant="caption">EMI is deducted from your monthly payroll.</T>
      </Card>
      <Field label="Reason / Purpose" required error={errors.reason}>
        <Input value={reason} onChangeText={setReason} placeholder="Brief reason for the loan request..." multiline />
      </Field>
      <Field label="Supporting documents">
        <Attachments value={files} onChange={setFiles} />
      </Field>
    </Screen>
  );
}
