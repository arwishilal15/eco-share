// Entry point - Eco-Share API Server
require('dotenv').config();
require('express-async-errors');

const express = require('express');
const cors = require('cors');
const { sequelize } = require('./src/models');
const { errorHandler } = require('./src/middlewares/error.middleware');

const authRoutes = require('./src/routes/auth.routes');
const itemRoutes = require('./src/routes/item.routes');
const rentalRoutes = require('./src/routes/rental.routes');

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/items', itemRoutes);
app.use('/api/rentals', rentalRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'Eco-Share API is running!' });
});

// 404
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route tidak ditemukan.' });
});

// Global error handler
app.use(errorHandler);

// Start server
const startServer = async () => {
  try {
    await sequelize.authenticate();
    console.log('Koneksi database berhasil.');

    await sequelize.sync({ alter: true });
    console.log('Tabel database tersinkronisasi.');

    app.listen(PORT, () => {
      console.log(`Server berjalan di http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Gagal terhubung ke database:', error.message);
    process.exit(1);
  }
};

startServer();