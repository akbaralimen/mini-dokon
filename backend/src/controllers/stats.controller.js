// CONTROLLER qatlami (statistika)
const statsService = require('../services/stats.service');

async function get(req, res) {
  const stats = await statsService.getStats(req.user.id);
  res.json(stats);
}

module.exports = { get };
