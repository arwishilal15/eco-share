const authService = require('../services/auth.service');

const register = async (req, res) => {
  const { name, email, password, role, phone } = req.body;
  const result = await authService.register({ name, email, password, role, phone });

  res.status(201).json({
    success: true,
    message: 'Registrasi berhasil.',
    data: result,
  });
};

const login = async (req, res) => {
  const { email, password } = req.body;
  const result = await authService.login({ email, password });

  res.status(200).json({
    success: true,
    message: 'Login berhasil.',
    data: result,
  });
};

const getProfile = async (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Profil berhasil diambil.',
    data: req.user,
  });
};

module.exports = { register, login, getProfile };