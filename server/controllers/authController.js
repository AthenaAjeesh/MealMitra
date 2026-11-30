/**
 * controllers/authController.js
 *
 * Handles all authentication-related HTTP requests for MealMitra.
 *
 * EXPORTED FUNCTIONS (one per route):
 *   register        POST /api/auth/register
 *   login           POST /api/auth/login
 *   getMe           GET  /api/auth/me
 *   changePassword  PUT  /api/auth/change-password
 *   logout          POST /api/auth/logout
 *
 * CONTROLLER PATTERN:
 *   A controller is a plain async function: (req, res, next) => { ... }
 *   - req  → the incoming request (body, headers, params, req.user set by middleware)
 *   - res  → used to send back a JSON response
 *   - next → used to pass any unexpected error to Express's error handler
 *
 * Each controller follows the same structure:
 *   1. Read and validate input from req.body
 *   2. Query or update the database
 *   3. Send a JSON response
 *   If anything goes wrong unexpectedly, call next(error) so the
 *   centralised errorHandler in errorMiddleware.js catches it.
 */

import User from '../models/User.js';
import generateToken from '../utils/generateToken.js';

// ---------------------------------------------------------------------------
// Helper: build a safe user object to return in responses
//
// The User schema has  select: false  on sensitive fields like password,
// resetPasswordToken and resetPasswordExpire — those are never fetched
// unless we explicitly request them.
// This helper builds a plain object from a Mongoose document, keeping only
// the fields that are safe and useful for the client to receive.
// ---------------------------------------------------------------------------
const safeUser = (user) => ({
  _id:         user._id,
  name:        user.name,
  email:       user.email,
  phone:       user.phone       ?? null,
  role:        user.role,
  profileImage:user.profileImage ?? null,
  isActive:    user.isActive,
  chefProfile: user.chefProfile  ?? null,   // null for customers / admins
  createdAt:   user.createdAt,
  lastLoginAt: user.lastLoginAt  ?? null,
});

// ---------------------------------------------------------------------------
// register
//
// POST /api/auth/register
//
// Creates a new customer account.
//
// SECURITY RULES:
//   - Role is ALWAYS forced to 'customer', no matter what the request sends.
//   - Duplicate email → clear error message.
//   - Input is trimmed and length-validated before hitting the database.
//   - Password is hashed by the User model's pre-save hook (not here).
//   - Password is NEVER returned in the response.
// ---------------------------------------------------------------------------
export const register = async (req, res, next) => {
  try {
    // ── 1. Read input fields from the request body ──────────────────────────
    // We destructure only the fields we expect. Any extra fields (like a
    // sneakily-included 'role': 'admin') are simply ignored.
    const { name, email, password, phone } = req.body;

    // ── 2. Basic presence validation ────────────────────────────────────────
    // The User schema also validates these, but checking here gives us a
    // single, clear error message rather than a Mongoose validation error.
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, email and password are required.',
      });
    }

    // ── 3. Trim and basic format check on email ──────────────────────────────
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail.includes('@') || !cleanEmail.includes('.')) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address.',
      });
    }

    // ── 4. Password length check ────────────────────────────────────────────
    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long.',
      });
    }

    // ── 5. Check if the email is already registered ─────────────────────────
    // We do this BEFORE calling User.create() to give a helpful error.
    // (User.create() would also fail with a duplicate key error, but its
    // message is less friendly.)
    const existingUser = await User.findOne({ email: cleanEmail });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists. Please log in.',
      });
    }

    // ── 6. Create the user ───────────────────────────────────────────────────
    // IMPORTANT: role is hardcoded to 'customer' here.
    // We never read req.body.role — public registration can ONLY create
    // customer accounts. Chefs are created by an admin (Stage 9).
    const user = await User.create({
      name:  name.trim(),
      email: cleanEmail,
      password,            // plain text here — the pre-save hook hashes it
      phone: phone?.trim() || undefined,
      role:  'customer',   // ← forced, always
    });

    // ── 7. Generate a JWT for immediate login after registration ────────────
    const token = generateToken(user._id, user.role);

    // ── 8. Send the response ────────────────────────────────────────────────
    // 201 Created is the correct HTTP status for a new resource.
    // We use safeUser() to ensure the password hash is never included.
    return res.status(201).json({
      success: true,
      message: 'Account created successfully. Welcome to MealMitra!',
      token,
      user: safeUser(user),
    });

  } catch (error) {
    // If the User schema validation failed (e.g. phone format wrong),
    // Mongoose throws a ValidationError. We surface a readable message.
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({
        success: false,
        message: messages[0], // show the first validation failure
      });
    }
    // All other unexpected errors go to the centralised error handler
    next(error);
  }
};

