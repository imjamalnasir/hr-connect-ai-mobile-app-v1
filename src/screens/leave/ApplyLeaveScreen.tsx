import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Banner, Button, Card, Field, Input, KV, Screen, Select, T } from '../../components/ui';
import { DateField, workingDays } from '../../components/DateField';
import { Attachments } from '../../components/Attachments';
import { toast } from '../../components/feedback';
import { useApp } from '../../context/AppContext';
import { LEAVE_BALANCES, LEAVE_TYPES } from '../../data/mock';
import { colors } from '../../theme';
import { todayIso } from '../../lib/format';
import type { AppStackParamList } from '../../navigation/types';

/** "New Leave Request" / "Edit Leave Request" — POST/PATCH /leave-requests */
export default function ApplyLeaveScreen({ navigation, route }: NativeStackScreenProps<AppStackParamList, 'ApplyLeave'>) {
  const { leaves, saveLeave } = useApp();
  const editing = route.params?.id ? leaves.find((l) => l.id === route.params!.id) : undefined;
  const startParam = route.params?.start;

  const [typeId, setTypeId] = useState(editing?.leaveTypeId);
  const [start, setStart] = useState(editing?.startDate ?? startParam);
  const [end, setEnd] = useState(editing?.endDate ?? startParam);
  const [reason, setReason] = useState(editing?.reason ?? '');
  const [files, setFiles] = useState<string[]>(editing?.attachments ?? []);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    navigation.setOptions({ title: editing ? 'Edit Leave Request' : 'New Leave Request' });
  }, [editing, navigation]);

  const balance = LEAVE_BALANCES.find((b) => b.leaveTypeId === typeId);
  const days = start && end ? workingDays(start, end) : 0;
  const remaining = balance ? balance.balance + (editing?.leaveTypeId === typeId ? editing!.days : 0) - days : 0;
  const shortfall = !!balance && days > 0 && remaining < 0;

  const submit = () => {
    const e: Record<string, string> = {};
    if (!typeId) e.type = 'This field is required.';
    if (!start) e.start = 'This field is required.';
    if (!end) e.end = 'This field is required.';
    else if (start && end < start) e.end = 'End date cannot be before start date.';
    if (!reason.trim()) e.reason = 'This field is required.';
    setErrors(e);
    if (Object.keys(e).length || shortfall || days === 0) return;
    saveLeave({ id: editing?.id, leaveTypeId: typeId!, startDate: start!, endDate: end!, days, reason: reason.trim(), attachments: files });
    toast(editing ? 'Leave request updated' : 'Leave request submitted successfully');
    navigation.goBack();
  };

  return (
    <Screen
      footer={
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Button variant="outline" title="Cancel" onPress={() => navigation.goBack()} style={{ flex: 1 }} />
          <Button title={editing ? 'Save Changes' : 'Submit Request'} onPress={submit} disabled={shortfall} style={{ flex: 2 }} />
        </View>
      }
    >
      <Field label="Leave Type" required error={errors.type}>
        <Select
          value={typeId}
          onChange={setTypeId}
          placeholder="Select type"
          icon="sun"
          options={LEAVE_TYPES.map((t) => ({ value: t.id, label: t.name, hint: `${LEAVE_BALANCES.find((b) => b.leaveTypeId === t.id)?.balance ?? 0} days available · ${t.isPaid ? 'Paid' : 'Unpaid'}` }))}
        />
      </Field>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <View style={{ flex: 1 }}>
          <Field label="Start Date" required error={errors.start}>
            <DateField value={start} onChange={(d) => { setStart(d); if (!end || end < d) setEnd(d); }} minDate={todayIso(-30)} title="Start Date" />
          </Field>
        </View>
        <View style={{ flex: 1 }}>
          <Field label="End Date" required error={errors.end}>
            <DateField value={end} onChange={setEnd} minDate={start} title="End Date" />
          </Field>
        </View>
      </View>

      {typeId && start && end ? (
        <Card style={{ backgroundColor: shortfall ? colors.destructiveSoft : colors.primarySoft, borderColor: 'transparent' }}>
          <T variant="label" color={shortfall ? colors.destructive : colors.primary}>
            If approved
          </T>
          <KV label="Days to be deducted" value={`${days} working day${days === 1 ? '' : 's'}`} strong />
          <KV label="Balance left" value={`${remaining} days`} />
          {shortfall ? <T variant="caption" color={colors.destructive}>Not enough balance for this leave type.</T> : <T variant="caption">Weekends are excluded.</T>}
        </Card>
      ) : null}

      <Field label="Reason" required error={errors.reason} hint={`${reason.length}/500`}>
        <Input value={reason} onChangeText={(t) => setReason(t.slice(0, 500))} placeholder="Provide a reason for the leave..." multiline />
      </Field>
      <Field label="Supporting documents">
        <Attachments value={files} onChange={setFiles} />
      </Field>
      {editing ? <Banner>You can edit a request only while it is pending.</Banner> : null}
    </Screen>
  );
}
