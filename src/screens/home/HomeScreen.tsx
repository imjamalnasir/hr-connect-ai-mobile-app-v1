import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Avatar, Card, IconButton, IconName, ListCard, ListItem, Row, Section, T } from '../../components/ui';
import { HRConnectMark } from '../../components/Logo';
import { useApp } from '../../context/AppContext';
import { useNav } from '../../navigation/useNav';
import { colors, fonts, toneColors, Tone } from '../../theme';
import { fmtMoney, fmtMonth, greeting } from '../../lib/format';
import { LEAVE_BALANCES, PAYSLIPS } from '../../data/mock';

/** Mirrors pages/dashboards/MeDashboard.tsx — GET /dashboard/overview?scope=me */
export default function HomeScreen() {
  const nav = useNav();
  const { employee, leaves, expenses, advances, loans, unreadCount, isApprover, pendingApprovals } = useApp();

  const leaveBalance = LEAVE_BALANCES.filter((b) => b.leaveTypeId !== 'lt-unpaid').reduce((s, b) => s + b.balance, 0);
  const latest = PAYSLIPS[0];
  const pendingExpenseAmt = expenses.filter((e) => e.status === 'pending_approval').reduce((s, e) => s + e.amount, 0);
  const pendingRequests =
    leaves.filter((l) => l.status === 'pending').length +
    expenses.filter((e) => e.status === 'pending_approval').length +
    advances.filter((a) => a.status === 'pending_approval').length +
    loans.filter((l) => l.status === 'pending_approval').length;

  const sum = (xs: { amount?: number; principal?: number }[]) => xs.reduce((s, x) => s + (x.amount ?? x.principal ?? 0), 0);
  const loanOutstanding = loans.filter((l) => l.status === 'active' || l.status === 'paused').reduce((s, l) => s + l.outstanding, 0);
  const advOutstanding = advances.filter((a) => a.status === 'paid').reduce((s, a) => s + (a.amount - a.amountUsed), 0);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
        {/* Header band */}
        <View style={{ backgroundColor: colors.primary, borderBottomLeftRadius: 28, borderBottomRightRadius: 28, paddingBottom: 72 }}>
          <SafeAreaView edges={['top']}>
            <Row style={{ paddingHorizontal: 16, paddingTop: 8, justifyContent: 'space-between' }}>
              <Row gap={10}>
                <HRConnectMark size={34} variant="brand" />
                <Text style={{ fontFamily: fonts.brand, fontSize: 17, color: colors.white }}>
                  HRConnect<Text style={{ color: colors.secondary }}>.AI</Text>
                </Text>
              </Row>
              <Row gap={4}>
                <IconButton name="bell" color={colors.white} badge={unreadCount} onPress={() => nav.navigate('Notifications')} />
                <Pressable onPress={() => nav.navigate('Profile')} accessibilityLabel="My profile">
                  <Avatar name={`${employee.firstName} ${employee.lastName}`} size={36} tone="neutral" />
                </Pressable>
              </Row>
            </Row>
            <View style={{ paddingHorizontal: 16, paddingTop: 20, gap: 4 }}>
              <Text style={{ color: colors.secondary, fontFamily: fonts.regular, fontSize: 14 }}>{greeting()},</Text>
              <Text style={{ color: colors.white, fontFamily: fonts.bold, fontSize: 26, letterSpacing: -0.5 }}>{employee.firstName} 👋</Text>
              <Text style={{ color: colors.secondary, fontFamily: fonts.regular, fontSize: 13 }}>
                {employee.designation} · {employee.department}
              </Text>
            </View>
          </SafeAreaView>
        </View>

        <View style={{ paddingHorizontal: 16, marginTop: -52, gap: 18 }}>
          {/* KPI cards */}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
            <Kpi icon="calendar" label="Leave Balance" value={`${leaveBalance.toFixed(1)} days`} onPress={() => nav.navigate('Tabs', { screen: 'Leave', params: { view: 'balances' } })} />
            <Kpi icon="credit-card" label="Latest Net Pay" value={fmtMoney(latest.net, latest.currency)} hint={fmtMonth(latest.month, latest.year)} onPress={() => nav.navigate('PayslipDetail', { id: latest.id })} />
            <Kpi icon="file-text" label="Pending Expenses" value={fmtMoney(pendingExpenseAmt)} onPress={() => nav.navigate('Tabs', { screen: 'Claims', params: { tab: 'expenses' } })} />
            <Kpi icon="clock" label="Pending Requests" value={String(pendingRequests)} onPress={() => nav.navigate('Tabs', { screen: 'Leave' })} />
          </View>

          {isApprover && pendingApprovals > 0 ? (
            <Card onPress={() => nav.navigate('Approvals')} style={{ backgroundColor: colors.primarySoft, borderColor: colors.secondary }}>
              <Row gap={12}>
                <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' }}>
                  <Feather name="check-square" size={19} color={colors.white} />
                </View>
                <View style={{ flex: 1 }}>
                  <T variant="title">{pendingApprovals} requests need your decision</T>
                  <T variant="caption">Leave, expense, advance and loan approvals</T>
                </View>
                <Feather name="chevron-right" size={20} color={colors.primary} />
              </Row>
            </Card>
          ) : null}

          {/* Quick actions */}
          <Section title="Quick Actions">
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Quick icon="sun" label="Apply Leave" onPress={() => nav.navigate('ApplyLeave')} />
              <Quick icon="file-plus" label="Submit Expense" onPress={() => nav.navigate('NewExpense')} />
              <Quick icon="dollar-sign" label="Request Advance" onPress={() => nav.navigate('NewAdvance')} />
              <Quick icon="briefcase" label="Apply for Loan" onPress={() => nav.navigate('ApplyLoan')} />
            </View>
          </Section>

          {/* Status cards */}
          <Section title="My Money">
            <ListCard>
              <StatusRow
                icon="file-text"
                title="Expenses"
                parts={[
                  ['Approved', fmtMoney(sum(expenses.filter((e) => e.status === 'approved' || e.status === 'paid')))],
                  ['Pending', fmtMoney(pendingExpenseAmt)],
                ]}
                onPress={() => nav.navigate('Tabs', { screen: 'Claims', params: { tab: 'expenses' } })}
              />
              <StatusRow
                icon="briefcase"
                title="Loans"
                parts={[
                  ['Outstanding', fmtMoney(loanOutstanding)],
                  ['Pending', fmtMoney(sum(loans.filter((l) => l.status === 'pending_approval')))],
                ]}
                onPress={() => nav.navigate('Loans')}
              />
              <StatusRow
                icon="dollar-sign"
                title="Advances"
                parts={[
                  ['Outstanding', fmtMoney(advOutstanding)],
                  ['Pending', fmtMoney(sum(advances.filter((a) => a.status === 'pending_approval')))],
                ]}
                onPress={() => nav.navigate('Tabs', { screen: 'Claims', params: { tab: 'advances' } })}
              />
            </ListCard>
          </Section>

          <Section title="Last 5 Months Payslips" action="View all" onAction={() => nav.navigate('Tabs', { screen: 'Pay' })}>
            <ListCard>
              {PAYSLIPS.slice(0, 5).map((p) => (
                <ListItem
                  key={p.id}
                  icon="file"
                  title={fmtMonth(p.month, p.year)}
                  subtitle={p.setupName}
                  right={<T variant="title">{fmtMoney(p.net, p.currency)}</T>}
                  onPress={() => nav.navigate('PayslipDetail', { id: p.id })}
                />
              ))}
            </ListCard>
          </Section>

          <Section title="Shortcuts">
            <ListCard>
              <ListItem icon="credit-card" iconTone="info" title="My ID Card" subtitle={employee.employeeCode} onPress={() => nav.navigate('IdCard')} />
              <ListItem icon="monitor" iconTone="neutral" title="My Assets" onPress={() => nav.navigate('MyAssets')} />
              <ListItem icon="book-open" iconTone="warning" title="Company Policies" onPress={() => nav.navigate('Policies')} />
            </ListCard>
          </Section>
        </View>
      </ScrollView>
    </View>
  );
}

