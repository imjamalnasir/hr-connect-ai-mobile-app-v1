import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { Badge, Button, Chips, Empty, ListCard, ListItem, ProgressBar, Screen, Segmented, T } from '../../components/ui';
import { useApp } from '../../context/AppContext';
import { useNav } from '../../navigation/useNav';
import { EXPENSE_CATEGORIES } from '../../data/mock';
import { ADVANCE_STATUS, CLAIM_STATUS } from '../../data/status';
import { fmtDate, fmtMoney } from '../../lib/format';
import type { TabParamList } from '../../navigation/types';
import type { Expense } from '../../data/types';

export const categoryOf = (id: string) => EXPENSE_CATEGORIES.find((c) => c.id === id);
export const expenseBadge = (x: Expense) =>
  x.status === 'approved' && x.settlement === 'payroll' ? { label: 'Awaiting Payroll', tone: 'info' as const } : CLAIM_STATUS[x.status];

/** "My Expenses" (ExpensesPage.tsx) and "My Advances" (AdvancesPage.tsx) in one tab. */
export default function ClaimsScreen({ route }: BottomTabScreenProps<TabParamList, 'Claims'>) {
  const nav = useNav();
  const { expenses, advances } = useApp();
  const [tab, setTab] = useState<'expenses' | 'advances'>(route.params?.tab ?? 'expenses');
  const [status, setStatus] = useState<string>('all');
  useEffect(() => {
    if (route.params?.tab) setTab(route.params.tab);
  }, [route.params?.tab]);

  const statusOptions = [
    { value: 'all', label: 'All Statuses' },
    { value: 'pending_approval', label: 'Pending' },
    { value: 'approved', label: 'Approved' },
    { value: 'rejected', label: 'Rejected' },
    { value: 'paid', label: 'Paid' },
    ...(tab === 'advances' ? [{ value: 'completed', label: 'Completed' }] : []),
  ];

  return (
    <Screen
      footer={
        tab === 'expenses' ? (
          <Button icon="plus" title="New Claim" onPress={() => nav.navigate('NewExpense')} />
        ) : (
          <Button icon="plus" title="Request Advance" onPress={() => nav.navigate('NewAdvance')} />
        )
      }
    >
      <Segmented
        value={tab}
        onChange={(v) => {
          setTab(v);
          setStatus('all');
        }}
        options={[
          { value: 'expenses', label: 'My Expenses' },
          { value: 'advances', label: 'My Advances' },
        ]}
      />
      <Chips value={status} onChange={setStatus} options={statusOptions} />

      {tab === 'expenses' ? (
        (() => {
          const list = expenses.filter((x) => status === 'all' || x.status === status);
          return list.length ? (
            <ListCard>
              {list.map((x) => {
                const cat = categoryOf(x.categoryId);
                return (
                  <ListItem
                    key={x.id}
                    icon={(cat?.icon as any) ?? 'file-text'}
                    iconTone="info"
                    title={`${fmtMoney(x.amount, x.currency)}`}
                    subtitle={`${x.code} · ${cat?.name} · ${fmtDate(x.expenseDate)}${x.settlement === 'advance' ? ' · Advance adjustment' : ''}`}
                    right={<Badge {...expenseBadge(x)} />}
                    onPress={() => nav.navigate('ExpenseDetail', { id: x.id })}
                  />
                );
              })}
            </ListCard>
          ) : (
            <Empty icon="file-text" title="No expense claims" message="Snap a receipt and submit a claim in seconds." action="New Claim" onAction={() => nav.navigate('NewExpense')} />
          );
        })()
      ) : (
        (() => {
          const list = advances.filter((x) => status === 'all' || x.status === status);
          return list.length ? (
            <ListCard>
              {list.map((a) => (
                <View key={a.id}>
                  <ListItem
                    icon="dollar-sign"
                    title={a.name}
                    subtitle={`${a.code} · ${fmtMoney(a.amount, a.currency)} · Remaining ${fmtMoney(a.amount - a.amountUsed)}`}
                    right={<Badge {...(a.status === 'paid' ? { label: 'Open For Adjustments', tone: 'primary' as const } : ADVANCE_STATUS[a.status])} />}
                    onPress={() => nav.navigate('AdvanceDetail', { id: a.id })}
                  />
                  {a.status === 'paid' || a.status === 'completed' ? (
                    <View style={{ paddingHorizontal: 16, paddingBottom: 12, marginTop: -4, gap: 4 }}>
                      <ProgressBar value={a.amountUsed / a.amount} />
                      <T variant="caption">{Math.round((a.amountUsed / a.amount) * 100)}% utilised</T>
                    </View>
                  ) : null}
                </View>
              ))}
            </ListCard>
          ) : (
            <Empty icon="dollar-sign" title="No advances" message="Request a cash advance against upcoming payroll." />
          );
        })()
      )}
    </Screen>
  );
}
