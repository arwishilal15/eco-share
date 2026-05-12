const itemService = require('../services/item.service');

const getAllItems = async (req, res) => {
  const items = await itemService.getAllItems(req.query);
  res.status(200).json({
    success: true,
    message: 'Daftar barang berhasil diambil.',
    data: items,
  });
};

const getItemById = async (req, res) => {
  const item = await itemService.getItemById(req.params.id);
  res.status(200).json({
    success: true,
    data: item,
  });
};

const createItem = async (req, res) => {
  const item = await itemService.createItem(req.user.id, req.body);
  res.status(201).json({
    success: true,
    message: 'Barang berhasil ditambahkan.',
    data: item,
  });
};

const updateItem = async (req, res) => {
  const item = await itemService.updateItem(req.params.id, req.user.id, req.body);
  res.status(200).json({
    success: true,
    message: 'Barang berhasil diperbarui.',
    data: item,
  });
};

const deleteItem = async (req, res) => {
  await itemService.deleteItem(req.params.id, req.user.id);
  res.status(200).json({
    success: true,
    message: 'Barang berhasil dihapus.',
  });
};

const getMyItems = async (req, res) => {
  const items = await itemService.getOwnerItems(req.user.id);
  res.status(200).json({
    success: true,
    data: items,
  });
};

module.exports = { getAllItems, getItemById, createItem, updateItem, deleteItem, getMyItems };