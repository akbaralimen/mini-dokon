// Parolni xavfsiz saqlash: bcrypt (har parolga alohida tuz, ataylab sekin xesh).
// Parolning o‘zi hech qachon saqlanmaydi va log'ga yozilmaydi.
const crypto = require('crypto');
const { promisify } = require('util');
const bcrypt = require('bcrypt');

const ROUNDS = 12; // cost factor: 2^12 raund
const scrypt = promisify(crypto.scrypt);

const hashPassword = (password) => bcrypt.hash(password, ROUNDS);

// Foydalanuvchi topilmaganda ham xuddi shuncha vaqt sarflash uchun (login mavjudligini vaqtdan bilib bo‘lmasin)
const DUMMY_HASH = bcrypt.hashSync('mini-dokon-dummy-parol', ROUNDS);

// Eski versiyada parollar scrypt bilan "tuz:xesh" ko‘rinishida saqlangan edi.
// Shunday hisoblar kira olishi uchun tekshiramiz, keyin esa bcrypt'ga yangilaymiz (needsRehash).
const isBcrypt = (stored) => /^\$2[aby]\$/.test(String(stored || ''));

async function verifyLegacyScrypt(password, stored) {
  const [saltHex, hashHex] = String(stored || '').split(':');
  if (!saltHex || !hashHex) return false;
  const expected = Buffer.from(hashHex, 'hex');
  const actual = await scrypt(password, Buffer.from(saltHex, 'hex'), expected.length);
  return actual.length === expected.length && crypto.timingSafeEqual(actual, expected);
}

async function verifyPassword(password, stored) {
  if (!stored) return bcrypt.compare(password, DUMMY_HASH).then(() => false);
  return isBcrypt(stored) ? bcrypt.compare(password, stored) : verifyLegacyScrypt(password, stored);
}

const needsRehash = (stored) => !isBcrypt(stored);

module.exports = { hashPassword, verifyPassword, needsRehash };
