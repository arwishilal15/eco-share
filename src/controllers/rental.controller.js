const rentalService = require('../services/rental.service');

const createRental = async (req, res) => {
  const rental = await rentalService.createRental(req.user.id, req.body);
  res.status(201).json({
    success: true,
    message: 'Peminjaman berhasil dibuat.',
    data: rental,
  });
};

const getMyRentals = async (req, res) => {
  const rentals = await rentalService.getRenterHistory(req.user.id);
  res.status(200).json({
    success: true,
    data: rentals,
  });
};

const getOwnerRentals = async (req, res) => {
  const rentals = await rentalService.getOwnerRentals(req.user.id);
  res.status(200).json({
    success: true,
    data: rentals,
  });
};

const updateRentalStatus = async (req, res) => {
  const rental = await rentalService.updateRentalStatus(
    req.params.id,
    req.user.id,
    req.body.status
  );
  res.status(200).json({
    success: true,
    message: 'Status peminjaman diperbarui.',
    data: rental,
  });
};

module.exports = { createRental, getMyRentals, getOwnerRentals, updateRentalStatus };