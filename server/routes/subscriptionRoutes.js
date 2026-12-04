
import express from 'express';

import {
  createSubscription,
  getMySubscriptions,
  getSubscriptionById,
  pauseSubscription,
  resumeSubscription,
  skipDelivery,
  cancelSubscription,
  getChefSubscriptions,
} from '../controllers/subscriptionController.js';

import {
  protect,
  restrictTo,
} from '../middleware/authMiddleware.js';

const router = express.Router();

// All subscription routes require authentication
router.use(protect);

// Customer routes
router.post('/', restrictTo('customer'), createSubscription);
router.get('/my-subscriptions', restrictTo('customer'), getMySubscriptions);
router.patch('/:id/pause', restrictTo('customer'), pauseSubscription);
router.patch('/:id/resume', restrictTo('customer'), resumeSubscription);
router.patch('/:id/skip', restrictTo('customer'), skipDelivery);
router.patch('/:id/cancel', restrictTo('customer'), cancelSubscription);

// Chef route
router.get('/chef', restrictTo('chef'), getChefSubscriptions);

// Single subscription (customer, chef, or admin)
router.get(
  '/:id',
  restrictTo('customer', 'chef', 'admin'),
  getSubscriptionById
);

export default router;
