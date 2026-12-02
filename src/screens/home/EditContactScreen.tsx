import React, { useState } from 'react';
import { Button, Field, Input, Screen } from '../../components/ui';
import { toast } from '../../components/feedback';
import { useApp } from '../../context/AppContext';
import { useNav } from '../../navigation/useNav';

/** "Edit contacts" — PATCH /employees/me/contact { personalPhone, personalEmail } */
export default function EditContactScreen() {
  const nav = useNav();
  const { employee, updateContact } = useApp();
  const [email, setEmail] = useState(employee.personalEmail);
  const [phone, setPhone] = useState(employee.personalPhone);
  const [err, setErr] = useState<{ email?: string; phone?: string }>({});

  const save = () => {
    const e: typeof err = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = 'Enter a valid email address.';
    if (phone.replace(/\D/g, '').length < 8) e.phone = 'Enter a valid phone number.';
    setErr(e);
    if (Object.keys(e).length) return;
    updateContact({ personalEmail: email, personalPhone: phone });
    toast('Contact details updated');
    nav.goBack();
  };

  return (
    <Screen footer={<Button title="Save Changes" onPress={save} />}>
      <Field label="Personal email" required error={err.email}>
        <Input icon="mail" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
      </Field>
      <Field label="Phone number" required error={err.phone}>
        <Input icon="phone" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
      </Field>
    </Screen>
  );
}
