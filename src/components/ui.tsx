import React, { useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
  StyleProp,
  RefreshControl,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, fonts, radius, Tone, toneColors } from '../theme';

export type IconName = React.ComponentProps<typeof Feather>['name'];

/* ---------- Typography ---------- */
export function T({
  children,
  variant = 'body',
  color,
  style,
  numberOfLines,
  center,
}: {
  children: React.ReactNode;
  variant?: 'h1' | 'h2' | 'h3' | 'title' | 'body' | 'label' | 'caption' | 'mono';
  color?: string;
  style?: any;
  numberOfLines?: number;
  center?: boolean;
}) {
  return (
    <Text numberOfLines={numberOfLines} style={[styles[variant], color ? { color } : null, center ? { textAlign: 'center' } : null, style]}>
      {children}
    </Text>
  );
}

/* ---------- Layout ---------- */
export function Screen({
  children,
  scroll = true,
  padded = true,
  footer,
  onRefresh,
}: {
  children: React.ReactNode;
  scroll?: boolean;
  padded?: boolean;
  footer?: React.ReactNode;
  onRefresh?: () => void;
}) {
  const [refreshing, setRefreshing] = useState(false);
  const body = scroll ? (
    <ScrollView
      contentContainerStyle={[padded && { padding: 16, paddingBottom: 32 }, { gap: 14 }]}
      keyboardShouldPersistTaps="handled"
      refreshControl={
        onRefresh ? (
          <RefreshControl
            refreshing={refreshing}
            tintColor={colors.primary}
            onRefresh={() => {
              setRefreshing(true);
              onRefresh();
              setTimeout(() => setRefreshing(false), 600);
            }}
          />
        ) : undefined
      }
    >
      {children}
    </ScrollView>
  ) : (
    <View style={[{ flex: 1 }, padded && { padding: 16 }]}>{children}</View>
  );
  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {body}
      {footer ? (
        <SafeAreaView edges={['bottom']} style={styles.footer}>
          {footer}
        </SafeAreaView>
      ) : null}
    </View>
  );
}

export function Card({ children, style, onPress }: { children: React.ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void }) {
  if (onPress) {
    return (
      <Pressable onPress={onPress} style={({ pressed }) => [styles.card, pressed && { opacity: 0.85 }, style]}>
        {children}
      </Pressable>
    );
  }
  return <View style={[styles.card, style]}>{children}</View>;
}

export function Section({ title, action, onAction, children }: { title: string; action?: string; onAction?: () => void; children: React.ReactNode }) {
  return (
    <View style={{ gap: 8 }}>
      <View style={styles.sectionHead}>
        <T variant="label" color={colors.mutedForeground} style={{ textTransform: 'uppercase', letterSpacing: 0.6 }}>
          {title}
        </T>
        {action ? (
          <Pressable onPress={onAction} hitSlop={8}>
            <T variant="label" color={colors.primary}>
              {action}
            </T>
          </Pressable>
        ) : null}
      </View>
      {children}
    </View>
  );
}

export function Row({ children, style, gap = 8 }: { children: React.ReactNode; style?: StyleProp<ViewStyle>; gap?: number }) {
  return <View style={[{ flexDirection: 'row', alignItems: 'center', gap }, style]}>{children}</View>;
}

export function Divider() {
  return <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: colors.border }} />;
}

/* ---------- Buttons ---------- */
export function Button({
  title,
  onPress,
  variant = 'primary',
  icon,
  loading,
  disabled,
  small,
  style,
}: {
  title: string;
  onPress?: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  icon?: IconName;
  loading?: boolean;
  disabled?: boolean;
  small?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const palette = {
    primary: { bg: colors.primary, fg: colors.white, border: colors.primary },
    secondary: { bg: colors.primarySoft, fg: colors.primary, border: colors.primarySoft },
    outline: { bg: colors.card, fg: colors.foreground, border: colors.border },
    ghost: { bg: 'transparent', fg: colors.primary, border: 'transparent' },
    danger: { bg: colors.destructive, fg: colors.white, border: colors.destructive },
  }[variant];
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        styles.btn,
        small && { height: 36, paddingHorizontal: 12 },
        { backgroundColor: palette.bg, borderColor: palette.border },
        (pressed || disabled) && { opacity: disabled ? 0.5 : 0.85 },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={palette.fg} />
      ) : (
        <Row gap={8} style={{ justifyContent: 'center' }}>
          {icon ? <Feather name={icon} size={small ? 15 : 17} color={palette.fg} /> : null}
          <Text style={{ color: palette.fg, fontFamily: fonts.semibold, fontSize: small ? 13 : 15 }}>{title}</Text>
        </Row>
      )}
    </Pressable>
  );
}

