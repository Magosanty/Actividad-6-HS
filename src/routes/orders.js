const express = require('express');
const router = express.Router();
const { createOrder, getOrders, updateOrderStatus } = require('../controllers/ordersController');

router.post('/',           createOrder);
router.get('/',            getOrders);
router.put('/:id/estado',  updateOrderStatus);

module.exports = router;