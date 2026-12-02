import React, { useState } from 'react';
import { View } from 'react-native';
import { Avatar, Badge, Button, Card, KV, Row, Screen, Section, Segmented, T, Divider } from '../../components/ui';
import { useApp } from '../../context/AppContext';
import { useNav } from '../../navigation/useNav';
import { colors } from '../../theme';
import { fmtDate } from '../../lib/format';

type Tab = 'personal' | 'compensation' | 'bank' | 'documents';

function tenure(joined: string) {
  const ms = Date.now() - new Date(joined).getTime();
  const months = Math.floor(ms / (30.44 * 86400000));
  return `${Math.floor(months / 12)}y ${months % 12}m`;
}

/** Mirrors MyProfilePage.tsx + components/profile/PersonalTab.tsx (GET /employees/:id). */
export default function ProfileScreen() {
  const nav = useNav();
  const { employee: e, session } = useApp();
  const [tab, setTab] = useState<Tab>('personal');
  const name = `${e.firstName} ${e.lastName}`;

  return (
    <Screen>
      <Card style={{ alignItems: 'center', gap: 8, paddingVertical: 22 }}>
        <Avatar name={name} size={76} />
        <T variant="h2">{name}</T>
        <T variant="caption">
          {e.designation} · {e.department}
        </T>
        <Row gap={6}>
          <Badge label={e.employeeCode} tone="primary" />
          <Badge label={e.status === 'active' ? 'Active' : e.status} tone="success" />
        </Row>
      </Card>

      <Section title="Employment Details">
        <Card>
          <KV label="Employee Code" value={e.employeeCode} />
          <KV label="Department" value={e.department} />
          <KV label="Division" value={e.division} />
          <KV label="Work Location" value={e.workLocation} />
          <KV label="Role" value={session?.user.roles.map((r) => r.toUpperCase()).join(', ')} />
          <KV label="Type of hire" value={e.typeOfHire} />
          <KV label="Joining date" value={fmtDate(e.joiningDate)} />
          <KV label="Tenure" value={tenure(e.joiningDate)} />
        </Card>
      </Section>

      <Section title="Reporting line">
        <Card>
          <Row gap={12}>
            <Avatar name={e.reportsTo.name} size={40} tone="info" />
            <View style={{ flex: 1 }}>
              <T variant="title">{e.reportsTo.name}</T>
              <T variant="caption">{e.reportsTo.designation}</T>
            </View>
            <Badge label="Manager" tone="info" />
          </Row>
        </Card>
      </Section>

      <Segmented
        value={tab}
        onChange={setTab}
        options={[
          { value: 'personal', label: 'Personal' },
          { value: 'compensation', label: 'Pay' },
          { value: 'bank', label: 'Bank Info' },
          { value: 'documents', label: 'Docs' },
        ]}
      />

      {tab === 'personal' ? (
        <>
          <Section title="Personal information">
            <Card>
              <KV label="First name" value={e.firstName} />
              <KV label="Last name" value={e.lastName} />
              <KV label="Date of birth" value={fmtDate(e.dateOfBirth)} />
              <KV label="Gender" value={e.gender} />
              <KV label="Marital status" value={e.maritalStatus} />
              <KV label="Nationality" value={e.nationality} />
            </Card>
            <T variant="caption">Personal information is maintained by HR. Raise a support ticket to request a change.</T>
          </Section>
          <Section title="Contact details" action="Edit contacts" onAction={() => nav.navigate('EditContact')}>
            <Card>
              <KV label="Work email" value={e.workEmail} />
              <KV label="Personal email" value={e.personalEmail} />
              <KV label="Phone number" value={e.personalPhone} />
            </Card>
          </Section>
          <Section title="Residence address">
            <Card>
              <T variant="body">
                {[e.address.line1, e.address.line2, `${e.address.city}${e.address.state ? ', ' + e.address.state : ''}`, `${e.address.country} ${e.address.postalCode ?? ''}`]
                  .filter(Boolean)
                  .join('\n')}
              </T>
            </Card>
          </Section>
          <Section title="Emergency contact">
            <Card>
              <KV label="Name" value={e.emergencyContact.name} />
              <KV label="Relationship" value={e.emergencyContact.relationship} />
              <KV label="Phone" value={e.emergencyContact.phone} />
              <KV label="Email" value={e.emergencyContact.email} />
            </Card>
          </Section>
          <Section title="Education">
            <Card style={{ gap: 10 }}>
              {e.education.map((ed, i) => (
                <View key={ed.id} style={{ gap: 2 }}>
                  {i > 0 ? <Divider /> : null}
                  <T variant="title" style={{ marginTop: i ? 10 : 0 }}>
                    {ed.degree}, {ed.fieldOfStudy}
                  </T>
                  <T variant="caption">
                    {ed.institution} · {ed.year}
                  </T>
                </View>
              ))}
            </Card>
          </Section>
          <Section title="Dependents">
            <Card>
              {e.dependants.length ? (
                e.dependants.map((d) => <KV key={d.id} label={`${d.fullName} (${d.relationship})`} value={fmtDate(d.dateOfBirth)} />)
              ) : (
                <T variant="caption">No dependents added.</T>
              )}
            </Card>
          </Section>
        </>
      ) : null}

      {tab === 'compensation' ? (
        <Section title="Compensation Information">
          <Card>
            <KV label="Pay currency" value={e.payCurrency} />
            <KV label="Basic Salary" value="SAR 14,000.00" />
            <KV label="Housing Allowance" value="SAR 3,500.00" />
            <KV label="Transport Allowance" value="SAR 1,000.00" />
            <Divider />
            <KV label="Monthly gross" value="SAR 18,500.00" strong />
          </Card>
          <T variant="caption">Read-only. Compensation history is managed by HR.</T>
        </Section>
      ) : null}

      {tab === 'bank' ? (
        <Section title="Bank Account Details">
          <Card>
            <Row style={{ justifyContent: 'flex-end', marginBottom: 4 }}>
              <Badge label={e.bank.verified ? 'Verified' : 'Unverified'} tone={e.bank.verified ? 'success' : 'warning'} />
            </Row>
            <KV label="Bank name" value={e.bank.bankName} />
            <KV label="Beneficiary name" value={e.bank.beneficiaryName} />
            <KV label="IBAN / Account number" value={e.bank.iban} />
            <KV label="SWIFT" value={e.bank.swift} />
            <KV label="Currency" value={e.bank.currency} />
            <KV label="Bank country" value={e.bank.country} />
          </Card>
          <T variant="caption">Changing bank details resets verification until HR re-verifies the account.</T>
        </Section>
      ) : null}

      {tab === 'documents' ? (
        <Section title="Documents">
          <Card style={{ gap: 4 }}>
            <KV label="Passport.pdf" value="Uploaded by HR" />
            <KV label="Offer-letter.pdf" value="Uploaded by HR" />
            <KV label="Degree-certificate.pdf" value="Uploaded by you" />
          </Card>
          <Button variant="secondary" icon="upload" title="Upload document" />
        </Section>
      ) : null}

      <View style={{ height: 8, backgroundColor: colors.background }} />
    </Screen>
  );
}
