// Himoyalangan marshrutlar uchun: "Authorization: Bearer <token>" sarlavhasini tekshiradi
// va req.user = { id, username, role } qiladi. Rol har safar bazadan olinadi, shuning uchun o‘zgarsa darhol kuchga kiradi. Token yo‘q yoki yaroqsiz bo‘lsa — 401.
const prisma = require('../config/prisma');
const AppError = require('../utils/AppError');
const { verifyToken } = require('../utils/token');

async function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  if (!token) throw new AppError('Avval tizimga kiring', 401);

  const payload = verifyToken(token);
  if (!payload) throw new AppError('Sessiya tugagan, qayta kiring', 401);

  // Foydalanuvchi o‘chirib yuborilgan bo‘lsa, eski token ham ishlamaydi
  const user = await prisma.user.findUnique({ where: { id: payload.sub } });
  if (!user) throw new AppError('Sessiya tugagan, qayta kiring', 401);

  req.user = { id: user.id, username: user.username, role: user.role };
  next();
}

module.exports = requireAuth;
