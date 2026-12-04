
import express from 'express';

import {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart,
} from '../controllers/cartController.js';

import { protect, restrictTo } from '../middleware/authMiddleware.js';

const router = express.Router();

// Only logged-in customers can access cart operations
router.use(protect, restrictTo('customer'));

router.get('/', getCart);
router.post('/items', addToCart);
router.put('/items/:itemId', updateCartItem);
router.delete('/items/:itemId', removeFromCart);
router.delete('/', clearCart);

export default router;
