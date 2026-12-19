// CONTROLLER qatlami (statistika)
const statsService = require('../services/stats.service');

// GET /api/stats — katalog va savat bo‘yicha raqamlar
async function get(req, res) {
  const stats = await statsService.getStats(req.user.id);
  res.json(stats);
}

module.exports = { get };
