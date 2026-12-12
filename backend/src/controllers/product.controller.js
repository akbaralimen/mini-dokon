// CONTROLLER qatlami: so‘rovni qabul qiladi, service ni chaqiradi va HTTP javob qaytaradi.
// Express 5 da async handler xatolari avtomatik errorHandler ga uzatiladi (try/catch kerak emas).
const productService = require('../services/product.service');

async function list(req, res) {
  const products = await productService.getAll(req.query);
  res.json(products);
}

async function getOne(req, res) {
  const product = await productService.getById(req.params.id);
  res.json(product);
}

async function create(req, res) {
  const product = await productService.create(req.body);
  res.status(201).json(product);
}

async function replace(req, res) {
  const product = await productService.replace(req.params.id, req.body);
  res.json(product);
}

async function update(req, res) {
  const product = await productService.update(req.params.id, req.body);
  res.json(product);
}

async function remove(req, res) {
  await productService.remove(req.params.id);
  res.status(204).end();
}

module.exports = { list, getOne, create, replace, update, remove };
