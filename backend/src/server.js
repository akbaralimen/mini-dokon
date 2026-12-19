// Kirish nuqtasi: .env ni o‘qiydi va serverni ishga tushiradi.
require('dotenv').config();
const app = require('./app');

// Port .env dagi PORT dan olinadi; bo‘lmasa 3000
const PORT = process.env.PORT || 3000;

// 0.0.0.0 — telefon (Expo Go) ham kompyuterning IP manzili orqali ulana olishi uchun
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Mini-do'kon API ishga tushdi: http://localhost:${PORT}`);
});
