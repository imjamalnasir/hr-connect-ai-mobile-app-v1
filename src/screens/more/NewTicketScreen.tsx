import React, { useState } from 'react';
import { View } from 'react-native';
import { Button, Field, Input, Screen, Segmented, Select } from '../../components/ui';
import { Attachments } from '../../components/Attachments';
import { toast } from '../../components/feedback';
import { useApp } from '../../context/AppContext';
import { useNav } from '../../navigation/useNav';
import { TICKET_CATEGORY } from '../../data/status';
import type { TicketCategory } from '../../data/types';

/** "Create Ticket" — POST /tickets */
export default function NewTicketScreen() {
  const nav = useNav();
  const { createTicket } = useApp();
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<TicketCategory>('general');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [module, setModule] = useState('');
  const [files, setFiles] = useState<string[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const submit = () => {
    const e: Record<string, string> = {};
    if (!subject.trim()) e.subject = 'This field is required.';
    if (!description.trim()) e.description = 'This field is required.';
    setErrors(e);
    if (Object.keys(e).length) return;
    const id = createTicket({ subject: subject.trim(), description: description.trim(), category, priority, module: module.trim() || undefined });
    toast('Ticket created', 'Our support team will get back to you.');
    nav.replace('TicketDetail', { id });
  };

  return (
    <Screen
      footer={
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Button variant="outline" title="Cancel" onPress={() => nav.goBack()} style={{ flex: 1 }} />
          <Button title="Submit Ticket" onPress={submit} style={{ flex: 2 }} />
        </View>
      }
    >
      <Field label="Subject" required error={errors.subject}>
        <Input value={subject} onChangeText={setSubject} placeholder="Brief summary of the issue" />
      </Field>
      <Field label="Description" required error={errors.description}>
        <Input value={description} onChangeText={setDescription} placeholder="Describe the problem or request in detail" multiline />
      </Field>
      <Field label="Category" required>
        <Select value={category} onChange={setCategory} placeholder="Select category" options={(Object.keys(TICKET_CATEGORY) as TicketCategory[]).map((k) => ({ value: k, label: TICKET_CATEGORY[k] }))} />
      </Field>
      <Field label="Priority" required>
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
      <Field label="Related module">
        <Input value={module} onChangeText={setModule} placeholder="e.g. Payroll, Leave, Expenses" />
      </Field>
      <Field label="Attachments">
        <Attachments value={files} onChange={setFiles} />
      </Field>
    </Screen>
  );
}
