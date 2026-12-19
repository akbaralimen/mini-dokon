// Parolni xavfsiz saqlash: bcrypt (har parolga alohida tuz, ataylab sekin xesh).
// Parolning o‘zi hech qachon saqlanmaydi va log'ga yozilmaydi.
const bcrypt = require('bcrypt');

const ROUNDS = 12; // cost factor: 2^12 raund

// Parolni xeshga aylantiradi (bazaga shu xesh yoziladi)
const hashPassword = (password) => bcrypt.hash(password, ROUNDS);

// Foydalanuvchi topilmaganda ham xuddi shuncha vaqt sarflash uchun (login mavjudligini vaqtdan bilib bo‘lmasin)
const DUMMY_HASH = bcrypt.hashSync('mini-dokon-dummy-parol', ROUNDS);

// Kiritilgan parol saqlangan xeshga mos keladimi? stored yo‘q bo‘lsa (foydalanuvchi topilmadi) — doim false
async function verifyPassword(password, stored) {
  if (!stored) return bcrypt.compare(password, DUMMY_HASH).then(() => false);
  return bcrypt.compare(password, stored);
}

module.exports = { hashPassword, verifyPassword };
