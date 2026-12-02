import React from 'react';
import { View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Badge, Banner, Button, Card, Divider, Empty, KV, ProgressBar, Row, Screen, Section, T } from '../../components/ui';
import { confirm, toast } from '../../components/feedback';
import { useApp } from '../../context/AppContext';
import { INSTALLMENT_STATUS, LOAN_STATUS } from '../../data/status';
import { colors } from '../../theme';
import { fmtDate, fmtMoney } from '../../lib/format';
import type { AppStackParamList } from '../../navigation/types';

const monthLabel = (iso: string) => new Date(iso + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', year: 'numeric' });

/** Loan detail — GET /loans/:id (repaymentSchedule, transactions, scheduleSummary) */
export default function LoanDetailScreen({ navigation, route }: NativeStackScreenProps<AppStackParamList, 'LoanDetail'>) {
  const { loans, deleteLoan } = useApp();
  const l = loans.find((x) => x.id === route.params.id);
  if (!l) return <Empty title="Loan not found" />;
  const paid = l.principal - l.outstanding;
  const monthsLeft = l.schedule.filter((s) => s.status === 'pending').length;

  const remove = async () => {
    if (!(await confirm('Delete Loan Application', 'This action cannot be undone. Are you sure?'))) return;
    deleteLoan(l.id);
    toast('Loan application deleted');
    navigation.goBack();
  };

  return (
    <Screen
      footer={
        l.status === 'pending_approval' ? (
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Button variant="outline" icon="trash-2" title="Delete" onPress={remove} style={{ flex: 1 }} />
            <Button icon="edit-2" title="Edit" onPress={() => navigation.navigate('ApplyLoan', { id: l.id })} style={{ flex: 1 }} />
          </View>
        ) : l.status === 'rejected' ? (
          <Button icon="refresh-cw" title="Resubmit for Approval" onPress={() => navigation.navigate('ApplyLoan', { id: l.id })} />
        ) : undefined
      }
    >
      <Card style={{ gap: 12 }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <T variant="h2">{l.code}</T>
          <Badge {...LOAN_STATUS[l.status]} />
        </Row>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          <Tile label="Loan Amount" value={fmtMoney(l.principal)} />
          <Tile label="Outstanding" value={fmtMoney(l.outstanding)} />
          <Tile label="Amount Paid" value={fmtMoney(paid)} />
          <Tile label="Monthly EMI" value={fmtMoney(l.monthlyDeduction)} />
        </View>
        <ProgressBar value={paid / l.principal} />
        <T variant="caption">{monthsLeft} months left · ends {fmtDate(l.endDate)}</T>
      </Card>

      {l.rejectionReason ? (
        <Banner tone="danger" icon="x-circle">
          Rejection reason: {l.rejectionReason}
        </Banner>
      ) : null}

      <Section title="Loan Overview">
        <Card>
          <KV label="Start" value={fmtDate(l.startDate)} />
          <KV label="End" value={fmtDate(l.endDate)} />
          <KV label="Reason / Purpose" value={l.reason} />
          <KV label="Submitted" value={fmtDate(l.createdAt)} />
        </Card>
      </Section>

      <Section title="Repayment Schedule">
        <Card style={{ padding: 0 }}>
          <Row style={{ paddingHorizontal: 14, paddingVertical: 10, backgroundColor: colors.muted, borderTopLeftRadius: 14, borderTopRightRadius: 14 }}>
            <T variant="label" style={{ width: 26 }}>#</T>
            <T variant="label" style={{ flex: 1 }}>Due Month</T>
            <T variant="label" style={{ flex: 1, textAlign: 'right' }}>EMI Amount</T>
            <T variant="label" style={{ width: 92, textAlign: 'right' }}>Status</T>
          </Row>
          {l.schedule.map((s, i) => (
            <View key={s.installmentNumber}>
              {i > 0 ? <Divider /> : null}
              <Row style={{ paddingHorizontal: 14, paddingVertical: 10 }}>
                <T variant="caption" style={{ width: 26 }}>
                  {s.installmentNumber || '—'}
                </T>
                <View style={{ flex: 1 }}>
                  <T variant="body">{monthLabel(s.dueDate)}</T>
                  <T variant="caption">Balance {fmtMoney(s.balanceAfter)}</T>
                </View>
                <T variant="body" style={{ flex: 1, textAlign: 'right' }}>
                  {fmtMoney(s.amount)}
                </T>
                <View style={{ width: 92, alignItems: 'flex-end' }}>
                  <Badge {...INSTALLMENT_STATUS[s.status]} />
                </View>
              </Row>
            </View>
          ))}
        </Card>
      </Section>

      <Section title="Loan History">
        <Card>
          {l.history.map((h, i) => (
            <KV key={i} label={h.month} value={h.note} />
          ))}
        </Card>
      </Section>
    </Screen>
  );
}

function Tile({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ width: '48%', flexGrow: 1, backgroundColor: colors.muted, borderRadius: 10, padding: 10 }}>
      <T variant="caption">{label}</T>
      <T variant="title">{value}</T>
    </View>
  );
}
