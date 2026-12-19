// Backend bilan ishlash uchun yagona joy.
// Manzil .env faylidagi VITE_API_URL dan olinadi (standart: http://localhost:3000/api)
const BASE = (import.meta.env.VITE_API_URL || 'http://localhost:3000/api').replace(/\/$/, '');

// Rasm manzili: «/images/olma.png» backend'dan olinadi, «https://...» o‘z holicha qoladi
const ORIGIN = BASE.replace(/\/api$/, '');
export function imageSrc(url) {
  if (!url) return '';
  if (/^(https?:|data:)/i.test(url)) return url;
  return ORIGIN + (url.startsWith('/') ? '' : '/') + url;
}

// Kirish tokeni brauzerda (localStorage) saqlanadi — sahifa yangilansa ham tizimdan chiqmaydi
const TOKEN_KEY = 'mini-dokon-token';
let token = null;
try {
  token = localStorage.getItem(TOKEN_KEY);
} catch {
  /* localStorage yopiq bo‘lsa, token faqat xotirada turadi */
}
let unauthorizedHandler = () => {};

export const session = {
  getToken: () => token,
  setToken(value) {
    token = value;
    try {
      if (value) localStorage.setItem(TOKEN_KEY, value);
      else localStorage.removeItem(TOKEN_KEY);
    } catch {
      /* e'tibor berilmaydi */
    }
  },
  // Server 401 qaytarsa (token eskirgan) — ilova foydalanuvchini kirish sahifasiga yuboradi
  onUnauthorized(fn) {
    unauthorizedHandler = fn;
  },
};

// Serverga har qanday so‘rov shu funksiya orqali ketadi: manzil, token, JSON va xatolarni bir joyda hal qiladi
async function request(path, { method = 'GET', body } = {}) {
  const isAuthCall = path === '/auth/login' || path === '/auth/register';
  const headers = {};
  if (body) headers['Content-Type'] = 'application/json';
  if (token && !isAuthCall) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(BASE + path, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error('Serverga ulanib bo‘lmadi. Backend ishga tushganini tekshiring: backend papkasida npm run dev');
  }

  // 204 — javob tanasi yo‘q (o‘chirish amallari)
  if (res.status === 204) return null;

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    if (res.status === 401 && token && !isAuthCall) {
      session.setToken(null);
      unauthorizedHandler();
    }
    throw new Error(data?.error || `Server xatosi: ${res.status}`);
  }
  return data;
}

// {search:'olma', category:''} → '?search=olma' (bo‘sh qiymatlar tashlab yuboriladi)
function query(params) {
  const clean = Object.entries(params).filter(([, v]) => v !== undefined && v !== '');
  const qs = new URLSearchParams(clean).toString();
  return qs ? `?${qs}` : '';
}

// Backend bilan ishlash uchun hamma funksiyalar: har biri bitta endpoint (GET/POST/PUT/PATCH/DELETE)
export const api = {
  // Autentifikatsiya
  register: (username, password) => request('/auth/register', { method: 'POST', body: { username, password } }),
  login: (username, password) => request('/auth/login', { method: 'POST', body: { username, password } }),
  me: () => request('/auth/me'),

  // Product
  products: (params = {}) => request('/products' + query(params)),
  product: (id) => request(`/products/${id}`),
  createProduct: (data) => request('/products', { method: 'POST', body: data }),
  replaceProduct: (id, data) => request(`/products/${id}`, { method: 'PUT', body: data }),
  deleteProduct: (id) => request(`/products/${id}`, { method: 'DELETE' }),

  // CartItem
  cart: () => request('/cart'),
  addToCart: (productId, quantity = 1) => request('/cart', { method: 'POST', body: { productId, quantity } }),
  setQuantity: (id, quantity) => request(`/cart/${id}`, { method: 'PATCH', body: { quantity } }),
  removeFromCart: (id) => request(`/cart/${id}`, { method: 'DELETE' }),
  clearCart: () => request('/cart', { method: 'DELETE' }),

  // Statistika
  stats: () => request('/stats'),
};
