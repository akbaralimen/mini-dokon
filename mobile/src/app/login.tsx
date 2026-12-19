import { useRef, useState, type ComponentRef, type Ref } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ServerSettings } from '@/components/server-settings';
import { Button, ErrorBox } from '@/components/ui';
import { useAuth } from '@/lib/auth-context';
import { C, MONO } from '@/lib/theme';

type InputRef = ComponentRef<typeof TextInput>;

// Login email shaklida bo‘lishi kerak (backend bilan bir xil qoida)
const LOGIN_RE = /^[a-z0-9._%+-]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/;

// Kirish va ro‘yxatdan o‘tish — chek ko‘rinishidagi bitta oyna, ikki varaq (veb ilovadagi bilan bir xil)
export default function LoginScreen() {
  const { login, register } = useAuth();
  const insets = useSafeAreaInsets();
  const passwordRef = useRef<InputRef>(null);
  const repeatRef = useRef<InputRef>(null);

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [repeat, setRepeat] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const isRegister = mode === 'register';

  const switchMode = (next: 'login' | 'register') => {
    setMode(next);
    setError('');
  };

  // Serverdagi qoidalar bilan bir xil: xatoni so‘rov yuborishdan oldin ko‘rsatamiz
  const validate = () => {
    const name = username.trim().toLowerCase();
    if (!name) return 'Loginni kiriting';
    if (isRegister && (name.length > 60 || !LOGIN_RE.test(name))) {
      return 'Login email shaklida bo‘lishi kerak, masalan: akbarali@gmail.com';
    }
    if (!password) return 'Parolni kiriting';
    if (isRegister && password.length < 8) return 'Parol kamida 8 belgidan iborat bo‘lishi kerak';
    if (isRegister && new TextEncoder().encode(password).length > 72) return 'Parol juda uzun (ko‘pi bilan 72 belgi)';
    if (isRegister && password !== repeat) return 'Ikkala parol bir xil emas';
    return '';
  };

  // «Kirish» / «Ro‘yxatdan o‘tish» bosilganda: tekshiradi va serverga yuboradi
  const submit = async () => {
    if (busy) return;
    const problem = validate();
    if (problem) return setError(problem);

    setBusy(true);
    setError('');
    try {
      await (isRegister ? register : login)(username, password);
      // Muvaffaqiyatli bo‘lsa, ildiz layout o‘zi asosiy ekranga o‘tkazadi
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: C.page }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        contentContainerStyle={[s.wrap, { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 }]}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="interactive">
        <View style={s.card}>
        <View style={s.paper}>
          <View style={s.head}>
            <Text style={[s.mono, s.shop]}>Mini-do‘kon</Text>
            <Text style={[s.mono, s.muted]}>{isRegister ? 'Yangi hisob ochish' : 'Kassaga kirish'}</Text>
          </View>

          <View style={s.rule}>
            {Array.from({ length: 60 }).map((_, i) => (
              <View key={i} style={s.dash} />
            ))}
          </View>

          <View style={s.tabs} accessibilityRole="tablist">
            <Tab title="Kirish" on={!isRegister} onPress={() => switchMode('login')} />
            <Tab title="Ro‘yxatdan o‘tish" on={isRegister} onPress={() => switchMode('register')} />
          </View>

          <Field
            label="Login"
            value={username}
            onChangeText={setUsername}
            placeholder="akbarali@gmail.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="username"
            textContentType="username"
            returnKeyType="next"
            onSubmitEditing={() => passwordRef.current?.focus()}
          />

          <Field
            ref={passwordRef}
            label="Parol"
            value={password}
            onChangeText={setPassword}
            placeholder={isRegister ? 'kamida 8 belgi' : undefined}
            secureTextEntry={!showPassword}
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete={isRegister ? 'new-password' : 'current-password'}
            textContentType={isRegister ? 'newPassword' : 'password'}
            returnKeyType={isRegister ? 'next' : 'go'}
            onSubmitEditing={isRegister ? () => repeatRef.current?.focus() : submit}
            right={
              <Pressable onPress={() => setShowPassword((v) => !v)} hitSlop={8} accessibilityRole="button" accessibilityLabel={showPassword ? 'Parolni yashirish' : 'Parolni ko‘rsatish'}>
                <Text style={s.toggle}>{showPassword ? 'Yashirish' : 'Ko‘rsatish'}</Text>
              </Pressable>
            }
          />

          {isRegister && (
            <Field
              ref={repeatRef}
              label="Parolni takrorlang"
              value={repeat}
              onChangeText={setRepeat}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="new-password"
              textContentType="newPassword"
              returnKeyType="go"
              onSubmitEditing={submit}
            />
          )}

          {error ? <ErrorBox message={error} /> : null}

          <Button title={busy ? 'Kutilmoqda…' : isRegister ? 'Hisob ochish' : 'Kirish'} onPress={submit} disabled={busy} style={{ marginTop: 4 }} />

          {!isRegister && (
            <Text style={s.hint}>
              Sinab ko‘rish uchun: login <Text style={s.hintBold}>demo</Text>, parol <Text style={s.hintBold}>demo12345</Text>
            </Text>
          )}

          <ServerSettings onSaved={() => setError('')} />
        </View>

        {/* Chekning tishli pastki cheti */}
        <View style={s.teeth}>
          {Array.from({ length: 40 }).map((_, i) => (
            <View key={i} style={s.tooth} />
          ))}
        </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// «Kirish» / «Ro‘yxatdan o‘tish» varaqlaridan biri
function Tab({ title, on, onPress }: { title: string; on: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="tab" accessibilityState={{ selected: on }} style={[s.tab, on && s.tabOn]}>
      <Text style={[s.tabText, on && { color: C.ink }]}>{title}</Text>
    </Pressable>
  );
}

// Sarlavhali kiritish maydoni (right — o‘ng tomondagi qo‘shimcha, masalan «Ko‘rsatish»)
function Field({ label, right, ref, ...props }: TextInputProps & { label: string; right?: React.ReactNode; ref?: Ref<InputRef> }) {
  return (
    <View style={s.field}>
      <Text style={s.label}>{label}</Text>
      <View>
        <TextInput ref={ref} {...props} placeholderTextColor="#8a93a3" style={[s.input, right ? { paddingRight: 92 } : null]} />
        {right ? <View style={s.right}>{right}</View> : null}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 16 },
  // Keng ekranda (veb) chek cho‘zilib ketmasligi uchun eni cheklanadi
  card: { width: '100%', maxWidth: 440, alignSelf: 'center' },
  paper: { backgroundColor: C.paper, paddingHorizontal: 18, paddingTop: 22, paddingBottom: 18, gap: 14 },
  head: { alignItems: 'center', gap: 2 },
  mono: { fontFamily: MONO, fontSize: 14, color: C.ink },
  shop: { fontSize: 18, fontWeight: '700' },
  muted: { color: C.muted },
  rule: { flexDirection: 'row', overflow: 'hidden', gap: 4, height: 2 },
  dash: { width: 6, height: 2, backgroundColor: '#b9c0cc' },
  tabs: { flexDirection: 'row', padding: 3, borderWidth: 1, borderColor: C.line, borderRadius: 12, backgroundColor: C.page },
  tab: { flex: 1, paddingVertical: 9, alignItems: 'center', borderRadius: 9 },
  tabOn: { backgroundColor: C.surface, shadowColor: '#17233a', shadowOpacity: 0.15, shadowRadius: 2, shadowOffset: { width: 0, height: 1 }, elevation: 1 },
  tabText: { fontWeight: '600', fontSize: 13, color: C.muted },
  field: { gap: 6 },
  label: { fontWeight: '600', fontSize: 13, color: C.ink },
  input: { backgroundColor: C.surface, borderWidth: 1, borderColor: '#b9c1cd', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 12, fontSize: 16, color: C.ink },
  right: { position: 'absolute', right: 12, top: 0, bottom: 0, justifyContent: 'center' },
  toggle: { fontWeight: '600', fontSize: 13, color: C.lapisDeep },
  hint: { textAlign: 'center', color: C.muted, fontSize: 13 },
  hintBold: { fontFamily: MONO, fontWeight: '700', color: C.ink },
  teeth: { flexDirection: 'row', overflow: 'hidden', height: 9 },
  tooth: { width: 0, height: 0, borderLeftWidth: 9, borderRightWidth: 9, borderTopWidth: 9, borderLeftColor: 'transparent', borderRightColor: 'transparent', borderTopColor: C.paper },
});
