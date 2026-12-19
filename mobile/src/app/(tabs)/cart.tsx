import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { Alert, RefreshControl, ScrollView, StyleSheet } from 'react-native';
import { Receipt } from '@/components/receipt';
import { Button } from '@/components/ui';
import { useCart } from '@/lib/cart-context';
import { C } from '@/lib/theme';

// Savat ekrani: chek ko‘rinishidagi ro‘yxat va «Savatni tozalash» tugmasi
export default function CartScreen() {
  const { cart, refresh, clear } = useCart();

  // Ekran ochilganda savat serverdan yangilanadi
  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh]),
  );

  // Tozalashdan oldin tasdiq so‘raydi (telefon oynasi)
  const confirmClear = () =>
    Alert.alert('Savatni tozalash', 'Savatdagi hamma mahsulot olib tashlansinmi?', [
      { text: 'Bekor qilish', style: 'cancel' },
      { text: 'Ha, tozalash', style: 'destructive', onPress: () => clear() },
    ]);

  return (
    <ScrollView
      style={{ backgroundColor: C.page }}
      contentContainerStyle={s.wrap}
      refreshControl={<RefreshControl refreshing={false} onRefresh={refresh} />}>
      <Receipt />
      {cart.items.length > 0 && <Button title="Savatni tozalash" kind="quiet" onPress={confirmClear} style={{ marginTop: 20 }} />}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  wrap: { padding: 16, paddingBottom: 120 },
});
