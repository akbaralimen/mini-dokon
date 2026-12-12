// SERVICE qatlami (savat): savatga qo‘shish, miqdorni o‘zgartirish va jami summani hisoblash.
// Har bir foydalanuvchining savati alohida: barcha funksiyalar userId bilan ishlaydi.
// Hisob-kitoblar (jami summa, ombordagi qoldiqni tekshirish) shu qatlamda bajariladi.
const prisma = require('../config/prisma');
const AppError = require('../utils/AppError');
const productService = require('./product.service');

// Miqdor 1 yoki undan katta butun son bo‘lishi kerak
function parseQuantity(value) {
  const quantity = Number(value);
  if (!Number.isInteger(quantity) || quantity < 1) {
    throw new AppError('Miqdor (quantity) 1 yoki undan katta butun son bo‘lishi kerak', 400);
  }
  return quantity;
}

// Ombordagi qoldiqdan oshmasligini tekshirish
function checkStock(product, quantity) {
  if (quantity > product.stock) {
    throw new AppError(`"${product.name}" omborda faqat ${product.stock} ${product.unit} bor`, 400);
  }
}

// Savat: barcha qatorlar + har bir qator summasi + jami miqdor va jami summa
async function getCart(userId) {
  const rows = await prisma.cartItem.findMany({
    where: { userId },
    include: { product: true },
    orderBy: { createdAt: 'asc' },
  });

  const items = rows.map((row) => ({
    ...row,
    subtotal: row.quantity * row.product.price,
  }));

  const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = items.reduce((sum, item) => sum + item.subtotal, 0);

  // Dona va kg ni qo‘shib bo‘lmaydi, shuning uchun birlik bo‘yicha alohida: { dona: 5, kg: 3 }
  const quantityByUnit = {};
  for (const item of items) {
    quantityByUnit[item.product.unit] = (quantityByUnit[item.product.unit] || 0) + item.quantity;
  }

  return { items, totalQuantity, quantityByUnit, totalPrice };
}

// Boshqa foydalanuvchining qatori ham "topilmadi" (404) bo‘ladi — uning mavjudligi oshkor bo‘lmaydi
async function getItem(userId, id) {
  if (!Number.isInteger(Number(id))) throw new AppError('Savatda bunday qator topilmadi', 404);
  const item = await prisma.cartItem.findUnique({
    where: { id: Number(id) },
    include: { product: true },
  });
  if (!item || item.userId !== userId) throw new AppError('Savatda bunday qator topilmadi', 404);
  return item;
}

// Savatga qo‘shish: mahsulot savatda bo‘lsa — miqdori oshiriladi, bo‘lmasa — yangi qator
async function addItem(userId, { productId, quantity = 1 } = {}) {
  if (productId === undefined) throw new AppError('productId majburiy', 400);
  const qty = parseQuantity(quantity);
  const product = await productService.getById(productId); // yo‘q bo‘lsa 404

  const key = { userId_productId: { userId, productId: product.id } };
  const existing = await prisma.cartItem.findUnique({ where: key });
  const newQuantity = (existing ? existing.quantity : 0) + qty;
  checkStock(product, newQuantity);

  return prisma.cartItem.upsert({
    where: key,
    update: { quantity: newQuantity },
    create: { userId, productId: product.id, quantity: newQuantity },
    include: { product: true },
  });
}

// Miqdorni o‘zgartirish (savatdagi + / − tugmalari)
async function updateQuantity(userId, id, { quantity } = {}) {
  const item = await getItem(userId, id);
  const qty = parseQuantity(quantity);
  checkStock(item.product, qty);

  return prisma.cartItem.update({
    where: { id: item.id },
    data: { quantity: qty },
    include: { product: true },
  });
}

async function removeItem(userId, id) {
  const item = await getItem(userId, id);
  await prisma.cartItem.delete({ where: { id: item.id } });
}

// Foydalanuvchining savatini butunlay tozalash (boshqalarniki tegmaydi)
async function clear(userId) {
  await prisma.cartItem.deleteMany({ where: { userId } });
}

module.exports = { getCart, addItem, updateQuantity, removeItem, clear };
