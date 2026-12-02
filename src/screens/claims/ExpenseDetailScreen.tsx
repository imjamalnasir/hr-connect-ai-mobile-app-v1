import React from 'react';
import { View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Badge, Banner, Button, Card, Empty, KV, Row, Screen, Section, T } from '../../components/ui';
import { AttachmentList } from '../../components/Attachments';
import { confirm, toast } from '../../components/feedback';
import { useApp } from '../../context/AppContext';
import { colors } from '../../theme';
import { fmtDate, fmtMoney } from '../../lib/format';
import { categoryOf, expenseBadge } from './ClaimsScreen';
import type { AppStackParamList } from '../../navigation/types';

/** Expense detail — GET /expenses/:id, DELETE, POST /expenses/:id/resubmit */
export default function ExpenseDetailScreen({ navigation, route }: NativeStackScreenProps<AppStackParamList, 'ExpenseDetail'>) {
  const { expenses, advances, deleteExpense, resubmitExpense } = useApp();
  const x = expenses.find((e) => e.id === route.params.id);
  if (!x) return <Empty title="Expense not found" />;
  const adv = advances.find((a) => a.id === x.advanceId);

  const remove = async () => {
    if (!(await confirm('Delete Expense Claim', 'This action cannot be undone. Are you sure?'))) return;
    deleteExpense(x.id);
    toast('Expense claim deleted');
    navigation.goBack();
  };

  return (
    <Screen
      footer={
        x.status === 'pending_approval' ? (
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Button variant="outline" icon="trash-2" title="Delete" onPress={remove} style={{ flex: 1 }} />
            <Button icon="edit-2" title="Edit" onPress={() => navigation.navigate('NewExpense', { id: x.id })} style={{ flex: 1 }} />
          </View>
        ) : x.status === 'rejected' ? (
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Button variant="outline" icon="edit-2" title="Edit" onPress={() => navigation.navigate('NewExpense', { id: x.id })} style={{ flex: 1 }} />
            <Button
              icon="refresh-cw"
              title="Resubmit for Approval"
              onPress={() => {
                resubmitExpense(x.id);
                toast('Expense resubmitted');
              }}
              style={{ flex: 2 }}
            />
          </View>
        ) : undefined
      }
    >
      <Card style={{ gap: 10 }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <T variant="caption">{x.code}</T>
          <Badge {...expenseBadge(x)} />
        </Row>
        <T variant="h1">{fmtMoney(x.amount, x.currency)}</T>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {[
            ['Category', categoryOf(x.categoryId)?.name ?? '—'],
            ['Expense Date', fmtDate(x.expenseDate)],
            ['Submitted', fmtDate(x.createdAt)],
            ['Settlement', x.settlement === 'advance' ? 'Advance adjustment' : 'Payroll reimbursement'],
          ].map(([k, v]) => (
            <View key={k} style={{ width: '48%', flexGrow: 1, backgroundColor: colors.muted, borderRadius: 10, padding: 10 }}>
              <T variant="caption">{k}</T>
              <T variant="title" numberOfLines={1}>
                {v}
              </T>
            </View>
          ))}
        </View>
      </Card>
      {x.status === 'rejected' && x.rejectionReason ? (
        <Banner tone="danger" icon="x-circle">
          Rejection reason: {x.rejectionReason}
        </Banner>
      ) : null}
      <Section title="Description">
        <Card>
          <T>{x.description}</T>
        </Card>
      </Section>
      <Section title="Settlement">
        <Card>
          <KV label="Linked Advance" value={adv ? `${adv.code} — ${adv.name}` : '—'} />
          <KV label="Payroll Run" value={x.payrollRun} />
          <KV label="Paid At" value={x.paidAt ? fmtDate(x.paidAt) : '—'} />
        </Card>
      </Section>
      <Section title="Attachments">
        <AttachmentList files={x.attachments} />
      </Section>
    </Screen>
  );
}
