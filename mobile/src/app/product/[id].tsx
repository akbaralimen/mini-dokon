import { router, Stack, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button, ErrorBox, ProductArt, Stepper } from '@/components/ui';
import { api, type Product } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { useCart } from '@/lib/cart-context';
import { C, formatNumber, formatQty } from '@/lib/theme';

// Bitta mahsulotning to‘liq ekrani: rasm, narx, savatga qo‘shish; admin uchun — tahrirlash va o‘chirish
export default function ProductScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { add, quantityOf, notify, refresh } = useCart();
  const { user } = useAuth();
  const [product, setProduct] = useState<Product | null>(null);
  const [error, setError] = useState('');
  const [qty, setQty] = useState(1);

  // Mahsulotni serverdan olish
  const load = useCallback(() => {
    setError('');
    api.product(id).then(setProduct).catch((e) => setError(e.message));
  }, [id]);

  // Tahrirlashdan qaytganda ham yangi ma'lumot ko‘rinsin
  useFocusEffect(load);

  if (error) return <ErrorBox message={error} onRetry={load} />;
  if (!product) return <Text style={s.loading}>Yuklanmoqda…</Text>;

  const inCart = quantityOf(product.id);
  // Yana qo‘shish mumkin bo‘lgan miqdor = ombordagi − savatdagi
  const available = Math.max(product.stock - inCart, 0);

  // O‘chirishdan oldin tasdiq so‘raydi; o‘chirilsa savatdagi qator ham yo‘qoladi
  const confirmDelete = () =>
    Alert.alert('Mahsulotni o‘chirish', `«${product.name}» o‘chirilsinmi?`, [
      { text: 'Bekor qilish', style: 'cancel' },
      {
        text: 'Ha, o‘chirish',
        style: 'destructive',
        onPress: async () => {
          try {
            await api.deleteProduct(product.id);
            await refresh(); // savatdagi qator ham o‘chadi (onDelete: Cascade)
            notify(`«${product.name}» o‘chirildi`);
            router.back();
          } catch (e) {
            notify((e as Error).message, 'error');
          }
        },
      },
    ]);

  return (
    <ScrollView style={{ backgroundColor: C.page }} contentContainerStyle={s.wrap}>
      <Stack.Screen options={{ title: product.name }} />
      <ProductArt product={product} size="lg" />

      <Text style={s.meta}>{product.category}</Text>
      <Text style={s.title}>{product.name}</Text>
      <Text style={s.price}>
        {formatNumber(product.price)} <Text style={s.cur}>{product.unit === 'kg' ? 'so‘m / kg' : 'so‘m'}</Text>
      </Text>
      {product.description ? <Text style={s.desc}>{product.description}</Text> : null}

      <View style={s.stockRow}>
        <Text style={[s.stock, product.stock === 0 && { color: C.pomegranate }]}>
          {product.stock === 0 ? 'Tugagan' : `Omborda ${formatQty(product.stock, product.unit)}`}
        </Text>
        {inCart > 0 && <Text style={s.inCart}>Savatda {formatQty(inCart, product.unit)}</Text>}
      </View>

      {available > 0 ? (
        <View style={s.buy}>
          <Stepper value={Math.min(qty, available)} max={available} unit={product.unit} onChange={setQty} />
          <Button
            title="Savatga qo‘shish"
            onPress={async () => {
              if (await add(product, Math.min(qty, available))) setQty(1);
            }}
            style={{ flex: 1 }}
          />
        </View>
      ) : product.stock > 0 ? (
        <Text style={s.hint}>Ombordagi hamma mahsulot savatingizda.</Text>
      ) : null}

      {user?.role === 'admin' && (
        <View style={s.admin}>
          <Button title="Tahrirlash" kind="quiet" onPress={() => router.push(`/product/edit/${product.id}`)} style={{ flex: 1 }} />
          <Button title="O‘chirish" kind="quiet" onPress={confirmDelete} style={{ flex: 1 }} />
        </View>
      )}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  wrap: { padding: 16, gap: 8, paddingBottom: 60 },
  loading: { padding: 16, color: C.muted },
  meta: { color: C.muted, marginTop: 10 },
  title: { fontSize: 28, fontWeight: '800', color: C.ink, letterSpacing: -0.6 },
  price: { fontSize: 32, fontWeight: '800', color: C.ink, letterSpacing: -0.6 },
  cur: { fontSize: 17, fontWeight: '500', color: C.muted, letterSpacing: 0 },
  desc: { color: C.muted, fontSize: 16, lineHeight: 23 },
  stockRow: { flexDirection: 'row', gap: 14 },
  stock: { color: C.leaf, fontWeight: '600' },
  inCart: { color: C.lapisDeep, fontWeight: '600' },
  buy: { flexDirection: 'row', gap: 12, marginTop: 8 },
  hint: { color: C.muted },
  admin: { flexDirection: 'row', gap: 12, marginTop: 20, paddingTop: 20, borderTopWidth: 1, borderColor: C.line },
});
