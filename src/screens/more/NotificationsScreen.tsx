import React, { useLayoutEffect, useState } from 'react';
import { Platform, Pressable, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Chips, Empty, Input, Screen, Section, T } from '../../components/ui';
import { useApp } from '../../context/AppContext';
import { useNav } from '../../navigation/useNav';
import { NOTIFICATION_CATEGORY } from '../../data/status';
import { colors, fonts, toneColors } from '../../theme';
import { fmtRelative } from '../../lib/format';
import type { AppNotification } from '../../data/types';

function group(n: AppNotification) {
  const d = new Date(n.createdAt);
  const today = new Date();
  const y = new Date();
  y.setDate(y.getDate() - 1);
  if (d.toDateString() === today.toDateString()) return 'Today';
  if (d.toDateString() === y.toDateString()) return 'Yesterday';
  return 'Earlier';
}

/** NotificationsPage.tsx — GET /notifications, POST /notifications/mark-read, /mark-all-read */
export default function NotificationsScreen() {
  const nav = useNav();
  const { notifications, markRead, markAllRead, unreadCount } = useApp();
  const [state, setState] = useState<'all' | 'unread' | 'read'>('all');
  const [q, setQ] = useState('');

  useLayoutEffect(() => {
    nav.setOptions({
      headerRight: () =>
        unreadCount ? (
          <Pressable onPress={markAllRead} hitSlop={8} style={{ marginRight: Platform.OS === "web" ? 16 : 0 }}>
            <Text style={{ color: colors.primary, fontFamily: fonts.semibold, fontSize: 14 }}>Mark all read</Text>
          </Pressable>
        ) : null,
    });
  }, [nav, unreadCount, markAllRead]);

  const list = notifications.filter(
    (n) => (state === 'all' || (state === 'unread' ? !n.readAt : !!n.readAt)) && `${n.title} ${n.body}`.toLowerCase().includes(q.toLowerCase()),
  );
  const groups = ['Today', 'Yesterday', 'Earlier'].map((g) => ({ g, items: list.filter((n) => group(n) === g) })).filter((x) => x.items.length);

  const open = (n: AppNotification) => {
    markRead([n.id]);
    if (n.link) (nav as any).navigate(n.link.screen, n.link.params);
  };

  return (
    <Screen>
      <Input icon="search" value={q} onChangeText={setQ} placeholder="Search notifications..." />
      <Chips
        value={state}
        onChange={setState}
        options={[
          { value: 'all', label: 'All' },
          { value: 'unread', label: `Unread${unreadCount ? ` (${unreadCount})` : ''}` },
          { value: 'read', label: 'Read' },
        ]}
      />
      {groups.length ? (
        groups.map(({ g, items }) => (
          <Section key={g} title={g}>
            <View style={{ backgroundColor: colors.card, borderRadius: 14, borderWidth: 1, borderColor: colors.border, overflow: 'hidden' }}>
              {items.map((n, i) => {
                const meta = NOTIFICATION_CATEGORY[n.category];
                const tone = toneColors[n.severity === 'urgent' ? 'danger' : n.severity === 'warning' ? 'warning' : meta.tone];
                return (
                  <Pressable
                    key={n.id}
                    onPress={() => open(n)}
                    style={({ pressed }) => ({
                      flexDirection: 'row',
                      gap: 12,
                      padding: 14,
                      backgroundColor: pressed ? colors.muted : n.readAt ? colors.card : '#FCF7F8',
                      borderTopWidth: i ? 1 : 0,
                      borderTopColor: colors.border,
                    })}
                  >
                    <View style={{ width: 38, height: 38, borderRadius: 11, backgroundColor: tone.bg, alignItems: 'center', justifyContent: 'center' }}>
                      <Feather name={meta.icon as any} size={17} color={tone.fg} />
                    </View>
                    <View style={{ flex: 1, gap: 2 }}>
                      <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
                        <T variant="title" style={{ flex: 1, fontFamily: n.readAt ? fonts.medium : fonts.semibold }} numberOfLines={1}>
                          {n.title}
                        </T>
                        <T variant="caption">{fmtRelative(n.createdAt)}</T>
                      </View>
                      <T variant="caption" numberOfLines={2}>
                        {n.body}
                      </T>
                      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 }}>
                        <T variant="caption" color={tone.fg} style={{ fontFamily: fonts.medium }}>
                          {meta.label}
                        </T>
                        {!n.readAt ? (
                          <Pressable onPress={() => markRead([n.id])} hitSlop={8}>
                            <Text style={{ color: colors.primary, fontFamily: fonts.medium, fontSize: 12 }}>Mark as read</Text>
                          </Pressable>
                        ) : null}
                      </View>
                    </View>
                    {!n.readAt ? <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: colors.primary, marginTop: 6 }} /> : null}
                  </Pressable>
                );
              })}
            </View>
          </Section>
        ))
      ) : (
        <Empty icon="bell-off" title={q ? 'No matching notifications' : state === 'unread' ? 'No unread notifications' : 'No notifications'} />
      )}
    </Screen>
  );
}
