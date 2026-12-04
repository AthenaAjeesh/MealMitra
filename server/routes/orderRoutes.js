
import express from 'express';

import {
  placeOrder,
  getMyOrders,
  getOrderById,
  getChefOrders,
  updateOrderStatus,
  cancelOrder,
} from '../controllers/orderController.js';

import { protect, restrictTo } from '../middleware/authMiddleware.js';

const router = express.Router();

// All order routes require authentication
router.use(protect);

// Customer: place an order
router.post('/', restrictTo('customer'), placeOrder);

// Customer: view order history
router.get('/my-orders', restrictTo('customer'), getMyOrders);

// Chef: view orders assigned to them
router.get('/chef', restrictTo('chef'), getChefOrders);

// Chef/Admin: update order status
router.patch(
  '/:id/status',
  restrictTo('chef', 'admin'),
  updateOrderStatus
);

// Customer: cancel an order
router.patch('/:id/cancel', restrictTo('customer'), cancelOrder);

// Customer/Chef/Admin: view a specific order
router.get(
  '/:id',
  restrictTo('customer', 'chef', 'admin'),
  getOrderById
);

export default router;
