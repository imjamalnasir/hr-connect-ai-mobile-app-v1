import React, { useEffect, useState } from 'react';
import { ScrollView, View } from 'react-native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { Badge, Button, Card, Chips, Empty, ListCard, ListItem, ProgressBar, Row, Screen, Section, Segmented, T } from '../../components/ui';
import { Calendar } from '../../components/DateField';
import { useApp } from '../../context/AppContext';
import { useNav } from '../../navigation/useNav';
import { LEAVE_BALANCES, LEAVE_TYPES } from '../../data/mock';
import { LEAVE_STATUS } from '../../data/status';
import { colors } from '../../theme';
import { fmtDate, fmtShortDate } from '../../lib/format';
import type { TabParamList } from '../../navigation/types';
import type { LeaveStatus } from '../../data/types';

export const leaveTypeName = (id: string) => LEAVE_TYPES.find((t) => t.id === id)?.name ?? 'Leave';

/** Mirrors LeavePage.tsx (scope "me", title "My Leaves"). */
export default function LeaveScreen({ route }: BottomTabScreenProps<TabParamList, 'Leave'>) {
  const nav = useNav();
  const { leaves } = useApp();
  const [view, setView] = useState<'requests' | 'balances' | 'calendar'>(route.params?.view ?? 'requests');
  const [status, setStatus] = useState<'all' | LeaveStatus>('all');
  useEffect(() => {
    if (route.params?.view) setView(route.params.view);
  }, [route.params?.view]);

  const filtered = leaves.filter((l) => status === 'all' || l.status === status);

  return (
    <Screen footer={<Button icon="plus" title="New Request" onPress={() => nav.navigate('ApplyLeave')} />}>
      <Segmented
        value={view}
        onChange={setView}
        options={[
          { value: 'requests', label: 'Requests' },
          { value: 'balances', label: 'Balances' },
          { value: 'calendar', label: 'Calendar' },
        ]}
      />

      {view === 'requests' ? (
        <>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
            {LEAVE_BALANCES.filter((b) => b.leaveTypeId !== 'lt-unpaid').map((b) => (
              <Card key={b.leaveTypeId} style={{ width: 150, gap: 6, padding: 14 }}>
                <T variant="caption" numberOfLines={1}>
                  {leaveTypeName(b.leaveTypeId)}
                </T>
                <Row gap={4} style={{ alignItems: 'flex-end' }}>
                  <T variant="h2">{b.balance}</T>
                  <T variant="caption" style={{ marginBottom: 3 }}>
                    days left
                  </T>
                </Row>
                <ProgressBar value={b.used / (b.allocated + b.carriedForward)} />
              </Card>
            ))}
          </ScrollView>
          <Chips
            value={status}
            onChange={setStatus}
            options={[
              { value: 'all', label: 'All Statuses' },
              { value: 'pending', label: 'Pending' },
              { value: 'approved', label: 'Approved' },
              { value: 'rejected', label: 'Rejected' },
            ]}
          />
          {filtered.length ? (
            <ListCard>
              {filtered.map((l) => (
                <ListItem
                  key={l.id}
                  icon="sun"
                  title={leaveTypeName(l.leaveTypeId)}
                  subtitle={`${l.startDate === l.endDate ? fmtDate(l.startDate) : `${fmtShortDate(l.startDate)} – ${fmtDate(l.endDate)}`} · ${l.days} day${l.days === 1 ? '' : 's'}`}
                  right={<Badge {...LEAVE_STATUS[l.status]} />}
                  onPress={() => nav.navigate('LeaveDetail', { id: l.id })}
                />
              ))}
            </ListCard>
          ) : (
            <Empty icon="calendar" title="No leave requests" message="Requests you submit will show up here." />
          )}
        </>
      ) : null}

      {view === 'balances' ? (
        <Section title={`Balances · ${new Date().getFullYear()}`}>
          {LEAVE_BALANCES.map((b) => {
            const t = LEAVE_TYPES.find((x) => x.id === b.leaveTypeId)!;
            return (
              <Card key={b.leaveTypeId} style={{ gap: 10 }}>
                <Row style={{ justifyContent: 'space-between' }}>
                  <T variant="title">{t.name}</T>
                  <Badge label={t.isPaid ? 'Paid' : 'Unpaid'} tone={t.isPaid ? 'success' : 'neutral'} />
                </Row>
                <Row gap={8}>
                  {[
                    ['Entitled', b.allocated],
                    ['Carried Forward', b.carriedForward],
                    ['Used', b.used],
                    ['Remaining', b.balance],
                  ].map(([k, v]) => (
                    <View key={k as string} style={{ flex: 1, backgroundColor: k === 'Remaining' ? colors.primarySoft : colors.muted, borderRadius: 10, padding: 8 }}>
                      <T variant="caption" numberOfLines={1} style={{ fontSize: 11 }}>
                        {k}
                      </T>
                      <T variant="h3" color={k === 'Remaining' ? colors.primary : undefined}>
                        {v}
                      </T>
                    </View>
                  ))}
                </Row>
                <ProgressBar value={b.used / Math.max(1, b.allocated + b.carriedForward)} />
              </Card>
            );
          })}
        </Section>
      ) : null}

      {view === 'calendar' ? (
        <Card style={{ paddingHorizontal: 0 }}>
          <Calendar value={undefined} onChange={(d) => nav.navigate('ApplyLeave', { start: d })} />
          <T variant="caption" style={{ paddingHorizontal: 16 }}>
            Tap a day to start a leave request from that date.
          </T>
        </Card>
      ) : null}
    </Screen>
  );
}
