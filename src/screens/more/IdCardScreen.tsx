import React, { useMemo } from 'react';
import { Platform, Text, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { Avatar, Button, Card, KV, Row, Screen, T } from '../../components/ui';
import { HRConnectMark } from '../../components/Logo';
import { useApp } from '../../context/AppContext';
import { colors, fonts } from '../../theme';
import { fmtDate } from '../../lib/format';

/** Deterministic UUID-like string from the employee code (web: lib/bleAccess.ts generateBLEUUID). */
function bleUuid(seed: string) {
  let h = 2166136261;
  const out: string[] = [];
  for (let i = 0; i < 32; i++) {
    h ^= seed.charCodeAt(i % seed.length) + i;
    h = Math.imul(h, 16777619) >>> 0;
    out.push((h & 15).toString(16));
  }
  const s = out.join('');
  return `${s.slice(0, 8)}-${s.slice(8, 12)}-${s.slice(12, 16)}-${s.slice(16, 20)}-${s.slice(20)}`.toUpperCase();
}

/** "My ID Card" — IDCardsPage.tsx (employee view). Built from the employee record; no dedicated API. */
export default function IdCardScreen() {
  const { employee: e } = useApp();
  const uuid = useMemo(() => bleUuid(e.employeeCode), [e.employeeCode]);
  const name = `${e.firstName} ${e.lastName}`;

  return (
    <Screen footer={Platform.OS === 'web' ? <Button icon="printer" title="Print Card" onPress={() => window.print()} /> : undefined}>
      <View style={{ borderRadius: 22, overflow: 'hidden', backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, shadowColor: '#2A1218', shadowOpacity: 0.12, shadowRadius: 18, shadowOffset: { width: 0, height: 8 }, elevation: 4 }}>
        <View style={{ backgroundColor: colors.primary, padding: 18, paddingBottom: 46 }}>
          <Row style={{ justifyContent: 'space-between' }}>
            <Row gap={8}>
              <HRConnectMark size={30} variant="brand" />
              <Text style={{ fontFamily: fonts.brand, color: colors.white, fontSize: 15 }}>Demo Company Ltd.</Text>
            </Row>
          </Row>
          <Text style={{ fontFamily: fonts.medium, color: colors.secondary, fontSize: 11.5, marginTop: 10, letterSpacing: 1, textTransform: 'uppercase' }}>Employee Identification Card</Text>
        </View>
        <View style={{ alignItems: 'center', marginTop: -36, paddingHorizontal: 18, paddingBottom: 18, gap: 4 }}>
          <View style={{ borderWidth: 4, borderColor: colors.card, borderRadius: 44 }}>
            <Avatar name={name} size={72} />
          </View>
          <T variant="h2">{name}</T>
          <T variant="caption">
            {e.designation} · {e.department}
          </T>
          <View style={{ alignSelf: 'stretch', marginTop: 10 }}>
            <KV label="Employee Code" value={e.employeeCode} />
            <KV label="Location" value={e.nationality} />
            <KV label="Joined" value={fmtDate(e.joiningDate)} />
            <KV label="Status" value="Active" />
          </View>
          <View style={{ padding: 12, backgroundColor: colors.white, borderRadius: 14, borderWidth: 1, borderColor: colors.border, marginTop: 8 }}>
            <QRCode value={`BLE:${uuid}|${e.employeeCode}`} size={150} color={colors.ink} />
          </View>
          <T variant="caption" style={{ marginTop: 6 }}>
            BLE Access UUID
          </T>
          <T variant="mono" style={{ fontSize: 11 }}>
            {uuid}
          </T>
        </View>
      </View>
      <Card>
        <T variant="label">Authorized Doors</T>
        <T variant="caption" style={{ marginTop: 4 }}>
          No door access assigned
        </T>
      </Card>
    </Screen>
  );
}
