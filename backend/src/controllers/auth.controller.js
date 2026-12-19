// CONTROLLER qatlami (autentifikatsiya)
const authService = require('../services/auth.service');

// Har bir controller funksiyasi: so‘rovdan ma’lumot oladi → service ga beradi → javob qaytaradi
async function register(req, res) {
  const result = await authService.register(req.body);
  res.status(201).json(result);
}

async function login(req, res) {
  const result = await authService.login(req.body);
  res.json(result);
}

async function me(req, res) {
  res.json({ user: await authService.me(req.user.id) });
}

module.exports = { register, login, me };
