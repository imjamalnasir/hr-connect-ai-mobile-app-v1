import React, { useState } from 'react';
import { View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Avatar, Badge, Banner, Button, Card, Empty, Field, Input, KV, Row, Screen, Section, Sheet, T } from '../../components/ui';
import { AttachmentList } from '../../components/Attachments';
import { toast } from '../../components/feedback';
import { useApp } from '../../context/AppContext';
import { EXPENSE_CATEGORIES, LEAVE_TYPES } from '../../data/mock';
import { fmtDate, fmtMoney } from '../../lib/format';
import { useApprovalItems } from './ApprovalsScreen';
import type { AppStackParamList } from '../../navigation/types';

const REJECT_TITLE = { leave: 'Reject Leave Request', expense: 'Reject Expense Claim', advance: 'Reject Advance', loan: 'Reject Loan Request' } as const;

/** Review + decide — POST /{leave-requests|expenses|advances|loans}/:id/decision { decision, rejectionReason? } */
export default function ApprovalDetailScreen({ navigation, route }: NativeStackScreenProps<AppStackParamList, 'ApprovalDetail'>) {
  const { team, decide } = useApp();
  const { kind, id } = route.params;
  const item = useApprovalItems().find((i) => i.kind === kind && i.id === id);
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState('');
  const [err, setErr] = useState<string>();
  if (!item) return <Empty title="Request not found" />;

  const approve = () => {
    decide(kind, id, 'approve');
    toast('Request approved', `${item.employeeName} will be notified.`);
    navigation.goBack();
  };
  const reject = () => {
    if (!reason.trim()) return setErr(kind === 'leave' ? 'Rejection reason required' : 'Reason required');
    decide(kind, id, 'reject', reason.trim());
    setRejecting(false);
    toast('Request rejected', `${item.employeeName} will be notified.`, 'info');
    navigation.goBack();
  };

  let body: React.ReactNode = null;
  if (kind === 'leave') {
    const l = team.leaves.find((x) => x.id === id)!;
    body = (
      <>
        <Card>
          <KV label="Leave Type" value={LEAVE_TYPES.find((t) => t.id === l.leaveTypeId)?.name} />
          <KV label="From" value={fmtDate(l.startDate)} />
          <KV label="To" value={fmtDate(l.endDate)} />
          <KV label="Duration" value={`${l.days} day${l.days === 1 ? '' : 's'}`} strong />
        </Card>
        <Section title="Reason">
          <Card>
            <T>{l.reason}</T>
          </Card>
        </Section>
        <Section title="Attachments">
          <AttachmentList files={l.attachments} />
        </Section>
      </>
    );
  } else if (kind === 'expense') {
    const e = team.expenses.find((x) => x.id === id)!;
    body = (
      <>
        <Card>
          <KV label="Amount" value={fmtMoney(e.amount, e.currency)} strong />
          <KV label="Category" value={EXPENSE_CATEGORIES.find((c) => c.id === e.categoryId)?.name} />
          <KV label="Expense Date" value={fmtDate(e.expenseDate)} />
          <KV label="Settlement" value={e.settlement === 'advance' ? 'Advance adjustment' : 'Payroll reimbursement'} />
        </Card>
        <Section title="Description">
          <Card>
            <T>{e.description}</T>
          </Card>
        </Section>
        <Section title="Attachments">
          <AttachmentList files={e.attachments} />
        </Section>
      </>
    );
  } else if (kind === 'advance') {
    const a = team.advances.find((x) => x.id === id)!;
    body = (
      <>
        <Card>
          <KV label="Advance Name" value={a.name} />
          <KV label="Amount" value={fmtMoney(a.amount, a.currency)} strong />
          <KV label="Request Date" value={fmtDate(a.createdAt)} />
        </Card>
        <Section title="Purpose">
          <Card>
            <T>{a.purpose}</T>
          </Card>
        </Section>
      </>
    );
  } else {
    const l = team.loans.find((x) => x.id === id)!;
    body = (
      <>
        <Card>
          <KV label="Loan Amount" value={fmtMoney(l.principal)} strong />
          <KV label="Monthly EMI" value={fmtMoney(l.monthlyDeduction)} />
          <KV label="Tenure" value={`${l.schedule.filter((s) => s.installmentNumber > 0).length} months`} />
          <KV label="Repayment Ends" value={fmtDate(l.endDate)} />
        </Card>
        <Section title="Reason / Purpose">
          <Card>
            <T>{l.reason}</T>
          </Card>
        </Section>
      </>
    );
  }

  return (
    <Screen
      footer={
        item.pending ? (
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Button variant="outline" icon="x" title="Reject" onPress={() => setRejecting(true)} style={{ flex: 1 }} />
            <Button icon="check" title="Approve" onPress={approve} style={{ flex: 1 }} />
          </View>
        ) : undefined
      }
    >
      <Card>
        <Row gap={12}>
          <Avatar name={item.employeeName} size={46} />
          <View style={{ flex: 1 }}>
            <T variant="h3">{item.employeeName}</T>
            <T variant="caption">{item.title}</T>
          </View>
          <Badge {...item.status} />
        </Row>
      </Card>
      {body}
      {!item.pending ? <Banner tone={item.status.tone === 'danger' ? 'danger' : 'success'}>This request has already been decided.</Banner> : null}

      <Sheet visible={rejecting} onClose={() => setRejecting(false)} title={REJECT_TITLE[kind]}>
        <View style={{ paddingHorizontal: 16, gap: 14, paddingBottom: 12 }}>
          <T variant="caption">A rejection reason is required.</T>
          <Field label="Rejection reason" required error={err}>
            <Input value={reason} onChangeText={setReason} placeholder={kind === 'leave' ? 'Explain why this leave is rejected…' : 'Reason for rejection...'} multiline />
          </Field>
          <Row gap={10}>
            <Button variant="outline" title="Cancel" onPress={() => setRejecting(false)} style={{ flex: 1 }} />
            <Button variant="danger" title="Confirm Reject" onPress={reject} style={{ flex: 2 }} />
          </Row>
        </View>
      </Sheet>
    </Screen>
  );
}
