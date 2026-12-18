// Unit testlar: parol xeshlash va JWT token (bazaga ulanmaydi).
const { hashPassword, verifyPassword, needsRehash } = require('../src/utils/password');
const { signToken, verifyToken } = require('../src/utils/token');

describe('password', () => {
  test('xeshlangan parol to‘g‘ri tekshiriladi', async () => {
    const hash = await hashPassword('maxfiy12345');
    expect(hash).not.toBe('maxfiy12345');
    expect(await verifyPassword('maxfiy12345', hash)).toBe(true);
    expect(await verifyPassword('boshqa12345', hash)).toBe(false);
    expect(needsRehash(hash)).toBe(false);
  });

  test('xesh bo‘lmasa (foydalanuvchi topilmasa) false qaytaradi', async () => {
    expect(await verifyPassword('nimadir123', null)).toBe(false);
  });
});

describe('token', () => {
  test('imzolangan token qayta o‘qiladi', () => {
    const token = signToken({ id: 7, role: 'admin' });
    const payload = verifyToken(token);
    expect(payload.sub).toBe(7);
    expect(payload.role).toBe('admin');
  });

  test('buzilgan token null qaytaradi', () => {
    const token = signToken({ id: 7, role: 'user' });
    expect(verifyToken(token.slice(0, -2) + 'xx')).toBeNull();
    expect(verifyToken('bu-token-emas')).toBeNull();
  });
});
