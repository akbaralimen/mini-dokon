import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useCart } from '@/lib/cart-context';
import { C, MONO, formatNumber, formatQuantities, receiptDate } from '@/lib/theme';
import { Stepper, TrashIcon } from './ui';

// Uzuq chiziq: iOS'da bir tomonli borderStyle 'dashed' ko‘rinmaydi, shuning uchun chiziqchalardan yig‘iladi
function DashedRule() {
  return (
    <View style={s.rule}>
      {Array.from({ length: 60 }).map((_, i) => (
        <View key={i} style={s.dash} />
      ))}
    </View>
  );
}

// Savat — do‘kon cheki ko‘rinishida (veb ilovadagi bilan bir xil)
export function Receipt() {
  // Savat ma’lumoti va unga amallar (miqdorni o‘zgartirish, o‘chirish) — CartProvider dan olinadi
  const { cart, loaded, setQuantity, remove } = useCart();

  return (
    <View>
      <View style={s.paper}>
        <View style={s.head}>
          <Text style={[s.mono, s.shop]}>Mini-do‘kon</Text>
          <Text style={[s.mono, s.muted]}>Savat cheki</Text>
          <Text style={[s.mono, s.muted]}>{receiptDate()}</Text>
        </View>

        <DashedRule />

        {loaded && cart.items.length === 0 ? (
          <Text style={[s.mono, s.muted]}>Savat bo‘sh. Katalogdan mahsulot tanlab, «Savatga» tugmasini bosing.</Text>
        ) : (
          cart.items.map((item) => (
            <View key={item.id} style={s.line}>
              <Pressable onPress={() => router.push(`/product/${item.productId}`)}>
                <Text style={[s.mono, s.name]}>{item.product.name}</Text>
              </Pressable>
              <View style={s.row}>
                <Text style={[s.mono, s.muted]}>
                  {item.quantity} {item.product.unit} × {formatNumber(item.product.price)}
                </Text>
                <Text style={[s.mono, s.bold]}>{formatNumber(item.subtotal)}</Text>
              </View>
              <View style={s.edit}>
                <Stepper value={item.quantity} unit={item.product.unit} max={item.product.stock} onChange={(q) => setQuantity(item, q)} />
                <Pressable
                  onPress={() => remove(item)}
                  accessibilityRole="button"
                  accessibilityLabel={`${item.product.name} — savatdan olib tashlash`}
                  style={({ pressed }) => [s.removeBtn, pressed && s.removeBtnPressed]}>
                  <TrashIcon color={C.pomegranate} />
                </Pressable>
              </View>
              {item.quantity >= item.product.stock && <Text style={s.note}>Omborda boshqa qolmadi</Text>}
            </View>
          ))
        )}

        <DashedRule />

        <View style={s.row}>
          <Text style={s.mono}>Mahsulotlar soni</Text>
          <Text style={[s.mono, { flexShrink: 1, textAlign: 'right' }]}>{formatQuantities(cart.quantityByUnit)}</Text>
        </View>
        <View style={[s.row, { marginTop: 6 }]}>
          <Text style={[s.mono, s.grand]}>Jami</Text>
          <Text style={[s.mono, s.grand]}>{formatNumber(cart.totalPrice)} so‘m</Text>
        </View>
      </View>

      {/* Chekning tishli pastki cheti */}
      <View style={s.teeth}>
        {Array.from({ length: 40 }).map((_, i) => (
          <View key={i} style={s.tooth} />
        ))}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  paper: { backgroundColor: C.paper, paddingHorizontal: 18, paddingTop: 20, paddingBottom: 14 },
  head: { alignItems: 'center', gap: 2 },
  mono: { fontFamily: MONO, fontSize: 14, color: C.ink },
  shop: { fontSize: 17, fontWeight: '700' },
  muted: { color: C.muted },
  bold: { fontWeight: '700' },
  rule: { flexDirection: 'row', overflow: 'hidden', gap: 4, height: 2, marginVertical: 14 },
  dash: { width: 6, height: 2, backgroundColor: '#b9c0cc' },
  line: { marginBottom: 14 },
  name: { fontWeight: '700' },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  edit: { flexDirection: 'row', alignItems: 'center', gap: 16, marginTop: 8 },
  removeBtn: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: C.line, borderRadius: 10, backgroundColor: C.surface },
  removeBtnPressed: { backgroundColor: '#fbe9ed', borderColor: C.pomegranate },
  note: { color: C.muted, fontSize: 12, marginTop: 4 },
  grand: { fontSize: 18, fontWeight: '700' },
  teeth: { flexDirection: 'row', overflow: 'hidden', height: 9 },
  tooth: {
    width: 0,
    height: 0,
    borderLeftWidth: 9,
    borderRightWidth: 9,
    borderTopWidth: 9,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: C.paper,
  },
});
