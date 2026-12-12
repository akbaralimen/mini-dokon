// Express ilovasi: middleware lar, marshrutlar va xatolarni qayta ishlash.
const path = require('path');
const express = require('express');
const cors = require('cors');
const config = require('./config/env');
const routes = require('./routes');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');

const app = express();

// CORS: faqat ruxsat etilgan originlar (veb: Vite 5173, Expo web 8081). Ro‘yxatni CORS_ORIGIN bilan o‘zgartirish mumkin.
app.use(cors({ origin: config.corsOrigins, methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'] }));
app.use(express.json());

// Oddiy so‘rov loggeri
app.use((req, res, next) => {
  console.log(`${req.method} ${req.originalUrl}`);
  next();
});

// Mahsulot rasmlari: backend/public/images/olma.png -> http://localhost:3000/images/olma.png
app.use('/images', express.static(path.join(__dirname, '..', 'public', 'images'), { maxAge: '1d' }));

app.get('/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api', routes);

// Tartib muhim: avval 404, eng oxirida xatolik middleware
app.use(notFound);
app.use(errorHandler);

module.exports = app;
