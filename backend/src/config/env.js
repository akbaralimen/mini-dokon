// Sozlamalar (.env) bir joyda o‘qiladi va server ishga tushganda tekshiriladi.
// Xato bo‘lsa — server darhol to‘xtaydi (noto‘g‘ri sozlama bilan jim ishlamaydi).
const isProduction = process.env.NODE_ENV === 'production';

// Ishlab chiqishda .env bo‘lmasa ham ishlashi uchun vaqtinchalik kalit. Productionda ishlatilmaydi.
const DEV_SECRET = 'mini-dokon-dev-kaliti-productionda-JWT_SECRET-bering';

function readSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    if (isProduction) throw new Error('Productionda JWT_SECRET o‘rnatilishi shart (kamida 32 belgi)');
    console.warn('Ogohlantirish: JWT_SECRET berilmagan, vaqtinchalik dev kalit ishlatilmoqda (.env ga JWT_SECRET yozing)');
    return DEV_SECRET;
  }
  if (secret.length < 32) throw new Error('JWT_SECRET kamida 32 belgidan iborat bo‘lishi kerak');
  return secret;
}

function readExpiresIn() {
  const value = process.env.JWT_EXPIRES_IN || '1h';
  if (!/^\d+[smhd]$/.test(value)) throw new Error('JWT_EXPIRES_IN noto‘g‘ri, masalan: 15m, 1h yoki 7d');
  return value;
}

// CORS: faqat ma’lum originlar (aniq ro‘yxat). Origin sarlavhasiz so‘rovlar (mobil ilova, Postman) bunga bog‘liq emas.
const DEFAULT_ORIGINS = ['http://localhost:5173', 'http://127.0.0.1:5173', 'http://localhost:8081', 'http://127.0.0.1:8081'];

function readOrigins() {
  const list = (process.env.CORS_ORIGIN || '').split(',').map((s) => s.trim()).filter(Boolean);
  return list.length ? list : DEFAULT_ORIGINS;
}

function readNumber(name, fallback) {
  const raw = process.env[name];
  if (raw === undefined || raw === '') return fallback;
  const value = Number(raw);
  if (!Number.isInteger(value) || value < 1) throw new Error(`${name} musbat butun son bo‘lishi kerak`);
  return value;
}

module.exports = {
  isProduction,
  jwtSecret: readSecret(),
  jwtExpiresIn: readExpiresIn(),
  corsOrigins: readOrigins(),
  loginRateMax: readNumber('LOGIN_RATE_MAX', 10),
};
