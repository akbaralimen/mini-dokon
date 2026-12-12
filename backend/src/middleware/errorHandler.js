// Xatolik middleware: 4 ta parametr oladi va eng oxirida ro‘yxatdan o‘tkaziladi.
// Yagona xato formati: { error: "xabar" }
function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  let status = err.statusCode || err.status || 500;
  let message = err.message;

  if (err.type === 'entity.parse.failed') {
    // express.json() noto‘g‘ri JSON olganda
    status = 400;
    message = 'So‘rov tanasi noto‘g‘ri JSON formatida';
  } else if (err.code === 'P2025') {
    // Prisma: yozuv topilmadi
    status = 404;
    message = 'Yozuv topilmadi';
  } else if (err.code === 'P2002') {
    // Prisma: unique cheklovi buzildi
    status = 409;
    message = 'Bunday yozuv allaqachon mavjud';
  }

  if (status >= 500) {
    console.error(err); // tafsilotni faqat serverda ko‘rsatamiz
    message = 'Serverda ichki xatolik yuz berdi';
  }

  res.status(status).json({ error: message });
}

module.exports = errorHandler;
