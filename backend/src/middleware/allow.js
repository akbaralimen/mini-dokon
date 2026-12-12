// Rol bo‘yicha avtorizatsiya (RBAC): allow('admin') — faqat shu rol egalariga ruxsat.
// requireAuth dan KEYIN qo‘yiladi. Rol mos kelmasa — 403 (kirgan, lekin ruxsati yo‘q); 401 esa kirmaganlarga.
const AppError = require('../utils/AppError');

const allow = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    throw new AppError('Bu amalni bajarish uchun ruxsat yo‘q', 403);
  }
  next();
};

module.exports = allow;
