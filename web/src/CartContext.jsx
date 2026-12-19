import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { api } from './api';
import { useAuth } from './AuthContext';

// Savat holati (kirgan foydalanuvchiniki) butun ilova uchun bitta: sarlavhadagi tugma, katalogdagi chek va savat sahifasi
const CartContext = createContext(null);
const EMPTY = { items: [], totalQuantity: 0, totalPrice: 0 };

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [cart, setCart] = useState(EMPTY);
  const [loaded, setLoaded] = useState(false);
  // toast — ekran pastidagi qisqa xabar («savatga qo‘shildi» va h.k.)
  const [toast, setToast] = useState(null);
  // Oxirgi qo‘shilgan qator (chekda ajratib ko‘rsatish uchun)
  const [lastAddedId, setLastAddedId] = useState(null);
  const timer = useRef();

  // Xabar ko‘rsatadi va 3,5 soniyadan keyin o‘zi yo‘qoladi (kind: 'ok' yoki 'error')
  const notify = useCallback((text, kind = 'ok') => {
    clearTimeout(timer.current);
    setToast({ text, kind, key: Date.now() });
    timer.current = setTimeout(() => setToast(null), 3500);
  }, []);

  // Savatni serverdan qayta olish
  const refresh = useCallback(async () => {
    try {
      setCart(await api.cart());
    } catch (e) {
      notify(e.message, 'error');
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
    async (action, successText) => {
      try {
        const result = await action();
        await refresh();
        if (successText) notify(successText);
        return { ok: true, result };
      } catch (e) {
        notify(e.message, 'error');
        return { ok: false };
      }
    },
    [refresh, notify],
  );

  // Savatga qo‘shish. Muvaffaqiyatli bo‘lsa true qaytaradi
  const add = async (product, quantity = 1) => {
    const r = await run(() => api.addToCart(product.id, quantity), `«${product.name}» savatga qo‘shildi`);
    if (r.ok) setLastAddedId(r.result.id);
    return r.ok;
  };

  // Boshqa sahifalarga beriladigan hamma narsa: savat, xabar va savat bilan ishlaydigan funksiyalar
  const value = {
    cart,
    loaded,
    toast,
    lastAddedId,
    notify,
    refresh,
    add,
    setQuantity: (item, quantity) => run(() => api.setQuantity(item.id, quantity)),
    remove: (item) => run(() => api.removeFromCart(item.id), `«${item.product.name}» savatdan olib tashlandi`),
    clear: () => run(() => api.clearCart(), 'Savat tozalandi'),
    quantityOf: (productId) => cart.items.find((i) => i.productId === productId)?.quantity || 0,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export const useCart = () => useContext(CartContext);
