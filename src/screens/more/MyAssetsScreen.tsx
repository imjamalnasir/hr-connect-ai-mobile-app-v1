import React from 'react';
import { View } from 'react-native';
import { Badge, Banner, Button, Card, KV, Row, Screen, Section, T } from '../../components/ui';
import { useApp } from '../../context/AppContext';
import { useNav } from '../../navigation/useNav';
import { MY_ASSETS } from '../../data/mock';
import { ASSET_STATUS, PRIORITY, REQUEST_STATUS } from '../../data/status';
import { fmtDate, todayIso } from '../../lib/format';

/** "My Assets" — pages/assets/MyAssetsPage.tsx (GET /assets?assignedToId=, GET /asset-requests/mine). */
export default function MyAssetsScreen() {
  const nav = useNav();
  const { assetRequests } = useApp();
  return (
    <Screen footer={<Button icon="shopping-bag" title="Browse Asset Store" onPress={() => nav.navigate('AssetStore')} />}>
      <Section title={`Assigned to me (${MY_ASSETS.length})`}>
        {MY_ASSETS.map((a) => {
          const expired = a.warrantyUntil && a.warrantyUntil < todayIso();
          return (
            <Card key={a.id} style={{ gap: 4 }}>
              <Row style={{ justifyContent: 'space-between' }}>
                <View style={{ flex: 1 }}>
                  <T variant="title">{a.name}</T>
                  <T variant="caption">
                    {a.tag} · {a.category}
                  </T>
                </View>
                <Badge {...ASSET_STATUS[a.status]} />
              </Row>
              <KV label="Serial #" value={a.serial} />
              <KV label="Condition" value={a.condition} />
              <KV label="Warranty" value={a.warrantyUntil ? `${expired ? 'Expired' : 'Until'} ${fmtDate(a.warrantyUntil)}` : '—'} />
            </Card>
          );
        })}
      </Section>
      <Section title={`My Requests (${assetRequests.length})`}>
        {assetRequests.map((r) => (
          <Card key={r.id} style={{ gap: 4 }}>
            <Row style={{ justifyContent: 'space-between' }}>
              <T variant="title">{r.assetName}</T>
              <Badge {...REQUEST_STATUS[r.status]} />
            </Row>
            <T variant="caption">
              {r.category} · {fmtDate(r.requestDate)}
            </T>
            <T variant="body">{r.reason}</T>
            <Row>
              <Badge label={`${PRIORITY[r.priority].label} priority`} tone={PRIORITY[r.priority].tone} />
            </Row>
          </Card>
        ))}
      </Section>
      <Banner>To return a device or report a problem, raise a support ticket — asset returns are handled by HR.</Banner>
    </Screen>
  );
}
