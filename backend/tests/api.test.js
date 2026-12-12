// API (integratsion) testlari: Express ilovasi supertest orqali, server portini ochmasdan chaqiriladi.
// Baza migratsiya va seed qilingan bo‘lishi kerak (npm run db:migrate && npm run db:seed; CI'da avtomatik).
// Test o‘zi uchun vaqtinchalik foydalanuvchi ochadi va oxirida uni savati bilan birga o‘chiradi.
const request = require('supertest');
const app = require('../src/app');
const prisma = require('../src/config/prisma');

const username = `ci-test-${Date.now()}@example.com`;
const password = 'testparol123';
let token;

afterAll(async () => {
  const user = await prisma.user.findUnique({ where: { username } });
  if (user) {
    await prisma.cartItem.deleteMany({ where: { userId: user.id } });
    await prisma.user.delete({ where: { id: user.id } });
  }
  await prisma.$disconnect();
});

describe('umumiy', () => {
  test('GET /health -> ok', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });

  test('noma’lum marshrut -> 404', async () => {
    const res = await request(app).get('/api/yoq-marshrut');
    expect(res.status).toBe(404);
    expect(res.body.error).toBeDefined();
  });
});

describe('mahsulotlar', () => {
  test('GET /api/products — ro‘yxat bo‘sh emas', async () => {
    const res = await request(app).get('/api/products');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThan(0);
  });

  test('qidiruv: ?search= bo‘yicha natija mos keladi', async () => {
    const res = await request(app).get('/api/products').query({ search: 'olma' });
    expect(res.status).toBe(200);
    for (const p of res.body) {
      expect(`${p.name} ${p.description || ''}`.toLowerCase()).toContain('olma');
    }
  });
});

describe('kirish va savat', () => {
  test('tokensiz savat -> 401', async () => {
    const res = await request(app).get('/api/cart');
    expect(res.status).toBe(401);
  });

  test('qisqa parol bilan ro‘yxatdan o‘tib bo‘lmaydi -> 400', async () => {
    const res = await request(app).post('/api/auth/register').send({ username, password: '123' });
    expect(res.status).toBe(400);
  });

  test('ro‘yxatdan o‘tish token qaytaradi', async () => {
    const res = await request(app).post('/api/auth/register').send({ username, password });
    expect(res.status).toBe(201);
    expect(res.body.token).toBeDefined();
    expect(res.body.user).toMatchObject({ username, role: 'user' });
    expect(res.body.user.passwordHash).toBeUndefined();
    token = res.body.token;
  });

  test('oddiy foydalanuvchi mahsulot qo‘sha olmaydi -> 403', async () => {
    const res = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Test', price: 1000 });
    expect(res.status).toBe(403);
  });

  test('savatga qo‘shish va jami summani hisoblash', async () => {
    const products = (await request(app).get('/api/products')).body;
    const product = products.find((p) => p.stock >= 2);

    const add = await request(app)
      .post('/api/cart')
      .set('Authorization', `Bearer ${token}`)
      .send({ productId: product.id, quantity: 2 });
    expect(add.status).toBe(201);

    const cart = await request(app).get('/api/cart').set('Authorization', `Bearer ${token}`);
    expect(cart.status).toBe(200);
    expect(cart.body.items).toHaveLength(1);
    expect(cart.body.totalPrice).toBe(product.price * 2);
  });

  test('savatni tozalash', async () => {
    const del = await request(app).delete('/api/cart').set('Authorization', `Bearer ${token}`);
    expect(del.status).toBe(204);
    const cart = await request(app).get('/api/cart').set('Authorization', `Bearer ${token}`);
    expect(cart.body.items).toHaveLength(0);
  });
});
