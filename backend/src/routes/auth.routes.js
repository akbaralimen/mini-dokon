// ROUTER qatlami (autentifikatsiya)
const router = require('express').Router();
const controller = require('../controllers/auth.controller');
const requireAuth = require('../middleware/requireAuth');
const { loginLimiter, registerLimiter } = require('../middleware/rateLimit');

// registerLimiter / loginLimiter — urinishlar sonini cheklaydi (parolni taxmin qilib topishdan himoya)
router.post('/register', registerLimiter, controller.register); // POST /api/auth/register — { username, password }
router.post('/login', loginLimiter, controller.login);          // POST /api/auth/login    — { username, password }
router.get('/me', requireAuth, controller.me);  // GET  /api/auth/me       — joriy foydalanuvchi

module.exports = router;
