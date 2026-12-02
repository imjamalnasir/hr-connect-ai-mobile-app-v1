import React from 'react';
import { View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Badge, Button, Card, Empty, KV, Row, Screen, Section, T } from '../../components/ui';
import { toast } from '../../components/feedback';
import { POLICIES } from '../../data/mock';
import { POLICY_CATEGORY } from '../../data/status';
import { colors } from '../../theme';
import { fmtDate } from '../../lib/format';
import type { AppStackParamList } from '../../navigation/types';

/** Policy detail — GET /policies/:id; "View" opens the policy file. Acknowledgement is not supported by the backend yet. */
export default function PolicyDetailScreen({ route }: NativeStackScreenProps<AppStackParamList, 'PolicyDetail'>) {
  const p = POLICIES.find((x) => x.id === route.params.id);
  if (!p) return <Empty title="Policy not found" />;
  return (
    <Screen footer={<Button icon="external-link" title="View document" onPress={() => toast('Opening document', p.fileName, 'info')} />}>
      <Card style={{ gap: 8 }}>
        <Badge label={POLICY_CATEGORY[p.category]} tone="warning" />
        <T variant="h2">{p.title}</T>
        <T variant="caption">{p.description}</T>
        <KV label="Effective Date" value={fmtDate(p.effectiveDate)} />
        <Row gap={8} style={{ backgroundColor: colors.muted, padding: 10, borderRadius: 10 }}>
          <Feather name="file-text" size={16} color={colors.primary} />
          <T variant="body">{p.fileName}</T>
        </Row>
      </Card>
      <Section title="Key points">
        <Card style={{ gap: 10 }}>
          {p.summary.map((s) => (
            <View key={s} style={{ flexDirection: 'row', gap: 10 }}>
              <Feather name="check" size={16} color={colors.success} style={{ marginTop: 2 }} />
              <T style={{ flex: 1 }}>{s}</T>
            </View>
          ))}
        </Card>
      </Section>
    </Screen>
  );
}
