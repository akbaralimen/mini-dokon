import { useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { ProductTile } from '@/components/product-tile';
import { ErrorBox } from '@/components/ui';
import { api, type Product } from '@/lib/api';
import { C } from '@/lib/theme';

// Katalog ekrani: qidiruv, kategoriya filtri va mahsulotlar ro‘yxati (pastga tortib yangilash mumkin)
export default function CatalogScreen() {
  const params = useLocalSearchParams<{ cat?: string }>();
  // text — yozilayotgan qidiruv; search — 300 ms kutib, serverga yuboriladigan qiymat
  const [text, setText] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [categories, setCategories] = useState<string[]>([]);
  const [products, setProducts] = useState<Product[] | null>(null);
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  // Statistika ekranidan kategoriya bosilsa — shu filtr bilan ochiladi
  useEffect(() => {
    if (params.cat !== undefined) setCategory(params.cat);
  }, [params.cat]);

  // Qidiruv: yozish to‘xtagandan 300 ms keyin so‘rov yuboriladi
  useEffect(() => {
    const t = setTimeout(() => setSearch(text.trim()), 300);
    return () => clearTimeout(t);
  }, [text]);

  // Mahsulotlar va kategoriyalarni bir vaqtda (parallel) serverdan oladi
  const load = useCallback(async () => {
    setError('');
    try {
      const [list, stats] = await Promise.all([api.products({ search, category }), api.stats()]);
      setProducts(list);
      setCategories(stats.categories.map((c) => c.category));
    } catch (e) {
      setError((e as Error).message);
    }
  }, [search, category]);

  // Ekran ochilganda va qidiruv/filtr o‘zgarganda ro‘yxat yangilanadi
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  // Ro‘yxatni pastga tortganda qayta yuklash
  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  // Ro‘yxat tepasidagi qism: qidiruv maydoni va kategoriya tugmalari
  const header = (
    <View style={s.header}>
      <Text style={s.title}>Nima kerak?</Text>
      <View style={s.searchBox}>
        <TextInput
          value={text}
          onChangeText={setText}
          placeholder="Masalan: olma, sut yoki choy"
          placeholderTextColor="#8a93a3"
          style={s.search}
          returnKeyType="search"
          autoCorrect={false}
          accessibilityLabel="Mahsulot qidirish"
        />
        {text ? (
          <Pressable onPress={() => setText('')} style={s.clear} accessibilityLabel="Qidiruvni tozalash" hitSlop={8}>
            <Text style={s.clearText}>×</Text>
          </Pressable>
        ) : null}
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.chips}>
        {['', ...categories].map((c) => {
          const on = category === c;
          return (
            <Pressable key={c || 'all'} onPress={() => setCategory(c)} style={[s.chip, on && s.chipOn]} accessibilityState={{ selected: on }}>
              <Text style={[s.chipText, on && { color: '#fff' }]}>{c || 'Hammasi'}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {products && (
        <Text style={s.count}>
          {search ? `«${search}» bo‘yicha ` : ''}
          {products.length} dona mahsulot
        </Text>
      )}
      {error ? <ErrorBox message={error} onRetry={load} /> : null}
    </View>
  );

  return (
    <FlatList
      style={{ backgroundColor: C.page }}
      data={error ? [] : products || []}
      keyExtractor={(p) => String(p.id)}
      numColumns={2}
      columnWrapperStyle={{ gap: 12 }}
      contentContainerStyle={s.list}
      ListHeaderComponent={header}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      refreshing={refreshing}
      onRefresh={onRefresh}
      ListEmptyComponent={
        products && !error ? (
          <Text style={s.empty}>Hech narsa topilmadi. Boshqa so‘z bilan qidiring yoki «Hammasi» filtrini tanlang.</Text>
        ) : undefined
      }
      renderItem={({ item }) => <ProductTile product={item} />}
    />
  );
}

const s = StyleSheet.create({
  list: { padding: 16, gap: 12, paddingBottom: 100 },
  header: { gap: 12, marginBottom: 4 },
  title: { fontSize: 32, fontWeight: '800', color: C.ink, letterSpacing: -0.8 },
  searchBox: { justifyContent: 'center' },
  search: { backgroundColor: C.surface, borderWidth: 2, borderColor: C.ink, borderRadius: 14, paddingHorizontal: 16, paddingVertical: 13, paddingRight: 48, fontSize: 17, color: C.ink },
  clear: { position: 'absolute', right: 10, width: 32, height: 32, borderRadius: 16, backgroundColor: C.page, alignItems: 'center', justifyContent: 'center' },
  clearText: { fontSize: 20, color: C.ink, lineHeight: 22 },
  chips: { gap: 8, paddingRight: 16 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, borderWidth: 1, borderColor: C.line, backgroundColor: C.surface },
  chipOn: { backgroundColor: C.ink, borderColor: C.ink },
  chipText: { color: C.ink, fontWeight: '500' },
  count: { color: C.muted },
  empty: { color: C.muted, paddingVertical: 24, lineHeight: 21 },
});
