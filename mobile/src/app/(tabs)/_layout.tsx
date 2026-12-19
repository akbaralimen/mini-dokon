import { Tabs } from 'expo-router/js-tabs';
import { Pressable, Text, View } from 'react-native';
import { useAuth } from '@/lib/auth-context';
import { useCart } from '@/lib/cart-context';
import { C } from '@/lib/theme';

// Pastki tab belgisi (emoji); faol tab to‘liq ko‘rinadi, qolganlari xira
function Icon({ glyph, focused }: { glyph: string; focused: boolean }) {
  return <Text style={{ fontSize: 20, opacity: focused ? 1 : 0.45 }}>{glyph}</Text>;
}

// Sarlavhaning o‘ng tomonida: kim kirgani va «Chiqish»
function UserBox() {
  const { user, logout } = useAuth();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingRight: 14 }}>
      <Text numberOfLines={1} style={{ maxWidth: 150, color: C.muted, fontWeight: '600', fontSize: 13 }}>
        {user?.username}
      </Text>
      <Pressable
        onPress={logout}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel="Tizimdan chiqish"
        style={{ paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8, borderWidth: 1, borderColor: C.line, backgroundColor: C.surface }}>
        <Text style={{ color: C.ink, fontWeight: '600', fontSize: 13 }}>Chiqish</Text>
      </Pressable>
    </View>
  );
}

// Pastki menyu: Katalog, Savat, Statistika va (faqat admin uchun) «Qo‘shish»
export default function TabsLayout() {
  const { cart } = useCart();
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: C.lapis,
        tabBarInactiveTintColor: C.muted,
        tabBarLabelStyle: { fontWeight: '600' },
        headerStyle: { backgroundColor: C.surface },
        headerTitleStyle: { fontWeight: '700', color: C.ink },
        headerRight: () => <UserBox />,
        sceneStyle: { backgroundColor: C.page },
      }}>
      <Tabs.Screen
        name="index"
        options={{ title: 'Katalog', headerTitle: 'Mini-do‘kon', tabBarIcon: ({ focused }) => <Icon glyph="🏪" focused={focused} /> }}
      />
      <Tabs.Screen
        name="cart"
        options={{
          title: 'Savat',
          tabBarBadge: cart.items.length || undefined,
          tabBarBadgeStyle: { backgroundColor: C.lapis },
          tabBarIcon: ({ focused }) => <Icon glyph="🧺" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="add"
        options={{
          title: 'Qo‘shish',
          headerTitle: 'Yangi mahsulot',
          href: isAdmin ? undefined : null, // oddiy foydalanuvchiga bu varaq ko‘rinmaydi
          tabBarIcon: ({ focused }) => <Icon glyph="➕" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="stats"
        options={{ title: 'Statistika', tabBarIcon: ({ focused }) => <Icon glyph="📊" focused={focused} /> }}
      />
    </Tabs>
  );
}
