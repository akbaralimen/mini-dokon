import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { imageSrc, type Product } from '@/lib/api';
import { useCart } from '@/lib/cart-context';
import { C, categoryMeta } from '@/lib/theme';

// ---------- Tugma ----------
type ButtonProps = {
  title: string;
  onPress: () => void;
  kind?: 'primary' | 'quiet' | 'danger';
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function Button({ title, onPress, kind = 'primary', disabled, style }: ButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        s.btn,
        kind === 'primary' && { backgroundColor: pressed ? C.lapisDeep : C.lapis },
        kind === 'quiet' && s.btnQuiet,
        kind === 'danger' && { backgroundColor: C.pomegranate },
        disabled && s.btnDisabled,
        pressed && kind !== 'primary' && { opacity: 0.75 },
        style,
      ]}>
      <Text style={[s.btnText, kind === 'quiet' && { color: C.ink }, disabled && { color: C.muted }]}>{title}</Text>
    </Pressable>
  );
}

// ---------- Mahsulot rasmi (rasm bo‘lmasa — kategoriya belgisi) ----------
export function ProductArt({ product, size = 'md' }: { product: Pick<Product, 'imageUrl' | 'category' | 'stock'>; size?: 'md' | 'lg' }) {
  const [broken, setBroken] = useState(false);
  const meta = categoryMeta(product.category);
  const soldOut = product.stock === 0;

  return (
    <View style={[s.art, size === 'lg' && s.artLg, { backgroundColor: meta.tint }, soldOut && { opacity: 0.55 }]}>
      {product.imageUrl && !broken ? (
        <Image source={{ uri: imageSrc(product.imageUrl) }} style={StyleSheet.absoluteFill} resizeMode="cover" onError={() => setBroken(true)} />
      ) : (
        <Text style={{ fontSize: size === 'lg' ? 96 : 44 }}>{meta.emoji}</Text>
      )}
    </View>
  );
}

// ---------- Miqdor: [−] 3 [+] ----------
export function Stepper({ value, min = 1, max = Infinity, unit, onChange }: { value: number; min?: number; max?: number; unit?: string; onChange: (v: number) => void }) {
  const minus = value <= min;
  const plus = value >= max;
  return (
    <View style={s.stepper}>
      <Pressable accessibilityLabel="Bittaga kamaytirish" disabled={minus} onPress={() => onChange(value - 1)} style={s.stepBtn} hitSlop={6}>
        <Text style={[s.stepSign, minus && s.stepOff]}>−</Text>
      </Pressable>
      <Text style={s.stepValue}>
        {value}
        {unit ? <Text style={s.stepUnit}> {unit}</Text> : null}
      </Text>
      <Pressable accessibilityLabel="Bittaga ko‘paytirish" disabled={plus} onPress={() => onChange(value + 1)} style={s.stepBtn} hitSlop={6}>
        <Text style={[s.stepSign, plus && s.stepOff]}>+</Text>
      </Pressable>
    </View>
  );
}

// ---------- Axlat qutisi belgisi (View'lardan chizilgan — qo‘shimcha kutubxona kerak emas) ----------
export function TrashIcon({ color, size = 20 }: { color: string; size?: number }) {
  const k = size / 20;
  const w = 1.8 * k;
  return (
    <View style={{ width: size, height: size }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {/* tutqich */}
      <View style={{ position: 'absolute', top: 0, left: 6 * k, width: 8 * k, height: 4 * k, borderWidth: w, borderBottomWidth: 0, borderTopLeftRadius: 2.5 * k, borderTopRightRadius: 2.5 * k, borderColor: color }} />
      {/* qopqoq */}
      <View style={{ position: 'absolute', top: 3 * k, left: 1 * k, width: 18 * k, height: w, borderRadius: w, backgroundColor: color }} />
      {/* quti */}
      <View style={{ position: 'absolute', top: 6 * k, left: 3 * k, width: 14 * k, height: 13 * k, borderWidth: w, borderTopWidth: 0, borderBottomLeftRadius: 3.5 * k, borderBottomRightRadius: 3.5 * k, borderColor: color }}>
        <View style={{ position: 'absolute', top: 2 * k, left: 3 * k, width: w, height: 6 * k, borderRadius: w, backgroundColor: color }} />
        <View style={{ position: 'absolute', top: 2 * k, right: 3 * k, width: w, height: 6 * k, borderRadius: w, backgroundColor: color }} />
      </View>
    </View>
  );
}

// ---------- Xato bloki ----------
export function ErrorBox({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <View style={s.error}>
      <Text style={s.errorText}>{message}</Text>
      {onRetry && <Button title="Qayta urinish" kind="quiet" onPress={onRetry} style={{ alignSelf: 'flex-start', marginTop: 10 }} />}
    </View>
  );
}

// ---------- Pastdagi xabar (toast) ----------
export function ToastHost() {
  const { toast } = useCart();
  const insets = useSafeAreaInsets();
  if (!toast) return null;
  return (
    <View pointerEvents="none" style={[s.toastWrap, { bottom: insets.bottom + 70 }]}>
      <View style={[s.toast, toast.kind === 'error' && { backgroundColor: C.pomegranate }]} accessibilityLiveRegion="polite">
        <Text style={s.toastText}>{toast.text}</Text>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  btn: { minHeight: 46, paddingHorizontal: 16, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  btnQuiet: { backgroundColor: C.surface, borderWidth: 1, borderColor: C.line },
  btnDisabled: { backgroundColor: C.line, borderColor: C.line },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 15 },

  art: { aspectRatio: 4 / 3, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  artLg: { aspectRatio: 16 / 11, borderRadius: 18 },

  stepper: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: C.line, borderRadius: 10, backgroundColor: C.surface },
  stepBtn: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center' },
  stepSign: { fontSize: 22, color: C.ink },
  stepOff: { color: '#b5bcc8' },
  stepUnit: { fontSize: 12, fontWeight: '500', color: C.muted },
  stepValue: { minWidth: 28, textAlign: 'center', fontWeight: '700', fontSize: 16, color: C.ink },

  error: { backgroundColor: '#fbe9ed', borderColor: '#efc2cc', borderWidth: 1, borderRadius: 10, padding: 14, margin: 16 },
  errorText: { color: '#7d1029', lineHeight: 20 },

  toastWrap: { position: 'absolute', left: 16, right: 16, alignItems: 'center' },
  toast: { backgroundColor: C.ink, borderRadius: 12, paddingVertical: 12, paddingHorizontal: 16, maxWidth: 420 },
  toastText: { color: '#fff', fontWeight: '600' },
});
