import React, { useState } from 'react';
import { Badge, Banner, Chips, Empty, ListCard, ListItem, Screen } from '../../components/ui';
import { useApp } from '../../context/AppContext';
import { useNav } from '../../navigation/useNav';
import { LEAVE_TYPES } from '../../data/mock';
import { ADVANCE_STATUS, CLAIM_STATUS, LEAVE_STATUS, LOAN_STATUS } from '../../data/status';
import { fmtDate, fmtMoney, fmtRelative } from '../../lib/format';
import type { ApprovalKind } from '../../data/types';
import type { Tone } from '../../theme';

export type ApprovalItem = {
  kind: ApprovalKind;
  id: string;
  employeeName: string;
  title: string;
  subtitle: string;
  pending: boolean;
  status: { label: string; tone: Tone };
  createdAt: string;
};

export function useApprovalItems(): ApprovalItem[] {
  const { team } = useApp();
  return [
    ...team.leaves.map((l) => ({
      kind: 'leave' as const,
      id: l.id,
      employeeName: l.employeeName,
      title: `${LEAVE_TYPES.find((t) => t.id === l.leaveTypeId)?.name} · ${l.days} day${l.days === 1 ? '' : 's'}`,
      subtitle: `${fmtDate(l.startDate)} – ${fmtDate(l.endDate)}`,
      pending: l.status === 'pending',
      status: LEAVE_STATUS[l.status],
      createdAt: l.createdAt,
    })),
    ...team.expenses.map((e) => ({
      kind: 'expense' as const,
      id: e.id,
      employeeName: e.employeeName,
      title: `Expense ${e.code} · ${fmtMoney(e.amount, e.currency)}`,
      subtitle: e.description,
      pending: e.status === 'pending_approval',
      status: CLAIM_STATUS[e.status],
      createdAt: e.createdAt,
    })),
    ...team.advances.map((a) => ({
      kind: 'advance' as const,
      id: a.id,
      employeeName: a.employeeName,
      title: `Advance ${a.code} · ${fmtMoney(a.amount, a.currency)}`,
      subtitle: a.name,
      pending: a.status === 'pending_approval',
      status: ADVANCE_STATUS[a.status],
      createdAt: a.createdAt,
    })),
    ...team.loans.map((l) => ({
      kind: 'loan' as const,
      id: l.id,
      employeeName: l.employeeName,
      title: `Loan ${l.code} · ${fmtMoney(l.principal)}`,
      subtitle: `EMI ${fmtMoney(l.monthlyDeduction)} · ${l.reason}`,
      pending: l.status === 'pending_approval',
      status: LOAN_STATUS[l.status],
      createdAt: l.createdAt,
    })),
  ].sort((a, b) => a.createdAt.localeCompare(b.createdAt)); // oldest first, like the web approval queues
}

/**
 * Manager / HR approvals. The web app has no single pending-approvals endpoint; each list is
 * queried with scope=all&status=pending(_approval) and decided via POST /<module>/:id/decision.
 */
export default function ApprovalsScreen() {
  const nav = useNav();
  const items = useApprovalItems();
  const [kind, setKind] = useState<'all' | ApprovalKind>('all');
  const [state, setState] = useState<'pending' | 'decided'>('pending');
  const list = items.filter((i) => (kind === 'all' || i.kind === kind) && (state === 'pending' ? i.pending : !i.pending));
  const count = (k: ApprovalKind) => items.filter((i) => i.kind === k && i.pending).length;

  return (
    <Screen>
      <Chips
        value={state}
        onChange={setState}
        options={[
          { value: 'pending', label: `Pending (${items.filter((i) => i.pending).length})` },
          { value: 'decided', label: 'Decided' },
        ]}
      />
      <Chips
        value={kind}
        onChange={setKind}
        options={[
          { value: 'all', label: 'All' },
          { value: 'leave', label: `Leave (${count('leave')})` },
          { value: 'expense', label: `Expenses (${count('expense')})` },
          { value: 'advance', label: `Advances (${count('advance')})` },
          { value: 'loan', label: `Loans (${count('loan')})` },
        ]}
      />
      {list.length ? (
        <ListCard>
          {list.map((i) => (
            <ListItem
              key={i.kind + i.id}
              title={i.employeeName}
              subtitle={`${i.title}\n${i.subtitle} · ${fmtRelative(i.createdAt)}`}
              right={<Badge {...i.status} />}
              onPress={() => nav.navigate('ApprovalDetail', { kind: i.kind, id: i.id })}
              icon={undefined}
            />
          ))}
        </ListCard>
      ) : (
        <Empty icon="check-circle" title={state === 'pending' ? 'All caught up' : 'Nothing decided yet'} message={state === 'pending' ? 'No requests are waiting for your decision.' : undefined} />
      )}
      <Banner>Single-step approvals, as in the web app. Who can approve is decided by your permissions.</Banner>
    </Screen>
  );
}

