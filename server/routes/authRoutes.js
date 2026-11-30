/**
 * routes/authRoutes.js
 *
 * Defines the URL paths for all authentication endpoints and maps each
 * path to its controller function.
 *
 * All routes here are mounted at /api/auth in server.js, so:
 *   router.post('/register')  →  POST /api/auth/register
 *   router.post('/login')     →  POST /api/auth/login
 *   router.get('/me')         →  GET  /api/auth/me
 *   router.put('/change-password') → PUT /api/auth/change-password
 *   router.post('/logout')    →  POST /api/auth/logout
 *
 * ROUTE STRUCTURE:
 *   router.METHOD(path, ...middleware, controllerFunction)
 *
 *   Public routes  — no middleware before the controller (anyone can call them)
 *   Protected routes — 'protect' middleware runs first; it verifies the JWT
 *                      and sets req.user before the controller runs
 */

import { Router } from 'express';
import {
  register,
  login,
  getMe,
  changePassword,
  logout,
} from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

// ── Public routes (no token required) ───────────────────────────────────────

// POST /api/auth/register — create a new customer account
router.post('/register', register);

// POST /api/auth/login — authenticate and receive a JWT
router.post('/login', login);

// ── Protected routes (valid JWT required) ────────────────────────────────────
// 'protect' runs first, verifies the token, sets req.user, then the
// controller function receives a request it can trust is authenticated.

// GET /api/auth/me — get the profile of the logged-in user
router.get('/me', protect, getMe);

// PUT /api/auth/change-password — update password (must know current password)
router.put('/change-password', protect, changePassword);

// POST /api/auth/logout — record logout; client must discard its token
router.post('/logout', protect, logout);

export default router;
