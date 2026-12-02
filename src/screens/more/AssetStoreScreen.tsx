import React, { useState } from 'react';
import { View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Button, Card, Chips, Empty, Field, Input, KV, Row, Screen, Segmented, Sheet, T } from '../../components/ui';
import { toast } from '../../components/feedback';
import { useApp } from '../../context/AppContext';
import { STORE_ITEMS } from '../../data/mock';
import { colors } from '../../theme';
import { fmtDate, fmtMoney, todayIso } from '../../lib/format';
import type { Asset } from '../../data/types';

const ICONS: Record<string, any> = { Laptops: 'monitor', Monitors: 'tv', Accessories: 'headphones', Furniture: 'archive', 'Mobile Phones': 'smartphone' };

/** "Asset Store" — pages/assets/AssetStorePage.tsx + "Request Asset" dialog. */
export default function AssetStoreScreen() {
  const { employee, requestAsset } = useApp();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('all');
  const [selected, setSelected] = useState<Asset | null>(null);
  const [reason, setReason] = useState('');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [err, setErr] = useState<string>();

  const cats = ['all', ...Array.from(new Set(STORE_ITEMS.map((s) => s.category)))];
  const items = STORE_ITEMS.filter((s) => (cat === 'all' || s.category === cat) && `${s.name} ${s.brand} ${s.model}`.toLowerCase().includes(q.toLowerCase()));

  const submit = () => {
    if (!reason.trim()) return setErr('This field is required.');
    requestAsset({ assetName: selected!.name, category: selected!.category, reason: reason.trim(), priority });
    toast('Asset request submitted', 'You can track it under My Assets.');
    setSelected(null);
    setReason('');
    setErr(undefined);
  };

  return (
    <Screen>
      <Input icon="search" value={q} onChangeText={setQ} placeholder="Search assets..." />
      <Chips value={cat} onChange={setCat} options={cats.map((c) => ({ value: c, label: c === 'all' ? 'All Categories' : c }))} />
      {items.length ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          {items.map((s) => (
            <Card key={s.id} style={{ width: '48%', flexGrow: 1, gap: 6, padding: 12 }} onPress={() => setSelected(s)}>
              <View style={{ height: 82, borderRadius: 10, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
                <Feather name={ICONS[s.category] ?? 'box'} size={30} color={colors.primary} />
              </View>
              <T variant="title" numberOfLines={1}>
                {s.name}
              </T>
              <T variant="caption" numberOfLines={1}>
                {s.brand} · {s.model}
              </T>
              <Button small variant="secondary" title="Request Asset" onPress={() => setSelected(s)} />
            </Card>
          ))}
        </View>
      ) : (
        <Empty icon="shopping-bag" title="No assets found" message="Try a different search or category." />
      )}

      <Sheet visible={!!selected} onClose={() => setSelected(null)} title="Request Asset">
        {selected ? (
          <View style={{ paddingHorizontal: 16, gap: 14, paddingBottom: 12 }}>
            <Card style={{ paddingVertical: 8 }}>
              <KV label="Asset Name" value={selected.name} />
              <KV label="Category" value={selected.category} />
              <KV label="Estimated Cost" value={selected.estimatedCost ? fmtMoney(selected.estimatedCost) : '—'} />
              <KV label="Employee" value={`${employee.firstName} ${employee.lastName}`} />
              <KV label="Request Date" value={fmtDate(todayIso())} />
            </Card>
            <Field label="Reason for Request" required error={err}>
              <Input value={reason} onChangeText={setReason} placeholder="Why do you need this asset?" multiline />
            </Field>
            <Field label="Priority">
              <Segmented
                value={priority}
                onChange={setPriority}
                options={[
                  { value: 'low', label: 'Low' },
                  { value: 'medium', label: 'Medium' },
                  { value: 'high', label: 'High' },
                ]}
              />
            </Field>
            <Row gap={10}>
              <Button variant="outline" title="Cancel" onPress={() => setSelected(null)} style={{ flex: 1 }} />
              <Button title="Submit Request" onPress={submit} style={{ flex: 2 }} />
            </Row>
          </View>
        ) : null}
      </Sheet>
    </Screen>
  );
}
