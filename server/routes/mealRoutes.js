/**
 * routes/mealRoutes.js
 *
 * Maps URL paths to meal controller functions.
 * All routes here are mounted at /api/meals in server.js.
 *
 * ROUTE ORDER MATTERS:
 *   GET /chef/my-meals  must be defined BEFORE  GET /:id
 *   If /:id came first, Express would treat the word "chef" as an ID value,
 *   and the my-meals route would never be reached.
 *
 * PUBLIC ROUTES (no token needed — anyone can browse meals):
 *   GET  /api/meals                   browse all available meals
 *   GET  /api/meals/:id               view a single meal's details
 *
 * PROTECTED ROUTES (require a valid JWT — enforced by protect middleware):
 *   GET    /api/meals/chef/my-meals   chef's own meal list
 *   POST   /api/meals                 create a new meal
 *   PUT    /api/meals/:id             update a meal
 *   PATCH  /api/meals/:id/availability toggle available on/off
 *   DELETE /api/meals/:id             soft-delete a meal
 *
 * ROLE RESTRICTION:
 *   Chef-only routes also use restrictTo('chef') which returns 403 if the
 *   logged-in user is a customer or admin.
 */

import { Router } from 'express';
import {
  getMeals,
  getMealById,
  getMyMeals,
  createMeal,
  updateMeal,
  toggleAvailability,
  deleteMeal,
} from '../controllers/mealController.js';
import { protect, restrictTo } from '../middleware/authMiddleware.js';

const router = Router();

// ── Public routes ─────────────────────────────────────────────────────────────

// GET /api/meals — browse all available meals (supports filters and search)
router.get('/', getMeals);

// IMPORTANT: This specific route (/chef/my-meals) MUST come before /:id
// so Express does not mistake "chef" for a meal ID.
// GET /api/meals/chef/my-meals — chef sees all their own meals (incl. unavailable)
router.get('/chef/my-meals', protect, restrictTo('chef'), getMyMeals);

// GET /api/meals/:id — full detail of one meal (uses meal's MongoDB _id)
router.get('/:id', getMealById);

// ── Chef-only routes ──────────────────────────────────────────────────────────
// protect  → verifies JWT, sets req.user
// restrictTo('chef') → returns 403 if user is not a chef

// POST /api/meals — create a new meal
router.post('/', protect, restrictTo('chef'), createMeal);

// PUT /api/meals/:id — update an existing meal (chef must own it)
router.put('/:id', protect, restrictTo('chef'), updateMeal);

// PATCH /api/meals/:id/availability — toggle isAvailable flag
router.patch('/:id/availability', protect, restrictTo('chef'), toggleAvailability);

// DELETE /api/meals/:id — soft-delete (sets isActive: false)
router.delete('/:id', protect, restrictTo('chef'), deleteMeal);

export default router;
