const express = require('express');
const router = express.Router();
const rentalController = require('../controllers/rental.controller');
const { authenticate, authorize } = require('../middlewares/auth.middleware');

// Semua route butuh login
router.use(authenticate);

// Khusus penyewa
router.post('/', authorize('penyewa'), rentalController.createRental);
router.get('/my', authorize('penyewa'), rentalController.getMyRentals);

// Khusus pemilik
router.get('/owner', authorize('pemilik'), rentalController.getOwnerRentals);
router.patch('/:id/status', authorize('pemilik'), rentalController.updateRentalStatus);

module.exports = router;