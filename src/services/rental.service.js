const { Op } = require('sequelize');
const { Rental, Item, User, sequelize } = require('../models');
const { AppError } = require('../middlewares/error.middleware');

const calculateRentalCost = (startDate, endDate, pricePerDay) => {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const diffMs = end - start;

  if (diffMs <= 0) throw new AppError('Tanggal akhir harus setelah tanggal mulai.', 400);

  const durationDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  const totalCost = durationDays * parseFloat(pricePerDay);

  return { durationDays, totalCost };
};

const createRental = async (renterId, { item_id, start_date, end_date, notes }) => {
  const t = await sequelize.transaction();

  try {
    const item = await Item.findByPk(item_id, {
      lock: t.LOCK.UPDATE,
      transaction: t,
    });

    if (!item) throw new AppError('Barang tidak ditemukan.', 404);
    if (item.status === 'unavailable') throw new AppError('Barang tidak tersedia.', 409);
    if (item.stock < 1) throw new AppError('Stok barang habis.', 409);
    if (item.owner_id === renterId) throw new AppError('Tidak bisa menyewa barang sendiri.', 400);

    const { durationDays, totalCost } = calculateRentalCost(start_date, end_date, item.price_per_day);

    const rental = await Rental.create(
      {
        renter_id: renterId,
        item_id,
        start_date,
        end_date,
        duration_days: durationDays,
        total_cost: totalCost,
        status: 'pending',
        notes,
      },
      { transaction: t }
    );

    const newStock = item.stock - 1;
    await item.update(
      { stock: newStock, status: newStock === 0 ? 'unavailable' : 'available' },
      { transaction: t }
    );

    await t.commit();
    return rental;
  } catch (error) {
    await t.rollback();
    throw error;
  }
};

const getRenterHistory = async (renterId) => {
  return Rental.findAll({
    where: { renter_id: renterId },
    include: [
      { model: Item, as: 'item', attributes: ['id', 'name', 'category', 'price_per_day'] },
    ],
    order: [['createdAt', 'DESC']],
  });
};

const getOwnerRentals = async (ownerId) => {
  return Rental.findAll({
    include: [
      {
        model: Item,
        as: 'item',
        where: { owner_id: ownerId },
        attributes: ['id', 'name', 'category'],
      },
      { model: User, as: 'renter', attributes: ['id', 'name', 'email', 'phone'] },
    ],
    order: [['createdAt', 'DESC']],
  });
};

const updateRentalStatus = async (rentalId, ownerId, newStatus) => {
  const t = await sequelize.transaction();

  try {
    const rental = await Rental.findByPk(rentalId, {
      include: [{ model: Item, as: 'item' }],
      transaction: t,
    });

    if (!rental) throw new AppError('Peminjaman tidak ditemukan.', 404);
    if (rental.item.owner_id !== ownerId) throw new AppError('Anda tidak berhak mengubah status ini.', 403);

    const allowed = {
      pending: ['active', 'cancelled'],
      active: ['completed', 'cancelled'],
    };

    if (!allowed[rental.status]?.includes(newStatus)) {
      throw new AppError(`Tidak bisa mengubah status dari ${rental.status} ke ${newStatus}.`, 400);
    }

    await rental.update({ status: newStatus }, { transaction: t });

    if (['cancelled', 'completed'].includes(newStatus)) {
      const item = await Item.findByPk(rental.item_id, { transaction: t });
      const newStock = item.stock + 1;
      await item.update(
        { stock: newStock, status: 'available' },
        { transaction: t }
      );
    }

    await t.commit();
    return rental;
  } catch (error) {
    await t.rollback();
    throw error;
  }
};

module.exports = { createRental, getRenterHistory, getOwnerRentals, updateRentalStatus };