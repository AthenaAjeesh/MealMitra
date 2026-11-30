/**
 * utils/generateToken.js
 *
 * A single helper function that creates a signed JWT (JSON Web Token).
 *
 * HOW A JWT WORKS (simple version):
 *   A JWT is a string with three parts separated by dots:
 *     header.payload.signature
 *
 *   - header:    says which algorithm was used (HS256)
 *   - payload:   the data we stored (userId, role, expiry)
 *   - signature: a hash of header+payload using our secret key
 *
 *   Anyone can read the header and payload (they are Base64-encoded, not
 *   encrypted). But only someone who knows our secret can produce a valid
 *   signature. So the server can trust the token is genuine — it came from us.
 *
 * WHAT WE STORE IN THE PAYLOAD:
 *   - id:   the MongoDB _id of the user (used to fetch the user from DB)
 *   - role: 'customer' | 'chef' | 'admin' (used for permission checks)
 *
 *   We deliberately do NOT store email, name or password in the payload.
 *   The payload is readable by anyone who has the token, so we keep it minimal.
 */

import jwt from 'jsonwebtoken';

/**
 * generateToken
 *
 * Creates and returns a signed JWT string.
 *
 * @param {string} userId  - The MongoDB _id of the user (as a string)
 * @param {string} role    - The user's role: 'customer', 'chef', or 'admin'
 * @returns {string}       - A signed JWT string, e.g. "eyJhbGc..."
 *
 * Example usage in a controller:
 *   const token = generateToken(user._id, user.role);
 *   res.json({ token });
 */
const generateToken = (userId, role) => {
  // jwt.sign(payload, secret, options)
  //   payload     → what to put inside the token
  //   secret      → the private key used to sign; loaded from .env
  //   expiresIn   → how long the token is valid (e.g. '7d' = 7 days)
  return jwt.sign(
    { id: userId, role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

export default generateToken;