export function IconButton({ name, onPress, color = colors.foreground, badge }: { name: IconName; onPress?: () => void; color?: string; badge?: number }) {
  return (
    <Pressable onPress={onPress} hitSlop={10} style={{ padding: 6 }} accessibilityRole="button" accessibilityLabel={name}>
      <Feather name={name} size={22} color={color} />
      {badge ? (
        <View style={styles.dotBadge}>
          <Text style={{ color: colors.white, fontSize: 10, fontFamily: fonts.bold }}>{badge > 9 ? '9+' : badge}</Text>
        </View>
      ) : null}
    </Pressable>
  );
}

/* ---------- Badges ---------- */
export function Badge({ label, tone = 'neutral' }: { label: string; tone?: Tone }) {
  const c = toneColors[tone];
  return (
    <View style={[styles.badge, { backgroundColor: c.bg }]}>
      <Text style={{ color: c.fg, fontFamily: fonts.semibold, fontSize: 11.5 }}>{label}</Text>
    </View>
  );
}

/* ---------- Lists ---------- */
export function ListItem({
  icon,
  iconTone = 'primary',
  title,
  subtitle,
  right,
  onPress,
  chevron = !!onPress,
}: {
  icon?: IconName;
  iconTone?: Tone;
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
  onPress?: () => void;
  chevron?: boolean;
}) {
  const c = toneColors[iconTone];
  return (
    <Pressable onPress={onPress} disabled={!onPress} style={({ pressed }) => [styles.listItem, pressed && { backgroundColor: colors.muted }]}>
      {icon ? (
        <View style={[styles.iconTile, { backgroundColor: c.bg }]}>
          <Feather name={icon} size={18} color={c.fg} />
        </View>
      ) : null}
      <View style={{ flex: 1, gap: 2 }}>
        <T variant="title" numberOfLines={1}>
          {title}
        </T>
        {subtitle ? (
          <T variant="caption" numberOfLines={2}>
            {subtitle}
          </T>
        ) : null}
      </View>
      {right}
      {chevron ? <Feather name="chevron-right" size={18} color={colors.mutedForeground} /> : null}
    </Pressable>
  );
}

export function ListCard({ children }: { children: React.ReactNode }) {
  const items = React.Children.toArray(children).filter(Boolean);
  return (
    <View style={[styles.card, { padding: 0, overflow: 'hidden' }]}>
      {items.map((child, i) => (
        <View key={i}>
          {i > 0 ? <View style={{ marginLeft: 16 }}><Divider /></View> : null}
          {child}
        </View>
      ))}
    </View>
  );
}

export function KV({ label, value, strong }: { label: string; value?: React.ReactNode; strong?: boolean }) {
  return (
    <Row style={{ justifyContent: 'space-between', paddingVertical: 6 }} gap={12}>
      <T variant="body" color={colors.mutedForeground} style={{ flexShrink: 0 }}>
        {label}
      </T>
      {typeof value === 'string' || typeof value === 'number' || value == null ? (
        <T variant={strong ? 'title' : 'body'} style={{ flex: 1, textAlign: 'right' }}>
          {value == null || value === '' ? '—' : String(value)}
        </T>
      ) : (
        value
      )}
    </Row>
  );
}

export function Empty({ icon = 'inbox', title, message, action, onAction }: { icon?: IconName; title: string; message?: string; action?: string; onAction?: () => void }) {
  return (
    <View style={{ alignItems: 'center', paddingVertical: 40, gap: 8 }}>
      <View style={[styles.iconTile, { width: 56, height: 56, borderRadius: 18, backgroundColor: colors.primarySoft }]}>
        <Feather name={icon} size={26} color={colors.primary} />
      </View>
      <T variant="title">{title}</T>
      {message ? (
        <T variant="caption" center style={{ maxWidth: 260 }}>
          {message}
        </T>
      ) : null}
      {action ? <Button small title={action} onPress={onAction} variant="secondary" style={{ marginTop: 8 }} /> : null}
    </View>
  );
}

