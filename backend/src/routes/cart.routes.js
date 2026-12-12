// ROUTER qatlami (savat)
const router = require('express').Router();
const controller = require('../controllers/cart.controller');

router.get('/', controller.get);                  // GET    /api/cart        — savat + jami summa
router.post('/', controller.add);                 // POST   /api/cart        — { productId, quantity }
router.patch('/:id', controller.updateQuantity);  // PATCH  /api/cart/3      — { quantity }
router.delete('/:id', controller.removeItem);     // DELETE /api/cart/3
router.delete('/', controller.clear);             // DELETE /api/cart        — savatni tozalash

module.exports = router;
