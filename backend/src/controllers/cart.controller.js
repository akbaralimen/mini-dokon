// CONTROLLER qatlami (savat)
const cartService = require('../services/cart.service');

// Har bir amal faqat kirgan foydalanuvchining (req.user) o‘z savati ustida bajariladi
async function get(req, res) {
  const cart = await cartService.getCart(req.user.id);
  res.json(cart);
}

async function add(req, res) {
  const item = await cartService.addItem(req.user.id, req.body);
  res.status(201).json(item);
}

async function updateQuantity(req, res) {
  const item = await cartService.updateQuantity(req.user.id, req.params.id, req.body);
  res.json(item);
}

async function removeItem(req, res) {
  await cartService.removeItem(req.user.id, req.params.id);
  res.status(204).end();
}

async function clear(req, res) {
  await cartService.clear(req.user.id);
  res.status(204).end();
}

module.exports = { get, add, updateQuantity, removeItem, clear };
