import React, { useState } from 'react';
import { Badge, Button, Chips, Empty, Input, ListCard, ListItem, Screen } from '../../components/ui';
import { useApp } from '../../context/AppContext';
import { useNav } from '../../navigation/useNav';
import { TICKET_CATEGORY, TICKET_STATUS } from '../../data/status';
import { fmtRelative } from '../../lib/format';
import type { TicketStatus } from '../../data/types';

/** "Support Tickets" — TicketsPage.tsx (GET /tickets). */
export default function TicketsScreen() {
  const nav = useNav();
  const { tickets } = useApp();
  const [q, setQ] = useState('');
  const [status, setStatus] = useState<'all' | TicketStatus>('all');
  const list = tickets.filter((t) => (status === 'all' || t.status === status) && `${t.ticketNumber} ${t.subject}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <Screen footer={<Button icon="plus" title="Create Ticket" onPress={() => nav.navigate('NewTicket')} />}>
      <Input icon="search" value={q} onChangeText={setQ} placeholder="Search tickets…" />
      <Chips
        value={status}
        onChange={setStatus}
        options={[{ value: 'all' as const, label: 'All statuses' }, ...(Object.keys(TICKET_STATUS) as TicketStatus[]).map((s) => ({ value: s, label: TICKET_STATUS[s].label }))]}
      />
      {list.length ? (
        <ListCard>
          {list.map((t) => (
            <ListItem
              key={t.id}
              icon="life-buoy"
              iconTone="info"
              title={t.subject}
              subtitle={`${t.ticketNumber} · ${TICKET_CATEGORY[t.category]} · updated ${fmtRelative(t.updatedAt)}`}
              right={<Badge {...TICKET_STATUS[t.status]} />}
              onPress={() => nav.navigate('TicketDetail', { id: t.id })}
            />
          ))}
        </ListCard>
      ) : (
        <Empty icon="life-buoy" title="No tickets" message="Need help with payroll, leave or your account? Create a ticket." />
      )}
    </Screen>
  );
}
