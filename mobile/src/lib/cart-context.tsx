import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { api, type Cart, type CartItem, type Product } from './api';
import { useAuth } from './auth-context';

type Toast = { text: string; kind: 'ok' | 'error'; key: number } | null;

type CartContextValue = {
  cart: Cart;
  loaded: boolean;
  toast: Toast;
  notify: (text: string, kind?: 'ok' | 'error') => void;
  refresh: () => Promise<void>;
  add: (product: Product, quantity?: number) => Promise<boolean>;
  setQuantity: (item: CartItem, quantity: number) => Promise<boolean>;
  remove: (item: CartItem) => Promise<boolean>;
  clear: () => Promise<boolean>;
  quantityOf: (productId: number) => number;
};

// Bo‘sh savat (kirishdan oldin yoki chiqqandan keyin)
const EMPTY: Cart = { items: [], totalQuantity: 0, quantityByUnit: {}, totalPrice: 0 };
const CartContext = createContext<CartContextValue | null>(null);

// Savat holati (kirgan foydalanuvchiniki) hamma ekranlar uchun bitta (tab belgisi, katalog, savat ekrani)
export function CartProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [cart, setCart] = useState<Cart>(EMPTY);
  const [loaded, setLoaded] = useState(false);
  const [toast, setToast] = useState<Toast>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  // Pastda qisqa xabar ko‘rsatadi va bir necha soniyadan keyin yo‘qotadi
  const notify = useCallback((text: string, kind: 'ok' | 'error' = 'ok') => {
    clearTimeout(timer.current);
    setToast({ text, kind, key: Date.now() });
    timer.current = setTimeout(() => setToast(null), 3000);
  }, []);

  // Savatni serverdan qayta olish
  const refresh = useCallback(async () => {
    try {
      setCart(await api.cart());
    } catch (e) {
      notify((e as Error).message, 'error');
    } finally {
      setLoaded(true);
    }
  }, [notify]);

  // Savat har bir foydalanuvchiniki: kirganda yuklanadi, chiqqanda tozalanadi
  useEffect(() => {
    if (user) {
      refresh();
    } else {
      setCart(EMPTY);
      setLoaded(false);
    }
  }, [user, refresh]);

  // Har bir amaldan keyin savat serverdan qayta olinadi — jami summa backend'da hisoblanadi
  const run = useCallback(
    async (action: () => Promise<unknown>, successText?: string) => {
      try {
        await action();
        await refresh();
        if (successText) notify(successText);
        return true;
      } catch (e) {
        notify((e as Error).message, 'error');
        return false;
      }
    },
    [refresh, notify],
  );

  const value: CartContextValue = {
    cart,
    loaded,
    toast,
    notify,
    refresh,
    add: (product, quantity = 1) => run(() => api.addToCart(product.id, quantity), `«${product.name}» savatga qo‘shildi`),
    setQuantity: (item, quantity) => run(() => api.setQuantity(item.id, quantity)),
    remove: (item) => run(() => api.removeFromCart(item.id), `«${item.product.name}» savatdan olib tashlandi`),
    clear: () => run(() => api.clearCart(), 'Savat tozalandi'),
    quantityOf: (productId) => cart.items.find((i) => i.productId === productId)?.quantity || 0,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart CartProvider ichida ishlatilishi kerak');
  return ctx;
}
