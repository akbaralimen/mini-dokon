import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { api, type Product, type Unit } from '@/lib/api';
import { useCart } from '@/lib/cart-context';
import { C, UNITS } from '@/lib/theme';
import { Button, ErrorBox } from './ui';

// Bo‘sh forma. Maydonlar matn ko‘rinishida saqlanadi, yuborishda songa aylantiriladi
const EMPTY = { name: '', price: '', unit: 'dona' as Unit, category: '', stock: '', imageUrl: '', description: '' };
type FormState = typeof EMPTY;

// Qo‘shish (id yo‘q) va tahrirlash (id bor) uchun bitta forma
export function ProductForm({ id }: { id?: string }) {
  const editing = Boolean(id);
  const { notify, refresh } = useCart();
  const [form, setForm] = useState<FormState>(EMPTY);
  const [categories, setCategories] = useState<string[]>([]);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    // Mavjud kategoriyalar — tayyor takliflar sifatida chiqadi
    api.stats().then((st) => setCategories(st.categories.map((c) => c.category))).catch(() => {});
  }, []);

  useEffect(() => {
    // Tahrirlashda (id bor) — mahsulotni olib, formani to‘ldiramiz
    if (!id) return;
    api
      .product(id)
      .then((p: Product) =>
        setForm({
          name: p.name,
          price: String(p.price),
          unit: p.unit || 'dona',
          category: p.category,
          stock: String(p.stock),
          imageUrl: p.imageUrl || '',
          description: p.description || '',
        }),
      )
      .catch((e) => setError(e.message));
  }, [id]);

  // Bitta maydon o‘zgarganda faqat o‘sha maydon yangilanadi
  const set = (field: keyof FormState) => (value: string) => setForm((f) => ({ ...f, [field]: value }));
  // Kilogrammlab sotiladigan mahsulotda narx «1 kg uchun» deb yoziladi
  const kg = form.unit === 'kg';

  // «Saqlash»: tahrirlashda PUT, yangi mahsulotda POST yuboradi
  const save = async () => {
    setError('');
    setSaving(true);
    const payload = {
      name: form.name,
      price: Number(form.price),
      unit: form.unit,
      category: form.category.trim() || undefined,
      stock: form.stock === '' ? 0 : Number(form.stock),
      imageUrl: form.imageUrl,
      description: form.description,
    };
    try {
      const saved = id ? await api.replaceProduct(id, payload) : await api.createProduct(payload);
      if (editing) await refresh();
      notify(editing ? 'O‘zgarishlar saqlandi' : `«${saved.name}» katalogga qo‘shildi`);
      if (editing) router.back();
      else {
        setForm(EMPTY);
        router.push(`/product/${saved.id}`);
      }
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={{ backgroundColor: C.page }} contentContainerStyle={s.wrap} keyboardShouldPersistTaps="handled" keyboardDismissMode="interactive">
        <Field label="Nomi" value={form.name} onChangeText={set('name')} placeholder="Masalan: Olma" />
        <View style={s.field}>
          <Text style={s.label}>Nimada sotiladi</Text>
          <View style={s.chips}>
            {UNITS.map((u) => (
              <Pressable key={u} onPress={() => setForm((f) => ({ ...f, unit: u }))} style={[s.chip, form.unit === u && s.chipOn]}>
                <Text style={[s.chipText, form.unit === u && { color: '#fff' }]}>{u === 'kg' ? 'Kilogrammlab (kg)' : 'Donalab (dona)'}</Text>
              </Pressable>
            ))}
          </View>
        </View>
        <View style={s.row}>
          <Field label={kg ? 'Narxi, 1 kg uchun, so‘m' : 'Narxi, so‘m'} value={form.price} onChangeText={set('price')} keyboardType="number-pad" style={{ flex: 1 }} />
          <Field label={`Omborda, ${form.unit}`} value={form.stock} onChangeText={set('stock')} keyboardType="number-pad" placeholder="0" style={{ flex: 1 }} />
        </View>

        <Field label="Kategoriya" value={form.category} onChangeText={set('category')} placeholder="Tanlang yoki yangisini yozing" />
        <View style={s.chips}>
          {categories.map((c) => (
            <Pressable key={c} onPress={() => set('category')(c)} style={[s.chip, form.category === c && s.chipOn]}>
              <Text style={[s.chipText, form.category === c && { color: '#fff' }]}>{c}</Text>
            </Pressable>
          ))}
        </View>

        <Field label="Rasm havolasi (ixtiyoriy)" value={form.imageUrl} onChangeText={set('imageUrl')} placeholder="https://..." autoCapitalize="none" keyboardType="url" />
        <Field label="Tavsif (ixtiyoriy)" value={form.description} onChangeText={set('description')} multiline />

        {error ? <ErrorBox message={error} /> : null}

        <Button title={saving ? 'Saqlanmoqda…' : editing ? 'O‘zgarishlarni saqlash' : 'Katalogga qo‘shish'} onPress={save} disabled={saving} style={{ marginTop: 8 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// Sarlavhali kiritish maydoni
function Field({ label, style, multiline, ...props }: React.ComponentProps<typeof TextInput> & { label: string }) {
  return (
    <View style={[s.field, style]}>
      <Text style={s.label}>{label}</Text>
      <TextInput
        {...props}
        multiline={multiline}
        placeholderTextColor="#8a93a3"
        style={[s.input, multiline && { minHeight: 90, textAlignVertical: 'top' }]}
      />
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { padding: 16, gap: 14, paddingBottom: 40 },
  row: { flexDirection: 'row', gap: 12 },
  field: { gap: 6 },
  label: { fontWeight: '600', fontSize: 13, color: C.ink },
  input: { backgroundColor: C.surface, borderWidth: 1, borderColor: '#b9c1cd', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 11, fontSize: 16, color: C.ink },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: -4 },
  chip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999, borderWidth: 1, borderColor: C.line, backgroundColor: C.surface },
  chipOn: { backgroundColor: C.ink, borderColor: C.ink },
  chipText: { color: C.ink, fontSize: 13, fontWeight: '500' },
});
