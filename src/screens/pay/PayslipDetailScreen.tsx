import React from 'react';
import { Platform, Share, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Button, Card, Divider, Empty, KV, Row, Screen, Section, T } from '../../components/ui';
import { HRConnectMark } from '../../components/Logo';
import { toast } from '../../components/feedback';
import { useApp } from '../../context/AppContext';
import { PAYSLIPS } from '../../data/mock';
import { colors, fonts } from '../../theme';
import { fmtDate, fmtMoney, fmtMonth } from '../../lib/format';
import type { AppStackParamList } from '../../navigation/types';

const ONES = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
function words(n: number): string {
  if (n < 20) return ONES[n];
  if (n < 100) return `${TENS[Math.floor(n / 10)]}${n % 10 ? ' ' + ONES[n % 10] : ''}`;
  if (n < 1000) return `${ONES[Math.floor(n / 100)]} Hundred${n % 100 ? ' ' + words(n % 100) : ''}`;
  return `${words(Math.floor(n / 1000))} Thousand${n % 1000 ? ' ' + words(n % 1000) : ''}`;
}

/** Payslip document — GET /payslips/mine/:id, laid out like components/payroll/PayslipDocument.tsx */
export default function PayslipDetailScreen({ route }: NativeStackScreenProps<AppStackParamList, 'PayslipDetail'>) {
  const { employee: e } = useApp();
  const p = PAYSLIPS.find((x) => x.id === route.params.id);
  if (!p) return <Empty title="Payslip not found" />;

  const download = async () => {
    if (Platform.OS === 'web') {
      window.print();
      return;
    }
    await Share.share({ title: `Payslip ${p.payslipNumber}`, message: `Payslip ${fmtMonth(p.month, p.year)} — Net ${fmtMoney(p.net, p.currency)}` });
    toast('Payslip shared');
  };

  return (
    <Screen footer={<Button icon="download" title="Download" onPress={download} />}>
      <Card style={{ gap: 4 }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <View>
            <T variant="caption">Payslip For the Month</T>
            <T variant="h2">{fmtMonth(p.month, p.year)}</T>
          </View>
          <HRConnectMark size={40} />
        </Row>
        <T variant="caption">
          Pay Period: 01 – {new Date(p.year, p.month, 0).getDate()} {fmtMonth(p.month, p.year)}
        </T>
        <View style={{ marginTop: 12, backgroundColor: colors.primarySoft, borderRadius: 12, padding: 14 }}>
          <Text style={{ fontFamily: fonts.medium, color: colors.primary, fontSize: 12.5 }}>Total Net Payable</Text>
          <Text style={{ fontFamily: fonts.bold, color: colors.foreground, fontSize: 26, letterSpacing: -0.5 }}>{fmtMoney(p.net, p.currency)}</Text>
          <Text style={{ fontFamily: fonts.regular, color: colors.mutedForeground, fontSize: 12 }}>
            Amount In Words: {p.currency} {words(Math.floor(p.net))} Only
          </Text>
        </View>
      </Card>

      <Section title="Employee Summary">
        <Card>
          <KV label="Employee Name" value={`${e.firstName} ${e.lastName}`} />
          <KV label="Designation" value={e.designation} />
          <KV label="Employee Code" value={e.employeeCode} />
          <KV label="Department" value={e.department} />
          <KV label="Date of Joining" value={fmtDate(e.joiningDate)} />
          <KV label="Bank Name" value={e.bank.bankName} />
          <KV label="Account No." value={`•••• ${e.bank.iban.slice(-4)}`} />
        </Card>
      </Section>

      <Section title="Earnings">
        <Card>
          {p.earnings.map((x) => (
            <KV key={x.name} label={x.name} value={fmtMoney(x.amount)} />
          ))}
          <Divider />
          <KV label="Total Earnings" value={fmtMoney(p.gross)} strong />
        </Card>
      </Section>

      <Section title="Deductions">
        <Card>
          {p.deductions.length ? p.deductions.map((x) => <KV key={x.name} label={x.name} value={fmtMoney(x.amount)} />) : <T variant="caption">No deductions</T>}
          <Divider />
          <KV label="Total Deductions" value={fmtMoney(p.totalDeductions)} strong />
        </Card>
      </Section>

      <Card>
        <KV label="Gross Salary" value={fmtMoney(p.gross)} />
        <KV label="One-off Adjustments" value={fmtMoney(p.adjustments)} />
        <KV label="Total Net Payable" value={fmtMoney(p.net)} strong />
      </Card>
      <T variant="caption" center>
        Payslip No {p.payslipNumber} · Payroll Group {p.setupName} · Generated on {fmtDate(p.generatedOn)}
      </T>
    </Screen>
  );
}
