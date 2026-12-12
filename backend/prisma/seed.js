// Namuna ma’lumotlar: npm run db:seed
// Bazani tozalab, katalogga 12 ta mahsulot qo‘shadi va sinov uchun "demo" (user) va "admin" hisoblarini yaratadi.
const { PrismaClient } = require('@prisma/client');
const { hashPassword } = require('../src/utils/password');

const prisma = new PrismaClient();

// unit: 'dona' (donalab) yoki 'kg' (kilogrammlab). Rasmlar backend/public/images papkasida.
const products = [
  { name: 'Olma', description: 'Namangan olmasi, shirin va suvli', price: 18000, unit: 'kg', category: 'Mevalar', stock: 50, imageUrl: '/images/olma.jpg' },
  { name: 'Banan', description: 'Pishgan, sariq banan', price: 25000, unit: 'kg', category: 'Mevalar', stock: 40, imageUrl: '/images/banan.jpg' },
  { name: 'Anor', description: 'Qizil, donador anor', price: 30000, unit: 'kg', category: 'Mevalar', stock: 0, imageUrl: '/images/anor.jpg' },
  { name: 'Sut (1 l)', description: 'Pasterizatsiyalangan sut, 3,2%', price: 12000, unit: 'dona', category: 'Sut mahsulotlari', stock: 30, imageUrl: '/images/sut.jpg' },
  { name: 'Qatiq (0,5 l)', description: 'Uy qatig‘i', price: 9000, unit: 'dona', category: 'Sut mahsulotlari', stock: 25, imageUrl: '/images/qatiq.jpg' },
  { name: 'Pishloq (200 g)', description: 'Qattiq pishloq', price: 32000, unit: 'dona', category: 'Sut mahsulotlari', stock: 15, imageUrl: '/images/pishloq.jpg' },
  { name: 'Patir non', description: 'Tandirda yopilgan patir', price: 6000, unit: 'dona', category: 'Non va shirinliklar', stock: 60, imageUrl: '/images/patir-non.jpg' },
  { name: 'Shokolad (100 g)', description: 'Sutli shokolad', price: 15000, unit: 'dona', category: 'Non va shirinliklar', stock: 35, imageUrl: '/images/shokolad.jpg' },
  { name: 'Pechenye (300 g)', description: 'Sariyog‘li pechenye', price: 14000, unit: 'dona', category: 'Non va shirinliklar', stock: 20, imageUrl: '/images/pechenye.jpg' },
  { name: 'Mineral suv (1,5 l)', description: 'Gazsiz mineral suv', price: 5000, unit: 'dona', category: 'Ichimliklar', stock: 80, imageUrl: '/images/mineral-suv.jpg' },
  { name: 'Ko‘k choy (100 g)', description: 'Barg choy', price: 22000, unit: 'dona', category: 'Ichimliklar', stock: 18, imageUrl: '/images/kok-choy.jpg' },
  { name: 'Olma sharbati (1 l)', description: '100% tabiiy sharbat', price: 16000, unit: 'dona', category: 'Ichimliklar', stock: 22, imageUrl: '/images/olma-sharbati.jpg' },
];

// Sinov uchun tayyor foydalanuvchi (ro‘yxatdan o‘tmasdan kirib ko‘rish uchun)
// Sinov hisoblari: oddiy foydalanuvchi va admin (admin faqat shu yerda yaratiladi, ro‘yxatdan o‘tish orqali emas)
const ACCOUNTS = [
  { username: 'demo', password: 'demo12345', role: 'user' },
  { username: 'admin', password: 'admin12345', role: 'admin' },
];

async function main() {
  await prisma.cartItem.deleteMany();
  await prisma.product.deleteMany();

  // Foydalanuvchilar o‘chirilmaydi: sinov hisobi bo‘lmasa qo‘shiladi, bo‘lsa paroli va roli qayta o‘rnatiladi
  for (const { username, password, role } of ACCOUNTS) {
    const passwordHash = await hashPassword(password);
    await prisma.user.upsert({
      where: { username },
      update: { passwordHash, role },
      create: { username, passwordHash, role },
    });
  }

  for (const product of products) {
    await prisma.product.create({ data: product });
  }

  console.log(`Seed tayyor: ${products.length} ta mahsulot qo‘shildi.`);
  for (const a of ACCOUNTS) console.log(`  ${a.role.padEnd(5)} -> login "${a.username}", parol "${a.password}"`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
