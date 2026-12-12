// SERVICE qatlami (statistika): katalog va foydalanuvchining savati bo‘yicha raqamlar.
const prisma = require('../config/prisma');
const cartService = require('./cart.service');

async function getStats(userId) {
  const [productCount, outOfStockCount, groups, cart] = await Promise.all([
    prisma.product.count(),
    prisma.product.count({ where: { stock: 0 } }),
    prisma.product.groupBy({
      by: ['category'],
      _count: { _all: true },
      orderBy: { category: 'asc' },
    }),
    cartService.getCart(userId),
  ]);

  return {
    productCount,
    outOfStockCount,
    categoryCount: groups.length,
    categories: groups.map((g) => ({ category: g.category, count: g._count._all })),
    cart: {
      lines: cart.items.length,
      totalQuantity: cart.totalQuantity,
      quantityByUnit: cart.quantityByUnit,
      totalPrice: cart.totalPrice,
    },
  };
}

module.exports = { getStats };
