import React from 'react';
import { Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Badge, Card, ListCard, ListItem, Row, Screen, Section, T } from '../../components/ui';
import { useApp } from '../../context/AppContext';
import { useNav } from '../../navigation/useNav';
import { PAYSLIPS } from '../../data/mock';
import { LOAN_STATUS } from '../../data/status';
import { colors, fonts } from '../../theme';
import { fmtMoney, fmtMonth } from '../../lib/format';

/** "My Payslips" (PayslipsPage.tsx, GET /payslips/mine) + entry to "My Loans". */
export default function PayScreen() {
  const nav = useNav();
  const { loans } = useApp();
  const latest = PAYSLIPS[0];
  const activeLoan = loans.find((l) => l.status === 'active');

  return (
    <Screen>
      <Card onPress={() => nav.navigate('PayslipDetail', { id: latest.id })} style={{ backgroundColor: colors.primary, borderColor: colors.primary, gap: 12 }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <Text style={{ color: colors.secondary, fontFamily: fonts.medium, fontSize: 13 }}>Latest Net Pay · {fmtMonth(latest.month, latest.year)}</Text>
          <Feather name="arrow-up-right" size={18} color={colors.secondary} />
        </Row>
        <Text style={{ color: colors.white, fontFamily: fonts.bold, fontSize: 30, letterSpacing: -0.6 }}>{fmtMoney(latest.net, latest.currency)}</Text>
        <Row gap={10}>
          <Mini label="Gross" value={fmtMoney(latest.gross)} />
          <Mini label="Deductions" value={fmtMoney(latest.totalDeductions)} />
        </Row>
      </Card>

      <Section title="My Loans" action="View all" onAction={() => nav.navigate('Loans')}>
        <ListCard>
          {activeLoan ? (
            <ListItem
              icon="briefcase"
              title={`Loan ${activeLoan.code}`}
              subtitle={`${fmtMoney(activeLoan.outstanding)} left · EMI ${fmtMoney(activeLoan.monthlyDeduction)}`}
              right={<Badge {...LOAN_STATUS[activeLoan.status]} />}
              onPress={() => nav.navigate('LoanDetail', { id: activeLoan.id })}
            />
          ) : null}
          <ListItem icon="plus" iconTone="neutral" title="Apply for Loan" subtitle="Long-term employee loan" onPress={() => nav.navigate('ApplyLoan')} />
        </ListCard>
      </Section>

      <Section title="Payroll history">
        <ListCard>
          {PAYSLIPS.map((p) => (
            <ListItem
              key={p.id}
              icon="file-text"
              title={fmtMonth(p.month, p.year)}
              subtitle={`${p.setupName} · Gross ${fmtMoney(p.gross)}`}
              right={
                <View style={{ alignItems: 'flex-end' }}>
                  <T variant="title">{fmtMoney(p.net)}</T>
                  <T variant="caption">Net</T>
                </View>
              }
              onPress={() => nav.navigate('PayslipDetail', { id: p.id })}
            />
          ))}
        </ListCard>
      </Section>
    </Screen>
  );
}

function Mini({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flex: 1, backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: 10, padding: 10 }}>
      <Text style={{ color: colors.secondary, fontFamily: fonts.regular, fontSize: 11.5 }}>{label}</Text>
      <Text style={{ color: colors.white, fontFamily: fonts.semibold, fontSize: 14, marginTop: 2 }}>{value}</Text>
    </View>
  );
}
