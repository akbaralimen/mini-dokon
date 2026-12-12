// Barcha resurs routerlarini bir joyga yig‘amiz: /api/auth, /api/products, /api/cart, /api/stats
const router = require('express').Router();
const statsController = require('../controllers/stats.controller');
const requireAuth = require('../middleware/requireAuth');

router.use('/auth', require('./auth.routes'));
router.use('/products', require('./product.routes'));        // o‘qish ochiq, o‘zgartirish — faqat kirganlar uchun
router.use('/cart', requireAuth, require('./cart.routes'));  // savat — har kimning o‘ziniki
router.get('/stats', requireAuth, statsController.get);

module.exports = router;
