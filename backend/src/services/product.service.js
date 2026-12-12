// SERVICE qatlami (mahsulotlar): biznes mantiq va Prisma bilan ishlash.
// Bu yerda req/res yo‘q — shuning uchun service ni testdan ham chaqirish mumkin.
const prisma = require('../config/prisma');
const AppError = require('../utils/AppError');

// Mahsulot o‘lchov birliklari: donalab yoki kilogrammlab sotiladi
const UNITS = ['dona', 'kg'];

// Kiruvchi ma'lumotni tekshirish va tozalash.
// partial = true bo‘lsa (PATCH), faqat yuborilgan maydonlar tekshiriladi.
function validate(data, partial = false) {
  const result = {};

  if (!partial || data.name !== undefined) {
    if (typeof data.name !== 'string' || data.name.trim() === '') {
      throw new AppError('Mahsulot nomi (name) majburiy', 400);
    }
    result.name = data.name.trim();
  }

  if (!partial || data.price !== undefined) {
    const price = Number(data.price);
    if (!Number.isInteger(price) || price <= 0) {
      throw new AppError('Narx (price) musbat butun son bo‘lishi kerak', 400);
    }
    result.price = price;
  }

  if (data.stock !== undefined) {
    const stock = Number(data.stock);
    if (!Number.isInteger(stock) || stock < 0) {
      throw new AppError('Ombordagi soni (stock) 0 yoki undan katta butun son bo‘lishi kerak', 400);
    }
    result.stock = stock;
  }

  if (data.unit !== undefined) {
    const unit = String(data.unit).trim().toLowerCase();
    if (!UNITS.includes(unit)) {
      throw new AppError('O‘lchov birligi (unit) "dona" yoki "kg" bo‘lishi kerak', 400);
    }
    result.unit = unit;
  }

  if (data.category !== undefined) {
    result.category = String(data.category).trim() || 'Boshqa';
  }
  if (data.description !== undefined) {
    result.description = data.description ? String(data.description).trim() : null;
  }
  if (data.imageUrl !== undefined) {
    result.imageUrl = data.imageUrl ? String(data.imageUrl).trim() : null;
  }

  return result;
}

// Ro‘yxat: ?search=olma — nomi yoki tavsifi bo‘yicha qidiruv, ?category=Mevalar — filtr
async function getAll({ search, category } = {}) {
  const where = {};

  if (search && search.trim()) {
    const q = search.trim();
    where.OR = [
      { name: { contains: q } },
      { description: { contains: q } },
    ];
  }
  if (category && category.trim()) {
    where.category = category.trim();
  }

  return prisma.product.findMany({ where, orderBy: { createdAt: 'desc' } });
}

async function getById(id) {
  // "abc" kabi noto‘g‘ri id Prisma'ga yetib bormasin (aks holda 500 xato bo‘ladi)
  if (!Number.isInteger(Number(id))) throw new AppError('Mahsulot topilmadi', 404);
  const product = await prisma.product.findUnique({ where: { id: Number(id) } });
  if (!product) throw new AppError('Mahsulot topilmadi', 404);
  return product;
}

async function create(data) {
  return prisma.product.create({ data: validate(data) });
}

// PUT: to‘liq almashtirish — berilmagan ixtiyoriy maydonlar standart qiymatga qaytadi.
async function replace(id, data) {
  const product = await getById(id); // yo‘q bo‘lsa 404
  return prisma.product.update({
    where: { id: product.id },
    data: { description: null, category: 'Boshqa', imageUrl: null, unit: 'dona', stock: 0, ...validate(data) },
  });
}

// PATCH: faqat yuborilgan maydonlar yangilanadi.
async function update(id, data) {
  const product = await getById(id);
  return prisma.product.update({ where: { id: product.id }, data: validate(data, true) });
}

async function remove(id) {
  const product = await getById(id);
  // Savatdagi qatori schema'dagi onDelete: Cascade tufayli o‘zi o‘chadi
  await prisma.product.delete({ where: { id: product.id } });
}

module.exports = { UNITS, getAll, getById, create, replace, update, remove };
