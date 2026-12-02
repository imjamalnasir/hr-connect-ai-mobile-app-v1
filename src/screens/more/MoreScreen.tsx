import React from 'react';
import { View } from 'react-native';
import { Avatar, Badge, Button, Card, ListCard, ListItem, Row, Screen, Section, T } from '../../components/ui';
import { confirm } from '../../components/feedback';
import { useApp } from '../../context/AppContext';
import { useNav } from '../../navigation/useNav';

/** Everything that lives in the web sidebar but not in the tab bar. */
export default function MoreScreen() {
  const nav = useNav();
  const { employee, unreadCount, isApprover, pendingApprovals, logout, tickets } = useApp();
  const openTickets = tickets.filter((t) => !['resolved', 'closed'].includes(t.status)).length;

  return (
    <Screen>
      <Card onPress={() => nav.navigate('Profile')}>
        <Row gap={12}>
          <Avatar name={`${employee.firstName} ${employee.lastName}`} size={52} />
          <View style={{ flex: 1 }}>
            <T variant="h3">
              {employee.firstName} {employee.lastName}
            </T>
            <T variant="caption">
              {employee.designation} · {employee.employeeCode}
            </T>
          </View>
          <Badge label="View profile" tone="primary" />
        </Row>
      </Card>

      {isApprover ? (
        <Section title="Manager">
          <ListCard>
            <ListItem icon="check-square" title="Approvals" subtitle="Leave, expenses, advances, loans" right={pendingApprovals ? <Badge label={`${pendingApprovals} pending`} tone="warning" /> : null} onPress={() => nav.navigate('Approvals')} />
          </ListCard>
        </Section>
      ) : null}

      <Section title="My Workspace">
        <ListCard>
          <ListItem icon="bell" title="Notifications" right={unreadCount ? <Badge label={`${unreadCount} new`} tone="danger" /> : null} onPress={() => nav.navigate('Notifications')} />
          <ListItem icon="briefcase" title="My Loans" onPress={() => nav.navigate('Loans')} />
          <ListItem icon="monitor" title="My Assets" onPress={() => nav.navigate('MyAssets')} />
          <ListItem icon="shopping-bag" title="Asset Store" onPress={() => nav.navigate('AssetStore')} />
          <ListItem icon="credit-card" title="My ID Card" onPress={() => nav.navigate('IdCard')} />
        </ListCard>
      </Section>

      <Section title="Company">
        <ListCard>
          <ListItem icon="book-open" iconTone="warning" title="Company Policies" onPress={() => nav.navigate('Policies')} />
          <ListItem icon="life-buoy" iconTone="info" title="Support Tickets" right={openTickets ? <Badge label={`${openTickets} open`} tone="info" /> : null} onPress={() => nav.navigate('Tickets')} />
        </ListCard>
      </Section>

      <Section title="Account">
        <ListCard>
          <ListItem icon="settings" iconTone="neutral" title="Settings" subtitle="Change password" onPress={() => nav.navigate('AccountSettings')} />
        </ListCard>
      </Section>

      <Button
        variant="outline"
        icon="log-out"
        title="Sign Out"
        onPress={async () => {
          if (await confirm('Sign out?', 'You will need to sign in again to use HRConnect.', 'Sign Out', false)) logout();
        }}
      />
      <T variant="caption" center>
        HRConnect.AI mobile · v1.0.0 (demo data)
      </T>
    </Screen>
  );
}
