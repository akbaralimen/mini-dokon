import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, View } from 'react-native';
import { ToastHost } from '@/components/ui';
import { AuthProvider, useAuth } from '@/lib/auth-context';
import { CartProvider } from '@/lib/cart-context';
import { C } from '@/lib/theme';

// Ildiz: kirish holati + savat holati + ekranlar steki
export default function RootLayout() {
  return (
    <AuthProvider>
      <CartProvider>
        <Screens />
      </CartProvider>
    </AuthProvider>
  );
}

// Kirgan bo‘lsa — asosiy ekranlar (tablar, mahsulot), kirmagan bo‘lsa — faqat kirish ekrani
function Screens() {
  const { user, ready } = useAuth();

  // Saqlangan token tekshirilguncha kirish ekrani miltillab ketmasligi uchun kutamiz
  if (!ready) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: C.page }}>
        <ActivityIndicator color={C.lapis} />
      </View>
    );
  }

  // Kirish holatiga qarab ekranlar to‘plami almashadi
  const signedIn = Boolean(user);

  return (
    <View style={{ flex: 1, backgroundColor: C.page }}>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: C.surface },
          headerTintColor: C.ink,
          headerTitleStyle: { fontWeight: '700' },
          contentStyle: { backgroundColor: C.page },
          headerBackTitle: 'Orqaga',
        }}>
        {/* Kirgan foydalanuvchi uchun ekranlar */}
        <Stack.Protected guard={signedIn}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="product/[id]" options={{ title: 'Mahsulot' }} />
          <Stack.Screen name="product/edit/[id]" options={{ title: 'Tahrirlash' }} />
        </Stack.Protected>
        {/* Kirmagan foydalanuvchi uchun faqat kirish ekrani */}
        <Stack.Protected guard={!signedIn}>
          <Stack.Screen name="login" options={{ headerShown: false }} />
        </Stack.Protected>
      </Stack>
      <ToastHost />
    </View>
  );
}
