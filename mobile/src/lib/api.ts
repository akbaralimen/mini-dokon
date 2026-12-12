import Constants from 'expo-constants';

// API manzili:
// 1) .env faylidagi EXPO_PUBLIC_API_URL bo‘lsa — o‘sha;
// 2) aks holda Expo dev-server turgan kompyuter IP manzili olinadi (masalan 192.168.1.5:8081 -> 192.168.1.5:3000)
function resolveBaseUrl() {
  const fromEnv = process.env.EXPO_PUBLIC_API_URL;
  if (fromEnv) return fromEnv.replace(/\/$/, '');
  const host = Constants.expoConfig?.hostUri?.split(':')[0];
  return `http://${host || 'localhost'}:3000/api`;
}

export const API_URL = resolveBaseUrl();

// Rasm manzili: «/images/olma.png» backend'dan olinadi, «https://...» o‘z holicha qoladi
export function imageSrc(url: string | null | undefined) {
  if (!url) return '';
  if (/^(https?:|data:)/i.test(url)) return url;
  return API_URL.replace(/\/api$/, '') + (url.startsWith('/') ? '' : '/') + url;
}

export type Role = 'user' | 'admin';
export type User = { id: number; username: string; role: Role };
export type AuthResult = { token: string; user: User };

export type Unit = 'dona' | 'kg';
export type QuantityByUnit = Partial<Record<Unit, number>>;

export type Product = {
  id: number;
  name: string;
  description: string | null;
  price: number;
  category: string;
  imageUrl: string | null;
  unit: Unit;
  stock: number;
};

export type CartItem = {
  id: number;
  productId: number;
  quantity: number;
  subtotal: number;
  product: Product;
};

export type Cart = { items: CartItem[]; totalQuantity: number; quantityByUnit: QuantityByUnit; totalPrice: number };

export type Stats = {
  productCount: number;
  outOfStockCount: number;
  categoryCount: number;
  categories: { category: string; count: number }[];
  cart: { lines: number; totalQuantity: number; quantityByUnit: QuantityByUnit; totalPrice: number };
};

export type ProductInput = {
  name: string;
  price: number;
  unit: Unit;
  category?: string;
  stock: number;
  imageUrl: string;
  description: string;
};

// Kirish tokeni xotirada turadi (telefonda saqlash — lib/storage.ts va AuthProvider ishi)
let token: string | null = null;
let unauthorizedHandler: () => void = () => {};

export const session = {
  getToken: () => token,
  setToken(value: string | null) {
    token = value;
  },
  // Server 401 qaytarsa (token eskirgan) — ilova foydalanuvchini kirish ekraniga yuboradi
  onUnauthorized(fn: () => void) {
    unauthorizedHandler = fn;
  },
};

async function request<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const isAuthCall = path === '/auth/login' || path === '/auth/register';
  const headers: Record<string, string> = {};
  if (body) headers['Content-Type'] = 'application/json';
  if (token && !isAuthCall) headers.Authorization = `Bearer ${token}`;

  let res: Response;
  try {
    res = await fetch(API_URL + path, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error(`Serverga ulanib bo‘lmadi (${API_URL}). Backend ishlayotganini va telefon kompyuter bilan bitta Wi-Fi’da ekanini tekshiring.`);
  }
  if (res.status === 204) return null as T;
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    if (res.status === 401 && token && !isAuthCall) {
      token = null;
      unauthorizedHandler();
    }
    throw new Error(data?.error || `Server xatosi: ${res.status}`);
  }
  return data as T;
}

function query(params: Record<string, string>) {
  const qs = Object.entries(params)
    .filter(([, v]) => v)
    .map(([k, v]) => `${k}=${encodeURIComponent(v)}`)
    .join('&');
  return qs ? `?${qs}` : '';
}

export const api = {
  register: (username: string, password: string) => request<AuthResult>('/auth/register', 'POST', { username, password }),
  login: (username: string, password: string) => request<AuthResult>('/auth/login', 'POST', { username, password }),
  me: () => request<{ user: User }>('/auth/me'),

  products: (params: { search?: string; category?: string } = {}) =>
    request<Product[]>('/products' + query({ search: params.search || '', category: params.category || '' })),
  product: (id: number | string) => request<Product>(`/products/${id}`),
  createProduct: (data: ProductInput) => request<Product>('/products', 'POST', data),
  replaceProduct: (id: number | string, data: ProductInput) => request<Product>(`/products/${id}`, 'PUT', data),
  deleteProduct: (id: number | string) => request<null>(`/products/${id}`, 'DELETE'),

  cart: () => request<Cart>('/cart'),
  addToCart: (productId: number, quantity = 1) => request<CartItem>('/cart', 'POST', { productId, quantity }),
  setQuantity: (id: number, quantity: number) => request<CartItem>(`/cart/${id}`, 'PATCH', { quantity }),
  removeFromCart: (id: number) => request<null>(`/cart/${id}`, 'DELETE'),
  clearCart: () => request<null>('/cart', 'DELETE'),

  stats: () => request<Stats>('/stats'),
};
