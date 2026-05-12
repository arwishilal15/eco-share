const express = require('express');
const router = express.Router();
const itemController = require('../controllers/item.controller');
const { authenticate, authorize } = require('../middlewares/auth.middleware');

// Publik
router.get('/', itemController.getAllItems);
router.get('/:id', itemController.getItemById);

// Khusus pemilik
router.get('/my/list', authenticate, authorize('pemilik'), itemController.getMyItems);
router.post('/', authenticate, authorize('pemilik'), itemController.createItem);
router.put('/:id', authenticate, authorize('pemilik'), itemController.updateItem);
router.delete('/:id', authenticate, authorize('pemilik'), itemController.deleteItem);

module.exports = router;
