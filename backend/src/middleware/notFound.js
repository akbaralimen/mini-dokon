// Hech bir marshrut mos kelmasa: 404 (JSON formatda)
function notFound(req, res) {
  res.status(404).json({ error: `Marshrut topilmadi: ${req.method} ${req.originalUrl}` });
}

module.exports = notFound;