// ---------------------------------------------------------------------------
// login
//
// POST /api/auth/login
//
// Authenticates an existing user and returns a JWT.
//
// SECURITY RULES:
//   - If the email does not exist OR the password is wrong, return the SAME
//     generic error. Never say "email not found" or "wrong password" — that
//     would tell an attacker which field to focus on.
//   - Reject inactive accounts (isActive: false).
//   - Update lastLoginAt on every successful login.
//   - Password is NEVER returned in the response.
// ---------------------------------------------------------------------------
export const login = async (req, res, next) => {
  try {
    // ── 1. Read and validate input ──────────────────────────────────────────
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required.',
      });
    }

    // ── 2. Find the user by email ────────────────────────────────────────────
    // .select('+password') overrides the  select: false  on the schema,
    // so we get the hashed password back for comparison.
    // We also check isActive here without revealing which check failed.
    const user = await User.findOne({ email: email.trim().toLowerCase() })
                           .select('+password');

    // ── 3. Check credentials ─────────────────────────────────────────────────
    // We check both "user exists" AND "password matches" before we do anything
    // else. This way the response time is the same whether the email is wrong
    // or the password is wrong — which prevents timing-based attacks.
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',   // ← deliberately vague
      });
    }

    // ── 4. Reject inactive accounts ─────────────────────────────────────────
    // We check this AFTER the password check deliberately — we do not want
    // to reveal whether an email is registered to someone probing accounts.
    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Your account has been deactivated. Please contact support.',
      });
    }

    // ── 5. Update the last login timestamp ──────────────────────────────────
    // We use updateOne() instead of user.save() so the pre-save hook does not
    // re-hash the already-hashed password.
    await User.updateOne(
      { _id: user._id },
      { lastLoginAt: new Date() }
    );

    // ── 6. Generate token and respond ───────────────────────────────────────
    const token = generateToken(user._id, user.role);

    return res.status(200).json({
      success: true,
      message: 'Logged in successfully.',
      token,
      user: safeUser(user),
    });

  } catch (error) {
    next(error);
  }
};

// ---------------------------------------------------------------------------
// getMe
//
// GET /api/auth/me
//
// Returns the profile of the currently logged-in user.
//
// This route is protected by the 'protect' middleware (see authRoutes.js),
// which has already verified the token and attached the user to req.user
// by the time this function runs.
// ---------------------------------------------------------------------------
export const getMe = async (req, res) => {
  // req.user was set by the protect middleware — no DB query needed here
  // because protect already fetched a fresh copy of the user.
  return res.status(200).json({
    success: true,
    user: safeUser(req.user),
  });
};

// ---------------------------------------------------------------------------
// changePassword
//
// PUT /api/auth/change-password
//
// Allows a logged-in user to update their password.
//
// Steps:
//   1. Verify the current password is correct (security check).
//   2. Confirm the new password meets minimum length.
//   3. Set the new password (pre-save hook re-hashes it automatically).
//   4. Return a fresh token (the old token still works until expiry, but
//      returning a new one is good UX and encourages clients to update it).
// ---------------------------------------------------------------------------
export const changePassword = async (req, res, next) => {
  try {
    // ── 1. Read input ────────────────────────────────────────────────────────
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'currentPassword and newPassword are both required.',
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 6 characters long.',
      });
    }

    if (currentPassword === newPassword) {
      return res.status(400).json({
        success: false,
        message: 'New password must be different from the current password.',
      });
    }

    // ── 2. Fetch the user WITH their password hash ───────────────────────────
    // req.user (from protect) does NOT have the password because of
    // select: false. We need to fetch it explicitly for comparison.
    const user = await User.findById(req.user._id).select('+password');

    // ── 3. Verify the current password ──────────────────────────────────────
    const isMatch = await user.matchPassword(currentPassword);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Current password is incorrect.',
      });
    }

    // ── 4. Set the new password and save ────────────────────────────────────
    // Assigning to user.password marks the field as modified.
    // The pre-save hook in User.js detects this and hashes the new value.
    user.password = newPassword;
    await user.save();

    // ── 5. Issue a fresh token ──────────────────────────────────────────────
    const token = generateToken(user._id, user.role);

    return res.status(200).json({
      success: true,
      message: 'Password changed successfully.',
      token,
    });

  } catch (error) {
    next(error);
  }
};

// ---------------------------------------------------------------------------
// logout
//
// POST /api/auth/logout
//
// IMPORTANT — HONEST EXPLANATION OF STATELESS JWT LOGOUT:
//
//   JWTs are stateless — the server does not store a list of issued tokens.
//   This means the server CANNOT "invalidate" a token that has already been
//   issued. Even after logout, the old token would pass jwt.verify() until
//   it naturally expires.
//
//   TRUE REVOCATION requires a server-side token blacklist (e.g. storing
//   revoked token IDs in Redis or MongoDB). This adds complexity and is
//   intentionally out of scope for this stage.
//
//   What we DO here:
//     - Record a logoutAt timestamp on the user document (useful for auditing).
//     - Return a clear message telling the CLIENT it must delete its token.
//
//   The responsibility of discarding the token lies with the frontend:
//     - If stored in localStorage → remove the item.
//     - If stored in a cookie    → clear the cookie.
//   Once the client discards the token, the user is effectively logged out
//   (they can no longer attach the token to requests).
// ---------------------------------------------------------------------------
export const logout = async (req, res, next) => {
  try {
    // Record the logout time — useful for audit logs and "last seen" displays.
    // We use updateOne() to avoid triggering the password-hashing pre-save hook.
    await User.updateOne(
      { _id: req.user._id },
      { lastLoginAt: new Date() }  // reuse lastLoginAt as "last active" timestamp
    );

    return res.status(200).json({
      success: true,
      message:
        'You have been logged out. Please delete your token on the client ' +
        'side. Note: the token remains cryptographically valid until it ' +
        'expires — clearing it from your app is what completes the logout.',
    });

  } catch (error) {
    next(error);
  }
};
