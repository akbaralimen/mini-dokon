// Prisma Client yagona (singleton) nusxasi: Node modul keshi tufayli
// butun ilova bo‘ylab bitta ulanish ishlatiladi.
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

module.exports = prisma;
