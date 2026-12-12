// SERVICE qatlami (autentifikatsiya): ro‘yxatdan o‘tish, kirish, joriy foydalanuvchi.
const prisma = require('../config/prisma');
const AppError = require('../utils/AppError');
const { hashPassword, verifyPassword, needsRehash } = require('../utils/password');
const { signToken } = require('../utils/token');

// Login — email manzil (masalan: akbarali@gmail.com). Eski oddiy loginlar (masalan: demo) kirishda ishlayveradi.
const LOGIN_RE = /^[a-z0-9._%+-]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/;
const LOGIN_MAX = 60;

// Ro‘yxatdan o‘tishda login: bo‘shliqlarsiz, kichik harflarda, to‘g‘ri email shaklida
function normalizeUsername(value) {
  const username = typeof value === 'string' ? value.trim().toLowerCase() : '';
  if (username.length > LOGIN_MAX || !LOGIN_RE.test(username)) {
    throw new AppError('Login email shaklida bo‘lishi kerak, masalan: akbarali@gmail.com', 400);
  }
  return username;
}

// Parol: kamida 8 belgi. bcrypt faqat dastlabki 72 baytni hisobga oladi, shuning uchun uzunligi cheklanadi
function checkPassword(value) {
  if (typeof value !== 'string' || value.length < 8) {
    throw new AppError('Parol kamida 8 belgidan iborat bo‘lishi kerak', 400);
  }
  if (Buffer.byteLength(value) > 72) {
    throw new AppError('Parol juda uzun (ko‘pi bilan 72 bayt, taxminan 72 belgi)', 400);
  }
  return value;
}

// Javobga parol xeshi hech qachon chiqmaydi
const publicUser = (user) => ({ id: user.id, username: user.username, role: user.role });
const session = (user) => ({ token: signToken(user), user: publicUser(user) });

async function register({ username, password } = {}) {
  const name = normalizeUsername(username);
  checkPassword(password);

  if (await prisma.user.findUnique({ where: { username: name } })) {
    throw new AppError('Bu login band, boshqasini tanlang', 409);
  }
  // Rol so‘rovdan olinmaydi: ro‘yxatdan o‘tgan har kim oddiy "user" bo‘ladi (admin faqat seed orqali)
  const user = await prisma.user.create({ data: { username: name, passwordHash: await hashPassword(password), role: 'user' } });
  return session(user);
}

async function login({ username, password } = {}) {
  const name = typeof username === 'string' ? username.trim().toLowerCase() : '';
  const user = name ? await prisma.user.findUnique({ where: { username: name } }) : null;
  // Login yoki parol qaysi biri xato ekanini oshkor qilmaymiz; foydalanuvchi bo‘lmasa ham xesh hisoblanadi
  const plain = typeof password === 'string' ? password : '';
  const ok = await verifyPassword(plain, user ? user.passwordHash : null);
  if (!user || !ok) throw new AppError('Login yoki parol noto‘g‘ri', 401);

  // Eski (scrypt) xesh bilan kirgan bo‘lsa, parolni bcrypt'ga yangilab qo‘yamiz
  if (needsRehash(user.passwordHash)) {
    await prisma.user.update({ where: { id: user.id }, data: { passwordHash: await hashPassword(plain) } });
  }
  return session(user);
}

async function me(userId) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new AppError('Tizimga qayta kiring', 401);
  return publicUser(user);
}

module.exports = { register, login, me };
