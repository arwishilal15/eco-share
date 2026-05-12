const jwt = require('jsonwebtoken');
const { User } = require('../models');
const { AppError } = require('../middlewares/error.middleware');

const generateToken = (user) => {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN }
  );
};

const register = async ({ name, email, password, role, phone }) => {
  const existing = await User.findOne({ where: { email } });
  if (existing) {
    throw new AppError('Email sudah terdaftar.', 409);
  }

  const user = await User.create({ name, email, password, role, phone });
  const token = generateToken(user);

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
};

const login = async ({ email, password }) => {
  const user = await User.findOne({ where: { email } });
  if (!user) {
    throw new AppError('Email atau password salah.', 401);
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new AppError('Email atau password salah.', 401);
  }

  const token = generateToken(user);

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
};

module.exports = { register, login };