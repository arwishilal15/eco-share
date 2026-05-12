// Model associations - User, Item, Rental
const sequelize = require('../config/database');
const User = require('./User');
const Item = require('./Item');
const Rental = require('./Rental');

// Relasi User - Item (pemilik punya banyak barang)
User.hasMany(Item, { foreignKey: 'owner_id', as: 'items' });
Item.belongsTo(User, { foreignKey: 'owner_id', as: 'owner' });

// Relasi User - Rental (penyewa punya banyak peminjaman)
User.hasMany(Rental, { foreignKey: 'renter_id', as: 'rentals' });
Rental.belongsTo(User, { foreignKey: 'renter_id', as: 'renter' });

// Relasi Item - Rental (barang punya banyak peminjaman)
Item.hasMany(Rental, { foreignKey: 'item_id', as: 'rentals' });
Rental.belongsTo(Item, { foreignKey: 'item_id', as: 'item' });

module.exports = { sequelize, User, Item, Rental };