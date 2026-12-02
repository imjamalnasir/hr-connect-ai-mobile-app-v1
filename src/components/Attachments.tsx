import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import { colors, fonts } from '../theme';
import { toast } from './feedback';

/** "Supporting documents" picker — JPG, PNG, WEBP or PDF up to 3MB, like the web forms. */
export function Attachments({ value, onChange, label = 'Add supporting documents' }: { value: string[]; onChange: (v: string[]) => void; label?: string }) {
  const pick = async () => {
    const res = await DocumentPicker.getDocumentAsync({ type: ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'], multiple: true, copyToCacheDirectory: false });
    if (res.canceled) return;
    const tooBig = res.assets.filter((a) => (a.size ?? 0) > 3 * 1024 * 1024);
    if (tooBig.length) toast('File too large', 'Each file must be 3MB or smaller.', 'error');
    onChange([...value, ...res.assets.filter((a) => (a.size ?? 0) <= 3 * 1024 * 1024).map((a) => a.name)]);
  };
  return (
    <View style={{ gap: 8 }}>
      {value.map((f, i) => (
        <View key={f + i} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10, borderRadius: 10, backgroundColor: colors.muted }}>
          <Feather name={f.endsWith('.pdf') ? 'file-text' : 'image'} size={16} color={colors.primary} />
          <Text style={{ flex: 1, fontFamily: fonts.regular, fontSize: 13.5, color: colors.foreground }} numberOfLines={1}>
            {f}
          </Text>
          <Pressable hitSlop={8} onPress={() => onChange(value.filter((_, j) => j !== i))}>
            <Feather name="x" size={16} color={colors.mutedForeground} />
          </Pressable>
        </View>
      ))}
      <Pressable
        onPress={pick}
        style={{ borderWidth: 1.5, borderStyle: 'dashed', borderColor: colors.secondary, borderRadius: 12, paddingVertical: 14, alignItems: 'center', gap: 4, backgroundColor: '#FCFAFB' }}
      >
        <Feather name="upload-cloud" size={20} color={colors.primary} />
        <Text style={{ fontFamily: fonts.medium, fontSize: 13.5, color: colors.primary }}>{label}</Text>
        <Text style={{ fontFamily: fonts.regular, fontSize: 11.5, color: colors.mutedForeground }}>JPG, PNG, WEBP or PDF · max 3MB</Text>
      </Pressable>
    </View>
  );
}

export function AttachmentList({ files }: { files: string[] }) {
  if (!files.length) return <Text style={{ fontFamily: fonts.regular, fontSize: 13, color: colors.mutedForeground }}>No attachments</Text>;
  return (
    <View style={{ gap: 6 }}>
      {files.map((f) => (
        <View key={f} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10, borderRadius: 10, backgroundColor: colors.muted }}>
          <Feather name={f.endsWith('.pdf') ? 'file-text' : 'image'} size={16} color={colors.primary} />
          <Text style={{ flex: 1, fontFamily: fonts.regular, fontSize: 13.5, color: colors.foreground }}>{f}</Text>
          <Feather name="download" size={16} color={colors.mutedForeground} />
        </View>
      ))}
    </View>
  );
}
