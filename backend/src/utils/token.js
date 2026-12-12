// Kirish tokeni: jsonwebtoken kutubxonasi bilan HS256 imzolangan JWT.
// Payload ochiq o‘qiladi, shuning uchun unga faqat kerakli minimum yoziladi: sub (kim) va role.
const jwt = require('jsonwebtoken');
const config = require('../config/env');

function signToken(user) {
  return jwt.sign({ sub: String(user.id), role: user.role }, config.jwtSecret, {
    algorithm: 'HS256',
    expiresIn: config.jwtExpiresIn,
  });
}

// Token to‘g‘ri va muddati tugamagan bo‘lsa payload'ni (sub — butun son), aks holda null qaytaradi.
// algorithms ro‘yxati aniq beriladi: "alg: none" hujumidan himoya.
function verifyToken(token) {
  try {
    const payload = jwt.verify(token, config.jwtSecret, { algorithms: ['HS256'] });
    const id = Number(payload.sub);
    return Number.isInteger(id) ? { ...payload, sub: id } : null;
  } catch {
    return null;
  }
}

module.exports = { signToken, verifyToken };
