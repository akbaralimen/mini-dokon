import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Button, ErrorBox } from '@/components/ui';
import { checkServer, normalizeServerUrl, server, session } from '@/lib/api';
import { clearServerUrl, clearToken, saveServerUrl } from '@/lib/storage';
import { C } from '@/lib/theme';

// «http://172.20.10.2:3000/api» -> «172.20.10.2:3000» (ekranda qisqa ko‘rinish)
const short = (url: string) => url.replace(/^http:\/\//, '').replace(/\/api$/, '');

// Server manzilini ilovaning o‘zida o‘zgartirish: Wi-Fi almashib, kompyuter IP si o‘zgarsa, APK ni qayta yig‘ish shart emas
export function ServerSettings({ onSaved }: { onSaved: () => void }) {
  const [open, setOpen] = useState(false);
  const [url, setUrl] = useState(server.getUrl());
  const [value, setValue] = useState(short(url));
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // Token eski serverniki — yangi serverga yuborilmasligi uchun o‘chiriladi
  const apply = async (next: string | null) => {
    server.setUrl(next);
    await (next ? saveServerUrl(next) : clearServerUrl());
    session.setToken(null);
    await clearToken();
    setUrl(server.getUrl());
    setValue(short(server.getUrl()));
    setError('');
    setOpen(false);
    onSaved();
  };

  // Kiritilgan manzilni tekshiradi (GET /health) — haqiqiy backend javob bersagina saqlaydi
  const save = async () => {
    if (busy) return;
    const next = normalizeServerUrl(value);
    if (!next) return setError('Manzil noto‘g‘ri. Masalan: 172.20.10.2');

    setBusy(true);
    setError('');
    // Ishlamaydigan manzil saqlanib qolmasligi uchun avval /health tekshiriladi
    if (await checkServer(next)) await apply(next);
    else setError(`${short(next)} javob bermadi. Backend yoqilganini va telefon kompyuter bilan bitta Wi-Fi’da ekanini tekshiring.`);
    setBusy(false);
  };

  if (!open) {
    return (
      <Pressable onPress={() => setOpen(true)} hitSlop={8} accessibilityRole="button" accessibilityLabel="Server manzilini o‘zgartirish">
        <Text style={s.summary}>
          Server: {short(url)} · <Text style={s.link}>O‘zgartirish</Text>
        </Text>
      </Pressable>
    );
  }

  return (
    <View style={s.box}>
      <Text style={s.label}>Server manzili</Text>
      <TextInput
        value={value}
        onChangeText={setValue}
        placeholder="172.20.10.2"
        placeholderTextColor="#8a93a3"
        accessibilityLabel="Server manzili"
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="url"
        returnKeyType="done"
        onSubmitEditing={save}
        style={s.input}
      />
      <Text style={s.hint}>Kompyuterning IP manzili: Windows’da ipconfig → IPv4 Address</Text>
      {error ? <ErrorBox message={error} /> : null}
      <Button title={busy ? 'Tekshirilmoqda…' : 'Tekshirish va saqlash'} onPress={save} disabled={busy} />
      <View style={s.row}>
        <Button title="Standart manzil" kind="quiet" onPress={() => apply(null)} disabled={busy} style={{ flex: 1 }} />
        <Button title="Bekor qilish" kind="quiet" onPress={() => { setValue(short(url)); setError(''); setOpen(false); }} disabled={busy} style={{ flex: 1 }} />
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  summary: { textAlign: 'center', color: C.muted, fontSize: 13 },
  link: { color: C.lapisDeep, fontWeight: '600' },
  box: { gap: 8, borderTopWidth: 1, borderTopColor: C.line, paddingTop: 14 },
  label: { fontWeight: '600', fontSize: 13, color: C.ink },
  input: { backgroundColor: C.surface, borderWidth: 1, borderColor: '#b9c1cd', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 12, fontSize: 16, color: C.ink },
  hint: { color: C.muted, fontSize: 12 },
  row: { flexDirection: 'row', gap: 8 },
});