export function Avatar({ name, size = 44, tone = 'primary' }: { name: string; size?: number; tone?: Tone }) {
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');
  const c = toneColors[tone];
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: c.bg, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ color: c.fg, fontFamily: fonts.semibold, fontSize: size * 0.36 }}>{initials}</Text>
    </View>
  );
}

export function Segmented<V extends string>({ value, options, onChange }: { value: V; options: { value: V; label: string }[]; onChange: (v: V) => void }) {
  return (
    <View style={styles.segmented}>
      {options.map((o) => {
        const active = o.value === value;
        return (
          <Pressable key={o.value} onPress={() => onChange(o.value)} style={[styles.segment, active && styles.segmentActive]}>
            <Text style={{ fontFamily: active ? fonts.semibold : fonts.medium, fontSize: 13, color: active ? colors.primary : colors.mutedForeground }} numberOfLines={1}>
              {o.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Chips<V extends string>({ value, options, onChange }: { value: V; options: { value: V; label: string }[]; onChange: (v: V) => void }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
      {options.map((o) => {
        const active = o.value === value;
        return (
          <Pressable key={o.value} onPress={() => onChange(o.value)} style={[styles.chip, active && { backgroundColor: colors.primary, borderColor: colors.primary }]}>
            <Text style={{ fontFamily: fonts.medium, fontSize: 13, color: active ? colors.white : colors.foreground }}>{o.label}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

/* ---------- Forms ---------- */
export function Field({ label, required, error, hint, children }: { label: string; required?: boolean; error?: string; hint?: string; children: React.ReactNode }) {
  return (
    <View style={{ gap: 6 }}>
      <T variant="label">
        {label}
        {required ? <Text style={{ color: colors.destructive }}> *</Text> : null}
      </T>
      {children}
      {error ? (
        <T variant="caption" color={colors.destructive}>
          {error}
        </T>
      ) : hint ? (
        <T variant="caption">{hint}</T>
      ) : null}
    </View>
  );
}

export function Input({ icon, right, multiline, style, ...props }: TextInputProps & { icon?: IconName; right?: React.ReactNode }) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={[styles.input, multiline && { height: 96, alignItems: 'flex-start', paddingVertical: 10 }, focused && { borderColor: colors.primary }]}>
      {icon ? <Feather name={icon} size={17} color={colors.mutedForeground} style={multiline ? { marginTop: 2 } : undefined} /> : null}
      <TextInput
        placeholderTextColor="#9A98A2"
        multiline={multiline}
        onFocus={(e) => {
          setFocused(true);
          props.onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          props.onBlur?.(e);
        }}
        style={[{ flex: 1, fontFamily: fonts.regular, fontSize: 15, color: colors.foreground, outlineStyle: 'none' } as any, multiline && { height: '100%', textAlignVertical: 'top' }, style]}
        {...props}
      />
      {right}
    </View>
  );
}

/** Tap-to-pick field rendered as a bottom sheet (stands in for the web app's <Select>). */
export function Select<V extends string>({
  value,
  options,
  onChange,
  placeholder = 'Select…',
  icon,
}: {
  value?: V;
  options: { value: V; label: string; hint?: string }[];
  onChange: (v: V) => void;
  placeholder?: string;
  icon?: IconName;
}) {
  const [open, setOpen] = useState(false);
  const current = options.find((o) => o.value === value);
  return (
    <>
      <Pressable onPress={() => setOpen(true)} style={styles.input}>
        {icon ? <Feather name={icon} size={17} color={colors.mutedForeground} /> : null}
        <Text style={{ flex: 1, fontFamily: fonts.regular, fontSize: 15, color: current ? colors.foreground : '#9A98A2' }} numberOfLines={1}>
          {current ? current.label : placeholder}
        </Text>
        <Feather name="chevron-down" size={18} color={colors.mutedForeground} />
      </Pressable>
      <Sheet visible={open} onClose={() => setOpen(false)} title={placeholder.replace('…', '')}>
        {options.map((o) => (
          <ListItem
            key={o.value}
            title={o.label}
            subtitle={o.hint}
            chevron={false}
            right={o.value === value ? <Feather name="check" size={18} color={colors.primary} /> : null}
            onPress={() => {
              onChange(o.value);
              setOpen(false);
            }}
          />
        ))}
      </Sheet>
    </>
  );
}

export function Sheet({ visible, onClose, title, children }: { visible: boolean; onClose: () => void; title?: string; children: React.ReactNode }) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} />
      <SafeAreaView edges={['bottom']} style={styles.sheet}>
        <View style={styles.grabber} />
        {title ? (
          <T variant="h3" style={{ paddingHorizontal: 16, paddingBottom: 8 }}>
            {title}
          </T>
        ) : null}
        <ScrollView style={{ maxHeight: 460 }} keyboardShouldPersistTaps="handled">
          {children}
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

export function Banner({ tone = 'info', icon = 'info', children }: { tone?: Tone; icon?: IconName; children: React.ReactNode }) {
  const c = toneColors[tone];
  return (
    <Row style={{ backgroundColor: c.bg, borderRadius: radius.md, padding: 12, alignItems: 'flex-start' }} gap={10}>
      <Feather name={icon} size={16} color={c.fg} style={{ marginTop: 1 }} />
      <T variant="caption" color={c.fg} style={{ flex: 1 }}>
        {children}
      </T>
    </Row>
  );
}

export function ProgressBar({ value, tone = 'primary' }: { value: number; tone?: Tone }) {
  const fg = tone === 'primary' ? colors.primary : toneColors[tone].fg;
  return (
    <View style={{ height: 6, borderRadius: 3, backgroundColor: colors.muted, overflow: 'hidden' }}>
      <View style={{ width: `${Math.max(0, Math.min(100, value * 100))}%`, height: '100%', backgroundColor: fg, borderRadius: 3 }} />
    </View>
  );
}

const styles = StyleSheet.create({
  h1: { fontFamily: fonts.bold, fontSize: 26, color: colors.foreground, letterSpacing: -0.5 },
  h2: { fontFamily: fonts.bold, fontSize: 21, color: colors.foreground, letterSpacing: -0.3 },
  h3: { fontFamily: fonts.semibold, fontSize: 17, color: colors.foreground },
  title: { fontFamily: fonts.semibold, fontSize: 15, color: colors.foreground },
  body: { fontFamily: fonts.regular, fontSize: 14.5, color: colors.foreground, lineHeight: 20 },
  label: { fontFamily: fonts.semibold, fontSize: 13, color: colors.foreground },
  caption: { fontFamily: fonts.regular, fontSize: 12.5, color: colors.mutedForeground, lineHeight: 17 },
  mono: { fontFamily: fonts.medium, fontSize: 13, color: colors.foreground, letterSpacing: 0.4 },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: 16,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    shadowColor: '#2A1218',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  sectionHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 2 },
  btn: { height: 48, borderRadius: radius.md, paddingHorizontal: 18, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  badge: { borderRadius: radius.pill, paddingHorizontal: 9, paddingVertical: 3, alignSelf: 'flex-start' },
  dotBadge: {
    position: 'absolute',
    top: 2,
    right: 0,
    minWidth: 17,
    height: 17,
    borderRadius: 9,
    backgroundColor: colors.destructive,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  listItem: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 13, backgroundColor: colors.card },
  iconTile: { width: 38, height: 38, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  segmented: { flexDirection: 'row', backgroundColor: colors.muted, borderRadius: radius.md, padding: 3 },
  segment: { flex: 1, height: 34, alignItems: 'center', justifyContent: 'center', borderRadius: 9 },
  segmentActive: { backgroundColor: colors.card, shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 3, shadowOffset: { width: 0, height: 1 } },
  chip: { height: 34, paddingHorizontal: 14, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card, justifyContent: 'center' },
  input: {
    minHeight: 48,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  footer: { backgroundColor: colors.card, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border, paddingHorizontal: 16, paddingTop: 12, paddingBottom: 12 },
  backdrop: { flex: 1, backgroundColor: 'rgba(20,10,14,0.4)' },
  sheet: { backgroundColor: colors.card, borderTopLeftRadius: 22, borderTopRightRadius: 22, paddingBottom: 8 },
  grabber: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: colors.border, marginVertical: 10 },
});
