// Kutilgan (operatsion) xatolar uchun: xabar va HTTP status kodi bilan.
class AppError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
  }
}

module.exports = AppError;
