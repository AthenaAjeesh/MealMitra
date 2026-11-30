/**
 * middleware/authMiddleware.js
 *
 * Exports two middleware functions used to protect API routes:
 *
 *   1. protect       — verifies the JWT and identifies the logged-in user
 *   2. restrictTo    — checks the user's role (e.g. only 'admin' may proceed)
 *
 * HOW MIDDLEWARE WORKS IN EXPRESS:
 *   Middleware is a function that sits between the incoming request and the
 *   route handler. It receives (req, res, next). If everything is fine it
 *   calls next() to pass control to the next function. If something is wrong
 *   it sends a response immediately (e.g. 401 Unauthorized) and stops.
 *
 * USAGE IN ROUTES (examples for later stages):
 *   import { protect, restrictTo } from '../middleware/authMiddleware.js';
 *
 *   // Any logged-in user can access this:
 *   router.get('/profile', protect, getProfile);
 *
 *   // Only admins can access this:
 *   router.delete('/users/:id', protect, restrictTo('admin'), deleteUser);
 *
 *   // Only chefs and admins can access this:
 *   router.post('/meals', protect, restrictTo('chef', 'admin'), createMeal);
 */

import jwt from 'jsonwebtoken';
import User from '../models/User.js';

// ---------------------------------------------------------------------------
// protect
//
// Reads the token from the Authorization header, verifies it, fetches the
// user from the database, and attaches them to req.user.
//
// Expected header format:
//   Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
// ---------------------------------------------------------------------------
export const protect = async (req, res, next) => {
  try {
    // ── 1. Extract the token from the Authorization header ──────────────────
    // The header looks like: "Bearer <token>"
    // We split on the space and take the second part.
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      // No token was provided at all
      return res.status(401).json({
        success: false,
        message: 'Access denied. Please log in to continue.',
      });
    }

    const token = authHeader.split(' ')[1]; // get the part after "Bearer "

    // ── 2. Verify the token's signature and check it has not expired ─────────
    // jwt.verify() throws an error if:
    //   - the signature does not match (token was tampered with)
    //   - the token has expired (past the expiresIn time)
    // If valid, it returns the decoded payload: { id, role, iat, exp }
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (jwtError) {
      // Distinguish between expired and invalid for a helpful message
      if (jwtError.name === 'TokenExpiredError') {
        return res.status(401).json({
          success: false,
          message: 'Your session has expired. Please log in again.',
        });
      }
      // Any other JWT error (malformed, wrong signature, etc.)
      return res.status(401).json({
        success: false,
        message: 'Invalid token. Please log in again.',
      });
    }

    // ── 3. Fetch the user from the database ──────────────────────────────────
    // We do this for two reasons:
    //   a) The account may have been deactivated since the token was issued.
    //   b) We want the most up-to-date user data on req.user.
    // Note: password is NOT selected here (select: false on the schema).
    const user = await User.findById(decoded.id);

    if (!user) {
      // The user ID in the token no longer exists in the database
      return res.status(401).json({
        success: false,
        message: 'The account associated with this token no longer exists.',
      });
    }

    // ── 4. Reject disabled accounts ──────────────────────────────────────────
    // An admin may have deactivated this account after the token was issued.
    // The JWT would still pass signature verification, so we must check here.
    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Your account has been deactivated. Please contact support.',
      });
    }

    // ── 5. Attach the user to the request object ─────────────────────────────
    // All subsequent middleware and the route handler can now access req.user
    // to know who made the request.
    req.user = user;

    // Pass control to the next middleware or route handler
    next();
  } catch (error) {
    // Catch any unexpected errors (e.g. database unavailable)
    next(error);
  }
};

// ---------------------------------------------------------------------------
// restrictTo
//
// A "role guard" that runs AFTER protect.
// At this point req.user is already set by protect.
//
// Usage:  restrictTo('admin')          → only admins
//         restrictTo('chef', 'admin')  → chefs or admins
//
// Returns a middleware function (this is called a "higher-order function" —
// a function that returns another function).
// ---------------------------------------------------------------------------
export const restrictTo = (...allowedRoles) => {
  // This inner function is the actual middleware Express will call
  return (req, res, next) => {
    // req.user was set by protect, which must run before restrictTo
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. This action requires one of these roles: ${allowedRoles.join(', ')}.`,
      });
    }
    // Role is allowed — pass control to the route handler
    next();
  };
};
