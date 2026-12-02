import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Sheet } from './ui';
import { colors, fonts } from '../theme';
import { fmtDate } from '../lib/format';

/** Weekend days come from the employee's payroll setup (payrollSetup.weekendDays). KSA default: Fri + Sat. */
export const WEEKEND_DAYS = [5, 6];

const WD = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const iso = (y: number, m: number, d: number) => `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

/** Working days between two ISO dates, weekends excluded (same rule as the web "If approved" box). */
export function workingDays(from: string, to: string) {
  if (!from || !to || to < from) return 0;
  let n = 0;
  const cur = new Date(from + 'T00:00:00');
  const end = new Date(to + 'T00:00:00');
  while (cur <= end) {
    if (!WEEKEND_DAYS.includes(cur.getDay())) n++;
    cur.setDate(cur.getDate() + 1);
  }
  return n;
}

export function Calendar({ value, onChange, minDate }: { value?: string; onChange: (iso: string) => void; minDate?: string }) {
  const start = value ? new Date(value + 'T00:00:00') : new Date();
  const [cursor, setCursor] = useState({ y: start.getFullYear(), m: start.getMonth() });
  const first = new Date(cursor.y, cursor.m, 1).getDay();
  const days = new Date(cursor.y, cursor.m + 1, 0).getDate();
  const cells: (number | null)[] = [...Array(first).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];
  while (cells.length % 7) cells.push(null);
  const today = new Date().toISOString().slice(0, 10);
  const shift = (k: number) => setCursor(({ y, m }) => ({ y: m + k < 0 ? y - 1 : m + k > 11 ? y + 1 : y, m: (m + k + 12) % 12 }));
  return (
    <View style={{ paddingHorizontal: 16, paddingBottom: 12 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
        <Pressable onPress={() => shift(-1)} hitSlop={10} style={{ padding: 6 }}>
          <Feather name="chevron-left" size={20} color={colors.foreground} />
        </Pressable>
        <Text style={{ fontFamily: fonts.semibold, fontSize: 15, color: colors.foreground }}>
          {MONTHS[cursor.m]} {cursor.y}
        </Text>
        <Pressable onPress={() => shift(1)} hitSlop={10} style={{ padding: 6 }}>
          <Feather name="chevron-right" size={20} color={colors.foreground} />
        </Pressable>
      </View>
      <View style={{ flexDirection: 'row' }}>
        {WD.map((w) => (
          <Text key={w} style={{ flex: 1, textAlign: 'center', fontFamily: fonts.medium, fontSize: 12, color: colors.mutedForeground, paddingVertical: 4 }}>
            {w}
          </Text>
        ))}
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {cells.map((day, i) => {
          if (!day) return <View key={i} style={{ width: `${100 / 7}%`, height: 42 }} />;
          const id = iso(cursor.y, cursor.m, day);
          const weekend = WEEKEND_DAYS.includes(i % 7);
          const disabled = !!minDate && id < minDate;
          const selected = id === value;
          return (
            <Pressable key={i} disabled={disabled} onPress={() => onChange(id)} style={{ width: `${100 / 7}%`, height: 42, alignItems: 'center', justifyContent: 'center' }}>
              <View
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 18,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: selected ? colors.primary : weekend ? colors.muted : 'transparent',
                  borderWidth: id === today && !selected ? 1 : 0,
                  borderColor: colors.primary,
                }}
              >
                <Text style={{ fontFamily: selected ? fonts.semibold : fonts.regular, fontSize: 14, color: selected ? colors.white : disabled ? '#C4C1C7' : colors.foreground }}>{day}</Text>
              </View>
            </Pressable>
          );
        })}
      </View>
      <Text style={{ fontFamily: fonts.regular, fontSize: 12, color: colors.mutedForeground, marginTop: 6 }}>Shaded days are weekends and are not deducted.</Text>
    </View>
  );
}

export function DateField({ value, onChange, placeholder = 'Pick a date', minDate, title }: { value?: string; onChange: (iso: string) => void; placeholder?: string; minDate?: string; title?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Pressable
        onPress={() => setOpen(true)}
        style={{ minHeight: 48, borderRadius: 12, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 10 }}
      >
        <Feather name="calendar" size={17} color={colors.mutedForeground} />
        <Text style={{ flex: 1, fontFamily: fonts.regular, fontSize: 15, color: value ? colors.foreground : '#9A98A2' }}>{value ? fmtDate(value) : placeholder}</Text>
      </Pressable>
      <Sheet visible={open} onClose={() => setOpen(false)} title={title ?? placeholder}>
        <Calendar
          value={value}
          minDate={minDate}
          onChange={(d) => {
            onChange(d);
            setOpen(false);
          }}
        />
      </Sheet>
    </>
  );
}
