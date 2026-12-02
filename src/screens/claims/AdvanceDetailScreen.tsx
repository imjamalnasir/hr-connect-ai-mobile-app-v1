import React from 'react';
import { View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Badge, Banner, Button, Card, Empty, KV, ListCard, ListItem, ProgressBar, Row, Screen, Section, T } from '../../components/ui';
import { confirm, toast } from '../../components/feedback';
import { useApp } from '../../context/AppContext';
import { ADVANCE_STATUS, CLAIM_STATUS } from '../../data/status';
import { fmtDate, fmtMoney } from '../../lib/format';
import { categoryOf } from './ClaimsScreen';
import type { AppStackParamList } from '../../navigation/types';

/** Advance detail — GET /advances/:id + /advances/:id/utilization */
export default function AdvanceDetailScreen({ navigation, route }: NativeStackScreenProps<AppStackParamList, 'AdvanceDetail'>) {
  const { advances, expenses, deleteAdvance } = useApp();
  const a = advances.find((x) => x.id === route.params.id);
  if (!a) return <Empty title="Advance not found" />;
  const linked = expenses.filter((e) => e.advanceId === a.id);
  const pendingAdj = linked.filter((e) => e.status === 'pending_approval').reduce((s, e) => s + e.amount, 0);
  const remaining = a.amount - a.amountUsed;

  const remove = async () => {
    if (!(await confirm('Delete Advance', 'This action cannot be undone. Are you sure?'))) return;
    deleteAdvance(a.id);
    toast('Advance deleted');
    navigation.goBack();
  };

  return (
    <Screen
      footer={
        a.status === 'pending_approval' ? (
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Button variant="outline" icon="trash-2" title="Delete" onPress={remove} style={{ flex: 1 }} />
            <Button icon="edit-2" title="Edit" onPress={() => navigation.navigate('NewAdvance', { id: a.id })} style={{ flex: 1 }} />
          </View>
        ) : a.status === 'paid' && remaining > 0 ? (
          <Button icon="file-plus" title="File expense against this advance" onPress={() => navigation.navigate('NewExpense')} />
        ) : undefined
      }
    >
      <Card style={{ gap: 10 }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <T variant="caption">{a.code}</T>
          <Badge {...ADVANCE_STATUS[a.status]} />
        </Row>
        <T variant="h2">{a.name}</T>
        <T variant="h1">{fmtMoney(a.amount, a.currency)}</T>
        <T variant="label">Utilization Progress</T>
        <ProgressBar value={a.amountUsed / a.amount} />
        <Row style={{ justifyContent: 'space-between' }}>
          <T variant="caption">Used {fmtMoney(a.amountUsed)}</T>
          <T variant="caption">Remaining {fmtMoney(remaining)}</T>
        </Row>
        {pendingAdj ? <T variant="caption">Pending adjustments: {fmtMoney(pendingAdj)}</T> : null}
      </Card>
      {a.rejectionReason ? (
        <Banner tone="danger" icon="x-circle">
          Rejection reason: {a.rejectionReason}
        </Banner>
      ) : null}
      <Section title="Advance Overview">
        <Card>
          <KV label="Advance Name" value={a.name} />
          <KV label="Request Date" value={fmtDate(a.createdAt)} />
          <KV label="Purpose" value={a.purpose} />
        </Card>
      </Section>
      <Section title="Disbursement & Status">
        <Card>
          <KV label="Payroll Run" value={a.payrollRun} />
          <KV label="Paid At" value={a.paidAt ? fmtDate(a.paidAt) : '—'} />
          <KV label="Amount" value={fmtMoney(a.amount)} />
          <KV label="Remaining" value={fmtMoney(remaining)} strong />
        </Card>
      </Section>
      <Section title="Expense Adjustment History">
        {linked.length ? (
          <ListCard>
            {linked.map((e) => (
              <ListItem
                key={e.id}
                icon="file-text"
                iconTone="info"
                title={`${e.code} · ${fmtMoney(e.amount)}`}
                subtitle={`${categoryOf(e.categoryId)?.name} · ${fmtDate(e.expenseDate)}`}
                right={<Badge {...CLAIM_STATUS[e.status]} />}
                onPress={() => navigation.navigate('ExpenseDetail', { id: e.id })}
              />
            ))}
          </ListCard>
        ) : (
          <Card>
            <T variant="caption">No expense adjustments linked yet</T>
          </Card>
        )}
      </Section>
    </Screen>
  );
}
