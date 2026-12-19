import Constants from 'expo-constants';

// Standart API manzili (kirish ekranidagi «Server manzili» bilan almashtirish mumkin):
// 1) .env faylidagi EXPO_PUBLIC_API_URL bo‘lsa — o‘sha;
// 2) aks holda Expo dev-server turgan kompyuter IP manzili olinadi (masalan 192.168.1.5:8081 -> 192.168.1.5:3000)
function resolveBaseUrl() {
  const fromEnv = process.env.EXPO_PUBLIC_API_URL;
  if (fromEnv) return fromEnv.replace(/\/$/, '');
  const host = Constants.expoConfig?.hostUri?.split(':')[0];
  return `http://${host || 'localhost'}:3000/api`;
}

const DEFAULT_URL = resolveBaseUrl();
let baseUrl = DEFAULT_URL;

// Joriy server manzili (telefonda saqlash — lib/storage.ts ishi); null — standart manzilga qaytish
export const server = {
  getUrl: () => baseUrl,
  setUrl(value: string | null) {
    baseUrl = value || DEFAULT_URL;
  },
};

// «172.20.10.2», «172.20.10.2:3000» yoki «https://api.dokon.uz» -> to‘liq API manzili; noto‘g‘ri bo‘lsa null
export function normalizeServerUrl(input: string): string | null {
  const m = /^(https?:\/\/)?([a-z0-9-]+(?:\.[a-z0-9-]+)*)(:\d{1,5})?(?:\/api)?\/*$/i.exec(input.trim());
  if (!m) return null;
  const [, scheme, host, port] = m;
  return `${(scheme || 'http://').toLowerCase()}${host}${port || (scheme ? '' : ':3000')}/api`;
}

// O‘lik manzilda ilova uzoq kutib qolmasligi uchun so‘rovga vaqt chegarasi
const TIMEOUT_MS = 10000;

async function fetchWithTimeout(url: string, init: RequestInit = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

// Manzilda haqiqatan Mini-do‘kon backend'i javob beryaptimi (GET /health)
export async function checkServer(url: string): Promise<boolean> {
  try {
    const res = await fetchWithTimeout(url.replace(/\/api$/, '/health'));
    return res.ok && (await res.json())?.status === 'ok';
  } catch {
    return false;
  }
}

// Rasm manzili: «/images/olma.png» backend'dan olinadi, «https://...» o‘z holicha qoladi
export function imageSrc(url: string | null | undefined) {
  if (!url) return '';
  if (/^(https?:|data:)/i.test(url)) return url;
  return baseUrl.replace(/\/api$/, '') + (url.startsWith('/') ? '' : '/') + url;
}

// Quyidagi turlar — serverdan keladigan ma’lumot shakllari (backend javoblariga mos)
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

// Serverga har qanday so‘rov shu funksiya orqali ketadi: manzil, token, JSON, vaqt chegarasi va xatolar bir joyda
async function request<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const isAuthCall = path === '/auth/login' || path === '/auth/register';
  const headers: Record<string, string> = {};
  if (body) headers['Content-Type'] = 'application/json';
  if (token && !isAuthCall) headers.Authorization = `Bearer ${token}`;

  let res: Response;
  try {
    res = await fetchWithTimeout(baseUrl + path, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error(`Serverga ulanib bo‘lmadi (${baseUrl}). Backend ishlayotganini va telefon kompyuter bilan bitta Wi-Fi’da ekanini tekshiring. Kompyuter IP manzili o‘zgargan bo‘lsa, kirish ekranida «Server manzili»ni yangilang.`);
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
