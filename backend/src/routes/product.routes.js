// ROUTER qatlami: URL va HTTP metodini controller ga bog‘laydi.
// Ro‘yxat va bitta mahsulotni ko‘rish ochiq; qo‘shish, o‘zgartirish va o‘chirish — faqat admin uchun (RBAC).
const router = require('express').Router();
const controller = require('../controllers/product.controller');
const requireAuth = require('../middleware/requireAuth');
const allow = require('../middleware/allow');

router.get('/', controller.list);          // GET    /api/products?search=&category=
router.get('/:id', controller.getOne);     // GET    /api/products/5
router.post('/', requireAuth, allow('admin'), controller.create);       // POST   /api/products
router.put('/:id', requireAuth, allow('admin'), controller.replace);    // PUT    /api/products/5
router.patch('/:id', requireAuth, allow('admin'), controller.update);   // PATCH  /api/products/5
router.delete('/:id', requireAuth, allow('admin'), controller.remove);  // DELETE /api/products/5

module.exports = router;
