import React, { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Banner, Button, Card, Field, Input, Row, Screen, Segmented, Select, T } from '../../components/ui';
import { DateField } from '../../components/DateField';
import { Attachments } from '../../components/Attachments';
import { toast } from '../../components/feedback';
import { useApp } from '../../context/AppContext';
import { EXPENSE_CATEGORIES } from '../../data/mock';
import { colors, fonts } from '../../theme';
import { fmtMoney, todayIso } from '../../lib/format';
import type { AppStackParamList } from '../../navigation/types';

/** "New Expense Claim" / "Edit Expense Claim" — POST /expenses, PATCH /expenses/:id, POST /expenses/scan-receipt */
export default function NewExpenseScreen({ navigation, route }: NativeStackScreenProps<AppStackParamList, 'NewExpense'>) {
  const { expenses, advances, employee, saveExpense } = useApp();
  const editing = route.params?.id ? expenses.find((x) => x.id === route.params!.id) : undefined;
  const [step, setStep] = useState<'receipt' | 'form'>(editing ? 'form' : 'receipt');
  const [categoryId, setCategoryId] = useState(editing?.categoryId);
  const [date, setDate] = useState(editing?.expenseDate);
  const [amount, setAmount] = useState(editing ? String(editing.amount) : '');
  const [settlement, setSettlement] = useState<'payroll' | 'advance'>(editing?.settlement ?? 'payroll');
  const [advanceId, setAdvanceId] = useState(editing?.advanceId);
  const [description, setDescription] = useState(editing?.description ?? '');
  const [files, setFiles] = useState<string[]>(editing?.attachments ?? []);
  const [scanning, setScanning] = useState(false);
  const [scanned, setScanned] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    navigation.setOptions({ title: editing ? 'Edit Expense Claim' : step === 'receipt' ? 'Add Receipt' : 'New Expense Claim' });
  }, [editing, step, navigation]);

  const eligible = advances.filter((a) => a.status === 'paid' && a.amount - a.amountUsed > 0);

  /* Demo of the AI receipt scan: the real app posts the image to /expenses/scan-receipt. */
  const scan = () => {
    setScanning(true);
    setTimeout(() => {
      setScanning(false);
      setScanned(true);
      setCategoryId('ec-meals');
      setDate(todayIso(-1));
      setAmount('186.40');
      setDescription('Dinner with client — Al Nakheel Restaurant');
      setFiles(['receipt-scan.jpg']);
      toast('Receipt scanned', 'We filled in the details. Please check them before submitting.');
      setStep('form');
    }, 1100);
  };

  const submit = () => {
    const e: Record<string, string> = {};
    if (!categoryId) e.category = 'This field is required.';
    if (!date) e.date = 'This field is required.';
    if (!(parseFloat(amount) > 0)) e.amount = 'Enter an amount greater than 0.';
    if (settlement === 'advance' && !advanceId) e.advance = 'This field is required.';
    if (!description.trim()) e.description = 'This field is required.';
    setErrors(e);
    if (Object.keys(e).length) return;
    saveExpense({
      id: editing?.id,
      categoryId: categoryId!,
      expenseDate: date!,
      amount: parseFloat(amount),
      settlement,
      advanceId: settlement === 'advance' ? advanceId : undefined,
      description: description.trim(),
      attachments: files,
    });
    toast(editing ? 'Expense claim updated' : 'Expense claim submitted', 'Your manager will review it.');
    navigation.goBack();
  };

  if (step === 'receipt') {
    return (
      <Screen>
        <Pressable
          onPress={scan}
          style={{ borderWidth: 2, borderStyle: 'dashed', borderColor: colors.secondary, borderRadius: 20, paddingVertical: 48, alignItems: 'center', gap: 12, backgroundColor: colors.card }}
        >
          <View style={{ width: 64, height: 64, borderRadius: 20, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
            <Feather name={scanning ? 'loader' : 'camera'} size={28} color={colors.primary} />
          </View>
          <T variant="h3">{scanning ? 'Scanning receipt…' : 'Snap or upload your receipt'}</T>
          <T variant="caption" center style={{ maxWidth: 260 }}>
            JPG, PNG, WEBP or PDF, max 3MB. AI reads the amount, date and category for you.
          </T>
        </Pressable>
        <Row gap={10}>
          <Button variant="outline" title="Cancel" onPress={() => navigation.goBack()} style={{ flex: 1 }} />
          <Button variant="secondary" title="Add manually" onPress={() => setStep('form')} style={{ flex: 1 }} />
        </Row>
      </Screen>
    );
  }

  return (
    <Screen
      footer={
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Button variant="outline" title="Cancel" onPress={() => navigation.goBack()} style={{ flex: 1 }} />
          <Button title={editing ? 'Update' : 'Submit Claim'} onPress={submit} style={{ flex: 2 }} />
        </View>
      }
    >
      {scanned ? (
        <Banner tone="success" icon="zap">
          Filled from your receipt. Confidence: amount high · date high · category medium.
        </Banner>
      ) : null}
      <Field label="Category" required error={errors.category}>
        <Select value={categoryId} onChange={setCategoryId} placeholder="Select category" icon="tag" options={EXPENSE_CATEGORIES.map((c) => ({ value: c.id, label: c.name }))} />
      </Field>
      <Field label="Expense Date" required error={errors.date}>
        <DateField value={date} onChange={setDate} />
      </Field>
      <Field label={`Amount (${employee.payCurrency})`} required error={errors.amount}>
        <Input icon="dollar-sign" value={amount} onChangeText={(t) => setAmount(t.replace(/[^0-9.]/g, ''))} placeholder="0.00" keyboardType="decimal-pad" />
      </Field>
      <Field label="Settlement" required>
        <Segmented
          value={settlement}
          onChange={setSettlement}
          options={[
            { value: 'payroll', label: 'Reimburse via payroll' },
            { value: 'advance', label: 'Adjust against advance' },
          ]}
        />
      </Field>
      {settlement === 'advance' ? (
        <Field label="Advance" required error={errors.advance}>
          {eligible.length ? (
            <Select
              value={advanceId}
              onChange={setAdvanceId}
              placeholder="Select advance"
              icon="dollar-sign"
              options={eligible.map((a) => ({ value: a.id, label: `${a.code} — ${a.name}`, hint: `remaining ${fmtMoney(a.amount - a.amountUsed)}` }))}
            />
          ) : (
            <Card>
              <Text style={{ fontFamily: fonts.regular, color: colors.mutedForeground }}>No paid advances with remaining balance</Text>
            </Card>
          )}
        </Field>
      ) : null}
      <Field label="Description" required error={errors.description}>
        <Input value={description} onChangeText={setDescription} placeholder="Describe the expense..." multiline />
      </Field>
      <Field label="Supporting documents">
        <Attachments value={files} onChange={setFiles} label="Add receipt or document" />
      </Field>
    </Screen>
  );
}
