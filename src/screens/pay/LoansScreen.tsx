import React, { useState } from 'react';
import { Badge, Button, Chips, Empty, ListCard, ListItem, Screen } from '../../components/ui';
import { useApp } from '../../context/AppContext';
import { useNav } from '../../navigation/useNav';
import { LOAN_STATUS } from '../../data/status';
import { fmtMoney } from '../../lib/format';
import type { LoanStatus } from '../../data/types';

/** "My Loans" — GET /loans?scope=mine */
export default function LoansScreen() {
  const nav = useNav();
  const { loans } = useApp();
  const [status, setStatus] = useState<'all' | LoanStatus>('all');
  const list = loans.filter((l) => status === 'all' || l.status === status);
  return (
    <Screen footer={<Button icon="plus" title="New Loan" onPress={() => nav.navigate('ApplyLoan')} />}>
      <Chips
        value={status}
        onChange={setStatus}
        options={[
          { value: 'all', label: 'All Statuses' },
          { value: 'pending_approval', label: 'Pending' },
          { value: 'approved', label: 'Approved' },
          { value: 'active', label: 'Active' },
          { value: 'completed', label: 'Completed' },
        ]}
      />
      {list.length ? (
        <ListCard>
          {list.map((l) => (
            <ListItem
              key={l.id}
              icon="briefcase"
              title={`${l.code} · ${fmtMoney(l.principal)}`}
              subtitle={`Remaining ${fmtMoney(l.outstanding)} · EMI ${fmtMoney(l.monthlyDeduction)}`}
              right={<Badge {...LOAN_STATUS[l.status]} />}
              onPress={() => nav.navigate('LoanDetail', { id: l.id })}
            />
          ))}
        </ListCard>
      ) : (
        <Empty icon="briefcase" title="No loans yet" message="Apply for a long-term employee loan repaid through payroll." action="New Loan" onAction={() => nav.navigate('ApplyLoan')} />
      )}
    </Screen>
  );
}
