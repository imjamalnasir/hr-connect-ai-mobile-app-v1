import React, { useState } from 'react';
import { Badge, Chips, Empty, Input, ListCard, ListItem, Screen } from '../../components/ui';
import { useNav } from '../../navigation/useNav';
import { POLICIES } from '../../data/mock';
import { POLICY_CATEGORY } from '../../data/status';
import { fmtDate } from '../../lib/format';
import type { PolicyCategory } from '../../data/types';

/** "Company Policies" — CompanyPoliciesPage.tsx (GET /policies, active only). */
export default function PoliciesScreen() {
  const nav = useNav();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<'all' | PolicyCategory>('all');
  const list = POLICIES.filter((p) => (cat === 'all' || p.category === cat) && `${p.title} ${p.description}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <Screen>
      <Input icon="search" value={q} onChangeText={setQ} placeholder="Search policies..." />
      <Chips
        value={cat}
        onChange={setCat}
        options={[{ value: 'all' as const, label: 'All Categories' }, ...(Object.keys(POLICY_CATEGORY) as PolicyCategory[]).map((k) => ({ value: k, label: POLICY_CATEGORY[k] }))]}
      />
      {list.length ? (
        <ListCard>
          {list.map((p) => (
            <ListItem
              key={p.id}
              icon="book-open"
              iconTone="warning"
              title={p.title}
              subtitle={`${p.description}\nEffective ${fmtDate(p.effectiveDate)}`}
              right={<Badge label={POLICY_CATEGORY[p.category]} />}
              onPress={() => nav.navigate('PolicyDetail', { id: p.id })}
            />
          ))}
        </ListCard>
      ) : (
        <Empty icon="book" title="No policies found" />
      )}
    </Screen>
  );
}
