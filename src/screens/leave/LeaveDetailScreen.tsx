import React from 'react';
import { View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Badge, Banner, Button, Card, Empty, KV, Row, Screen, Section, T } from '../../components/ui';
import { AttachmentList } from '../../components/Attachments';
import { confirm, toast } from '../../components/feedback';
import { useApp } from '../../context/AppContext';
import { LEAVE_BALANCES } from '../../data/mock';
import { LEAVE_STATUS } from '../../data/status';
import { fmtDate } from '../../lib/format';
import { leaveTypeName } from './LeaveScreen';
import type { AppStackParamList } from '../../navigation/types';

/** "Leave Request Details" — GET /leave-requests/:id, DELETE /leave-requests/:id */
export default function LeaveDetailScreen({ navigation, route }: NativeStackScreenProps<AppStackParamList, 'LeaveDetail'>) {
  const { leaves, deleteLeave } = useApp();
  const l = leaves.find((x) => x.id === route.params.id);
  if (!l) return <Empty title="Request not found" message="It may have been deleted." />;
  const bal = LEAVE_BALANCES.find((b) => b.leaveTypeId === l.leaveTypeId);
  const pending = l.status === 'pending';

  const remove = async () => {
    if (!(await confirm('Delete Leave Request', 'This action cannot be undone. Are you sure?'))) return;
    deleteLeave(l.id);
    toast('Leave request deleted');
    navigation.goBack();
  };

  return (
    <Screen
      footer={
        pending ? (
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Button variant="outline" icon="trash-2" title="Delete" onPress={remove} style={{ flex: 1 }} />
            <Button icon="edit-2" title="Edit" onPress={() => navigation.navigate('ApplyLeave', { id: l.id })} style={{ flex: 1 }} />
          </View>
        ) : undefined
      }
    >
      <Card style={{ gap: 6 }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <T variant="h2">{leaveTypeName(l.leaveTypeId)}</T>
          <Badge {...LEAVE_STATUS[l.status]} />
        </Row>
        <KV label="From" value={fmtDate(l.startDate)} />
        <KV label="To" value={fmtDate(l.endDate)} />
        <KV label="Duration" value={`${l.days} day${l.days === 1 ? '' : 's'}`} />
        <KV label="Submitted" value={fmtDate(l.createdAt)} />
      </Card>
      <Section title="Reason">
        <Card>
          <T>{l.reason}</T>
        </Card>
      </Section>
      {l.status === 'rejected' && l.rejectionReason ? (
        <Banner tone="danger" icon="x-circle">
          Rejection reason: {l.rejectionReason}
        </Banner>
      ) : null}
      <Section title="Attachments">
        <AttachmentList files={l.attachments} />
      </Section>
      {bal ? (
        <Section title="Balance">
          <Card>
            <KV label="Entitled" value={bal.allocated} />
            <KV label="Carried" value={bal.carriedForward} />
            <KV label="Used" value={bal.used} />
            <KV label="Remaining" value={bal.balance} strong />
          </Card>
        </Section>
      ) : null}
    </Screen>
  );
}