function Kpi({ icon, label, value, hint, onPress }: { icon: IconName; label: string; value: string; hint?: string; onPress: () => void }) {
  return (
    <Card onPress={onPress} style={{ width: '48.5%', flexGrow: 1, padding: 14, gap: 10 }}>
      <View style={{ width: 32, height: 32, borderRadius: 10, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
        <Feather name={icon} size={16} color={colors.primary} />
      </View>
      <View style={{ gap: 2 }}>
        <T variant="caption">{label}</T>
        <T variant="h3" numberOfLines={1} style={{ fontSize: 16 }}>
          {value}
        </T>
        {hint ? <T variant="caption">{hint}</T> : null}
      </View>
    </Card>
  );
}

function Quick({ icon, label, onPress }: { icon: IconName; label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => ({ flex: 1, alignItems: 'center', gap: 8, opacity: pressed ? 0.7 : 1 })} accessibilityRole="button">
      <View style={{ width: 54, height: 54, borderRadius: 18, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' }}>
        <Feather name={icon} size={22} color={colors.primary} />
      </View>
      <Text style={{ fontFamily: fonts.medium, fontSize: 11.5, color: colors.foreground, textAlign: 'center' }} numberOfLines={2}>
        {label}
      </Text>
    </Pressable>
  );
}

function StatusRow({ icon, title, parts, onPress }: { icon: IconName; title: string; parts: [string, string][]; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => ({ padding: 14, gap: 10, backgroundColor: pressed ? colors.muted : colors.card })}>
      <Row style={{ justifyContent: 'space-between' }}>
        <Row gap={10}>
          <Feather name={icon} size={16} color={colors.primary} />
          <T variant="title">{title}</T>
        </Row>
        <Text style={{ fontFamily: fonts.semibold, color: colors.primary, fontSize: 12.5 }}>View {title.toLowerCase()} →</Text>
      </Row>
      <Row gap={10}>
        {parts.map(([k, v], i) => {
          const tone: Tone = k === 'Pending' ? 'warning' : k === 'Outstanding' ? 'primary' : 'success';
          return (
            <View key={k} style={{ flex: 1, backgroundColor: toneColors[tone].bg, borderRadius: 10, padding: 10 }}>
              <Text style={{ fontFamily: fonts.medium, fontSize: 11.5, color: toneColors[tone].fg }}>{k}</Text>
              <Text style={{ fontFamily: fonts.semibold, fontSize: 14, color: colors.foreground, marginTop: 2 }} numberOfLines={1}>
                {v}
              </Text>
            </View>
          );
        })}
      </Row>
    </Pressable>
  );
}

