const { Item, User } = require('../models');
const { AppError } = require('../middlewares/error.middleware');

const getAllItems = async (query = {}) => {
  const where = { status: 'available' };
  if (query.category) where.category = query.category;

  return Item.findAll({
    where,
    include: [{ model: User, as: 'owner', attributes: ['id', 'name', 'phone'] }],
    order: [['createdAt', 'DESC']],
  });
};

const getItemById = async (id) => {
  const item = await Item.findByPk(id, {
    include: [{ model: User, as: 'owner', attributes: ['id', 'name', 'phone'] }],
  });
  if (!item) throw new AppError('Barang tidak ditemukan.', 404);
  return item;
};

const createItem = async (ownerId, data) => {
  return Item.create({ ...data, owner_id: ownerId });
};

const updateItem = async (id, ownerId, data) => {
  const item = await Item.findByPk(id);
  if (!item) throw new AppError('Barang tidak ditemukan.', 404);
  if (item.owner_id !== ownerId) throw new AppError('Anda tidak berhak mengubah barang ini.', 403);

  await item.update(data);
  return item;
};

const deleteItem = async (id, ownerId) => {
  const item = await Item.findByPk(id);
  if (!item) throw new AppError('Barang tidak ditemukan.', 404);
  if (item.owner_id !== ownerId) throw new AppError('Anda tidak berhak menghapus barang ini.', 403);

  await item.destroy();
};

const getOwnerItems = async (ownerId) => {
  return Item.findAll({
    where: { owner_id: ownerId },
    order: [['createdAt', 'DESC']],
  });
};

module.exports = { getAllItems, getItemById, createItem, updateItem, deleteItem, getOwnerItems };