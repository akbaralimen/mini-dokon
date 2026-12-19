import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ErrorBox } from '@/components/ui';
import { api, type Stats } from '@/lib/api';
import { C, formatQuantities, formatSum } from '@/lib/theme';

// Statistika ekrani: mahsulotlar soni, tugaganlari, kategoriyalar va savat
export default function StatsScreen() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState('');

  // Ma’lumotni serverdan olish (xato bo‘lsa — «Qayta urinish» tugmasi chiqadi)
  const load = useCallback(() => {
    setError('');
    api.stats().then(setStats).catch((e) => setError(e.message));
  }, []);

  useFocusEffect(load);

  if (error) return <ErrorBox message={error} onRetry={load} />;
  if (!stats) return <Text style={s.loading}>Yuklanmoqda…</Text>;

  // Yuqoridagi to‘rtta katta raqam
  const figures = [
    { label: 'Katalogdagi mahsulotlar', value: String(stats.productCount) },
    { label: 'Tugagan mahsulotlar', value: String(stats.outOfStockCount), alert: stats.outOfStockCount > 0 },
    { label: 'Kategoriyalar', value: String(stats.categoryCount) },
    { label: 'Savatda', value: formatQuantities(stats.cart.quantityByUnit), sub: formatSum(stats.cart.totalPrice) },
  ];

  return (
    <ScrollView style={{ backgroundColor: C.page }} contentContainerStyle={s.wrap}>
      <View style={s.grid}>
        {figures.map((f) => (
          <View key={f.label} style={s.cell}>
            <Text style={s.label}>{f.label}</Text>
            <Text style={[s.value, f.alert && { color: C.pomegranate }]}>{f.value}</Text>
            {f.sub && <Text style={s.sub}>{f.sub}</Text>}
          </View>
        ))}
      </View>

      <Text style={s.section}>Kategoriyalar bo‘yicha</Text>
      <View style={s.table}>
        {stats.categories.map((c, i) => (
          <Pressable
            key={c.category}
            onPress={() => router.navigate({ pathname: '/', params: { cat: c.category } })}
            style={[s.tr, i > 0 && s.trBorder]}>
            <Text style={s.td}>{c.category}</Text>
            <Text style={s.td}>{c.count} dona</Text>
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  wrap: { padding: 16, paddingBottom: 100 },
  loading: { padding: 16, color: C.muted },
  grid: { flexDirection: 'row', flexWrap: 'wrap', backgroundColor: C.surface, borderRadius: 14, borderWidth: 1, borderColor: C.line, overflow: 'hidden' },
  cell: { width: '50%', padding: 16, gap: 4, borderColor: C.line, borderRightWidth: StyleSheet.hairlineWidth, borderBottomWidth: StyleSheet.hairlineWidth },
  label: { color: C.muted, fontSize: 13 },
  value: { fontSize: 30, fontWeight: '800', color: C.ink, letterSpacing: -0.5 },
  sub: { color: C.muted, fontWeight: '600' },
  section: { fontSize: 18, fontWeight: '700', color: C.ink, marginTop: 28, marginBottom: 10 },
  table: { backgroundColor: C.surface, borderRadius: 14, borderWidth: 1, borderColor: C.line },
  tr: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 14 },
  trBorder: { borderTopWidth: 1, borderColor: C.line },
  td: { fontSize: 15, color: C.ink },
});
