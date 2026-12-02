import React, { useState } from 'react';
import { View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Avatar, Badge, Button, Card, Empty, Input, KV, Row, Screen, Segmented, T } from '../../components/ui';
import { useApp } from '../../context/AppContext';
import { PRIORITY, TICKET_CATEGORY, TICKET_STATUS } from '../../data/status';
import { colors } from '../../theme';
import { fmtDate, fmtRelative } from '../../lib/format';
import type { AppStackParamList } from '../../navigation/types';

/** Ticket detail — GET /tickets/:id, POST /tickets/:id/messages. Employees can comment but not change status. */
export default function TicketDetailScreen({ route }: NativeStackScreenProps<AppStackParamList, 'TicketDetail'>) {
  const { tickets, commentTicket } = useApp();
  const t = tickets.find((x) => x.id === route.params.id);
  const [tab, setTab] = useState<'comments' | 'history'>('comments');
  const [body, setBody] = useState('');
  if (!t) return <Empty title="Ticket not found" />;
  const closed = t.status === 'closed';

  return (
    <Screen
      footer={
        tab === 'comments' && !closed ? (
          <Row gap={8}>
            <View style={{ flex: 1 }}>
              <Input value={body} onChangeText={setBody} placeholder="Write a comment..." />
            </View>
            <Button
              title="Comment"
              disabled={!body.trim()}
              onPress={() => {
                commentTicket(t.id, body.trim());
                setBody('');
              }}
            />
          </Row>
        ) : undefined
      }
    >
      <Card style={{ gap: 8 }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <T variant="caption">{t.ticketNumber}</T>
          <Badge {...TICKET_STATUS[t.status]} />
        </Row>
        <T variant="h3">{t.subject}</T>
        <T>{t.description}</T>
      </Card>
      <Card>
        <KV label="Category" value={TICKET_CATEGORY[t.category]} />
        <KV label="Priority" value={<Badge {...PRIORITY[t.priority]} />} />
        <KV label="Module" value={t.module} />
        <KV label="Assignee" value={t.assignee ?? 'Unassigned'} />
        <KV label="Created" value={fmtDate(t.createdAt)} />
        <KV label="Updated" value={fmtRelative(t.updatedAt)} />
      </Card>
      <Segmented
        value={tab}
        onChange={setTab}
        options={[
          { value: 'comments', label: `Comments (${t.messages.length})` },
          { value: 'history', label: 'History' },
        ]}
      />
      {tab === 'comments' ? (
        t.messages.length ? (
          t.messages.map((m) => (
            <Row key={m.id} gap={10} style={{ alignItems: 'flex-start', flexDirection: m.fromSupport ? 'row' : 'row-reverse' }}>
              <Avatar name={m.author} size={32} tone={m.fromSupport ? 'info' : 'primary'} />
              <View style={{ flex: 1, backgroundColor: m.fromSupport ? colors.card : colors.primarySoft, borderRadius: 14, padding: 12, borderWidth: 1, borderColor: colors.border, gap: 4 }}>
                <Row style={{ justifyContent: 'space-between' }}>
                  <T variant="label">{m.author}</T>
                  <T variant="caption">{fmtRelative(m.createdAt)}</T>
                </Row>
                <T>{m.body}</T>
              </View>
            </Row>
          ))
        ) : (
          <Empty icon="message-circle" title="No comments yet" message="Add details or reply to support here." />
        )
      ) : (
        <Card>
          {t.history.map((h, i) => (
            <KV key={i} label={fmtDate(h.at)} value={h.text} />
          ))}
        </Card>
      )}
    </Screen>
  );
}
