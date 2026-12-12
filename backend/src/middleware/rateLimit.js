// So‘rovlar sonini cheklash (brute-force va ommaviy ro‘yxatdan o‘tishdan himoya).
const { rateLimit } = require('express-rate-limit');
const config = require('../config/env');

const tooMany = (req, res) => {
  res.status(429).json({ error: 'Juda ko‘p urinish. Birozdan keyin qayta urinib ko‘ring' });
};

// Kirish: bir IP dan 15 daqiqada faqat xato urinishlar sanaladi (muvaffaqiyatli kirish hisobga olinmaydi)
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: config.loginRateMax,
  skipSuccessfulRequests: true,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  handler: tooMany,
});

// Ro‘yxatdan o‘tish: bir IP dan soatiga 20 tagacha yangi hisob
const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  handler: tooMany,
});

module.exports = { loginLimiter, registerLimiter };
