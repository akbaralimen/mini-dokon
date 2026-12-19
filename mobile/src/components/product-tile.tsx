import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Product } from '@/lib/api';
import { useCart } from '@/lib/cart-context';
import { C, formatNumber, formatQty } from '@/lib/theme';
import { Button, ProductArt } from './ui';

// Katalogdagi bitta mahsulot kartochkasi (veb ilovadagi ProductTile bilan bir xil)
export function ProductTile({ product }: { product: Product }) {
  const { add, quantityOf } = useCart();
  const inCart = quantityOf(product.id);
  // Omborda qolmagan bo‘lsa — tugma o‘chiriladi
  const soldOut = product.stock === 0;
  // Ombordagi hammasi savatda bo‘lsa — yana qo‘shib bo‘lmaydi
  const limit = !soldOut && inCart >= product.stock;

  return (
    <View style={s.tile}>
      <Pressable onPress={() => router.push(`/product/${product.id}`)} accessibilityRole="link" accessibilityLabel={product.name}>
        <ProductArt product={product} />
        <View style={s.body}>
          <Text style={s.name} numberOfLines={2}>{product.name}</Text>
          <Text style={s.meta}>{product.category}</Text>
          <Text style={s.price}>
            {formatNumber(product.price)} <Text style={s.cur}>{product.unit === 'kg' ? 'so‘m / kg' : 'so‘m'}</Text>
          </Text>
          <Text style={[s.stock, soldOut && { color: C.pomegranate }]}>
            {soldOut ? 'Tugagan' : `Omborda ${formatQty(product.stock, product.unit)}`}
          </Text>
          {inCart > 0 && <Text style={s.inCart}>Savatda {formatQty(inCart, product.unit)}</Text>}
        </View>
      </Pressable>
      <Button
        title={soldOut ? 'Tugagan' : limit ? 'Hammasi savatda' : 'Savatga'}
        onPress={() => add(product)}
        disabled={soldOut || limit}
        style={s.btn}
      />
    </View>
  );
}

const s = StyleSheet.create({
  tile: { flex: 1, backgroundColor: C.surface, borderRadius: 14, borderWidth: 1, borderColor: C.line, overflow: 'hidden', justifyContent: 'space-between' },
  body: { paddingHorizontal: 12, paddingTop: 10, gap: 2 },
  name: { fontSize: 15, fontWeight: '600', color: C.ink, lineHeight: 19 },
  meta: { fontSize: 12, color: C.muted },
  price: { fontSize: 19, fontWeight: '800', color: C.ink, marginTop: 6, letterSpacing: -0.3 },
  cur: { fontSize: 13, fontWeight: '500', color: C.muted, letterSpacing: 0 },
  stock: { fontSize: 12, color: C.leaf, fontWeight: '600' },
  inCart: { fontSize: 12, color: C.lapisDeep, fontWeight: '600' },
  btn: { margin: 12, minHeight: 40 },
});
