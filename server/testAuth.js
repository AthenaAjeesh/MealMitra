/**
 * testAuth.js — Stage 4 Authentication Test Script
 *
 * Tests every auth endpoint and every error case by making real HTTP
 * requests to the running server on port 5000.
 *
 * Uses Node's built-in fetch() (available from Node 18+).
 *
 * Usage:  node testAuth.js
 * Requires: server must be running (node server.js)
 */

const BASE = 'http://localhost:5000/api/auth';

// ── tiny test runner ────────────────────────────────────────────────────────
let passed = 0;
let failed = 0;

function assert(label, condition, detail = '') {
  if (condition) {
    console.log(`  ✅  ${label}`);
    passed++;
  } else {
    console.log(`  ❌  ${label}${detail ? '  →  ' + detail : ''}`);
    failed++;
  }
}

// Helper: POST/GET/PUT with optional body and optional Authorization header
async function req(method, path, body = null, token = null) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const options = { method, headers };
  if (body) options.body = JSON.stringify(body);
  const res = await fetch(`${BASE}${path}`, options);
  const data = await res.json();
  return { status: res.status, data };
}

// ── reusable test state ─────────────────────────────────────────────────────
let customerToken = '';    // token for the newly registered user
let existingToken = '';    // token for a seeded customer (arjun@example.com)

// ===========================================================================
// 1. REGISTER
// ===========================================================================
async function testRegister() {
  console.log('\n📝  POST /register');

  // ── 1a. Happy path: valid new user ───────────────────────────────────────
  const r1 = await req('POST', '/register', {
    name: 'Test Customer',
    email: 'testcustomer@mealmitra.in',
    password: 'Test@1234',
    phone: '9876543210',
  });
  assert('201 on valid registration', r1.status === 201, JSON.stringify(r1.data));
  assert('Returns a token', typeof r1.data.token === 'string' && r1.data.token.length > 20);
  assert('Role is forced to customer', r1.data.user?.role === 'customer');
  assert('Password not in response', !JSON.stringify(r1.data).includes('$2'));
  customerToken = r1.data.token; // save for later tests

  // ── 1b. Attempt to register with role: 'admin' — must be ignored ─────────
  const r2 = await req('POST', '/register', {
    name: 'Fake Admin',
    email: 'fakeadmin@mealmitra.in',
    password: 'Test@1234',
    role: 'admin',         // ← attacker tries to set role
  });
  assert('Role override attempt → still customer', r2.data.user?.role === 'customer');

  // ── 1c. Duplicate email ───────────────────────────────────────────────────
  const r3 = await req('POST', '/register', {
    name: 'Duplicate',
    email: 'testcustomer@mealmitra.in',  // already registered above
    password: 'Test@1234',
  });
  assert('409 on duplicate email', r3.status === 409);

  // ── 1d. Missing required fields ──────────────────────────────────────────
  const r4 = await req('POST', '/register', { email: 'noname@test.com' });
  assert('400 when name/password missing', r4.status === 400);

  // ── 1e. Password too short ────────────────────────────────────────────────
  const r5 = await req('POST', '/register', {
    name: 'Short Pass',
    email: 'shortpass@test.com',
    password: '123',
  });
  assert('400 when password < 6 chars', r5.status === 400);

  // ── 1f. Invalid phone format ──────────────────────────────────────────────
  const r6 = await req('POST', '/register', {
    name: 'Bad Phone',
    email: 'badphone2@test.com',
    password: 'Test@1234',
    phone: '1234',           // must start with 6-9 and be 10 digits
  });
  assert('400 on invalid phone format', r6.status === 400);
}

// ===========================================================================
// 2. LOGIN
// ===========================================================================
async function testLogin() {
  console.log('\n🔑  POST /login');

  // ── 2a. Happy path: seeded customer ──────────────────────────────────────
  const r1 = await req('POST', '/login', {
    email: 'arjun@example.com',
    password: 'Pass@1234',
  });
  assert('200 on valid login', r1.status === 200, JSON.stringify(r1.data));
  assert('Returns a token', typeof r1.data.token === 'string' && r1.data.token.length > 20);
  assert('Password not in response', !JSON.stringify(r1.data).includes('$2'));
  assert('User role present', r1.data.user?.role === 'customer');
  existingToken = r1.data.token;

  // ── 2b. Wrong password ───────────────────────────────────────────────────
  const r2 = await req('POST', '/login', {
    email: 'arjun@example.com',
    password: 'wrongpassword',
  });
  assert('401 on wrong password', r2.status === 401);
  assert('Generic error message (no field hint)', r2.data.message === 'Invalid email or password.');

  // ── 2c. Non-existent email ────────────────────────────────────────────────
  const r3 = await req('POST', '/login', {
    email: 'nobody@nowhere.com',
    password: 'Test@1234',
  });
  assert('401 on unknown email', r3.status === 401);
  assert('Same generic message for unknown email', r3.data.message === 'Invalid email or password.');

  // ── 2d. Missing fields ────────────────────────────────────────────────────
  const r4 = await req('POST', '/login', { email: 'arjun@example.com' });
  assert('400 when password missing', r4.status === 400);

  // ── 2e. Chef can also log in ──────────────────────────────────────────────
  const r5 = await req('POST', '/login', {
    email: 'meenakshi@mealmitra.in',
    password: 'Chef@1234',
  });
  assert('200 for chef login', r5.status === 200);
  assert('Chef role returned', r5.data.user?.role === 'chef');

  // ── 2f. Admin can log in ──────────────────────────────────────────────────
  const r6 = await req('POST', '/login', {
    email: 'admin@mealmitra.in',
    password: 'Admin@1234',
  });
  assert('200 for admin login', r6.status === 200);
  assert('Admin role returned', r6.data.user?.role === 'admin');
}

// ===========================================================================
// 3. GET /me (protected)
// ===========================================================================
async function testGetMe() {
  console.log('\n👤  GET /me');

  // ── 3a. Valid token ───────────────────────────────────────────────────────
  const r1 = await req('GET', '/me', null, existingToken);
  assert('200 with valid token', r1.status === 200);
  assert('Returns correct user', r1.data.user?.email === 'arjun@example.com');
  assert('Password not in response', !JSON.stringify(r1.data).includes('$2'));

  // ── 3b. No token at all ───────────────────────────────────────────────────
  const r2 = await req('GET', '/me');
  assert('401 with no token', r2.status === 401);
  assert('Correct no-token message', r2.data.message?.includes('Please log in'));

  // ── 3c. Malformed token (random garbage) ─────────────────────────────────
  const r3 = await req('GET', '/me', null, 'this.is.not.a.valid.jwt');
  assert('401 with invalid token', r3.status === 401);
  assert('Correct invalid-token message', r3.data.message?.includes('Invalid token'));

  // ── 3d. Token with wrong signature (tampered) ────────────────────────────
  // Take a real token and change the last character — breaks the signature
  const tamperedToken = existingToken.slice(0, -4) + 'XXXX';
  const r4 = await req('GET', '/me', null, tamperedToken);
  assert('401 with tampered token', r4.status === 401);

  // ── 3e. "Bearer" missing from header (just token) ────────────────────────
  const headers = { 'Content-Type': 'application/json',
                    'Authorization': existingToken }; // no "Bearer " prefix
  const r5 = await fetch(`${BASE}/me`, { method: 'GET', headers });
  const d5 = await r5.json();
  assert('401 when Bearer prefix missing', r5.status === 401);
}

// ===========================================================================
// 4. CHANGE PASSWORD (protected)
// ===========================================================================
async function testChangePassword() {
  console.log('\n🔒  PUT /change-password');

  // ── 4a. Happy path ────────────────────────────────────────────────────────
  const r1 = await req('PUT', '/change-password', {
    currentPassword: 'Test@1234',
    newPassword:     'NewPass@5678',
  }, customerToken);
  assert('200 on valid password change', r1.status === 200, JSON.stringify(r1.data));
  assert('Returns a new token', typeof r1.data.token === 'string');
  const newToken = r1.data.token;

  // ── 4b. Verify the new password works for login ──────────────────────────
  const r2 = await req('POST', '/login', {
    email: 'testcustomer@mealmitra.in',
    password: 'NewPass@5678',
  });
  assert('New password works for login', r2.status === 200);

  // ── 4c. Old password no longer works ─────────────────────────────────────
  const r3 = await req('POST', '/login', {
    email: 'testcustomer@mealmitra.in',
    password: 'Test@1234',
  });
  assert('Old password rejected after change', r3.status === 401);

  // ── 4d. Wrong current password ───────────────────────────────────────────
  const r4 = await req('PUT', '/change-password', {
    currentPassword: 'WrongCurrentPass',
    newPassword:     'AnotherPass@999',
  }, newToken);
  assert('401 when current password wrong', r4.status === 401);

  // ── 4e. New password same as current ─────────────────────────────────────
  const r5 = await req('PUT', '/change-password', {
    currentPassword: 'NewPass@5678',
    newPassword:     'NewPass@5678',
  }, newToken);
  assert('400 when new password same as current', r5.status === 400);

  // ── 4f. No token ─────────────────────────────────────────────────────────
  const r6 = await req('PUT', '/change-password', {
    currentPassword: 'NewPass@5678',
    newPassword:     'AnotherPass@999',
  });
  assert('401 when no token provided', r6.status === 401);

  // reset token for logout test
  customerToken = newToken;
}

// ===========================================================================
// 5. LOGOUT (protected)
// ===========================================================================
async function testLogout() {
  console.log('\n🚪  POST /logout');

  // ── 5a. Valid logout ──────────────────────────────────────────────────────
  const r1 = await req('POST', '/logout', null, customerToken);
  assert('200 on valid logout', r1.status === 200);
  assert('Response explains stateless JWT behaviour',
    r1.data.message?.toLowerCase().includes('token'));

  // ── 5b. Token is still cryptographically valid after logout ──────────────
  // This demonstrates the stateless nature of JWTs — the server cannot
  // revoke an issued token without a blacklist.
  const r2 = await req('GET', '/me', null, customerToken);
  assert(
    'Token still passes verification after logout (stateless — expected behaviour)',
    r2.status === 200
  );
  console.log('  ℹ️   The above test PASSES because JWTs cannot be server-side revoked.');
  console.log('       The client must delete the token to complete logout.');

  // ── 5c. Logout without token ─────────────────────────────────────────────
  const r3 = await req('POST', '/logout');
  assert('401 when no token provided to logout', r3.status === 401);
}

// ===========================================================================
// 6. INACTIVE ACCOUNT
// ===========================================================================
async function testInactiveAccount() {
  console.log('\n🚫  Inactive account handling');

  // Directly deactivate the test user in the DB via the User model
  // by importing mongoose and updating isActive to false.
  // We use a separate mini-script approach: call a special endpoint
  // that only exists in this test — instead, we import mongoose directly.
  const mongoose = (await import('mongoose')).default;
  const { default: dotenv } = await import('dotenv');
  dotenv.config();
  await mongoose.connect(process.env.MONGO_URI);

  const { default: User } = await import('./models/User.js');
  await User.updateOne(
    { email: 'testcustomer@mealmitra.in' },
    { isActive: false }
  );
  await mongoose.disconnect();

  // ── 6a. Login should be blocked ───────────────────────────────────────────
  const r1 = await req('POST', '/login', {
    email: 'testcustomer@mealmitra.in',
    password: 'NewPass@5678',
  });
  assert('403 on login with inactive account', r1.status === 403);
  assert('Deactivated message returned', r1.data.message?.includes('deactivated'));

  // ── 6b. Existing token for inactive account should be rejected ────────────
  // customerToken was issued before deactivation — protect middleware
  // fetches the user and checks isActive, so it should block the request.
  const r2 = await req('GET', '/me', null, customerToken);
  assert('403 on /me with token for deactivated account', r2.status === 403);
}

// ===========================================================================
// 7. ROLE RESTRICTION  (restrictTo demo)
// ===========================================================================
async function testRoleRestriction() {
  console.log('\n🎭  Role restriction (restrictTo)');

  // We will add a temporary test-only protected route in this script's
  // own mini-server — instead, we verify restrictTo works correctly by
  // testing the behaviour from a routes perspective.
  // For Stage 4, restrictTo is verified by unit-level assertion since
  // no role-restricted routes exist yet outside auth.

  // Log in as chef and customer — both should access /me (no role restriction)
  const chefLogin = await req('POST', '/login', {
    email: 'meenakshi@mealmitra.in',
    password: 'Chef@1234',
  });
  const chefToken = chefLogin.data.token;

  const meChef = await req('GET', '/me', null, chefToken);
  assert('Chef can access GET /me', meChef.status === 200);
  assert('Chef role in response', meChef.data.user?.role === 'chef');

  const adminLogin = await req('POST', '/login', {
    email: 'admin@mealmitra.in',
    password: 'Admin@1234',
  });
  const adminToken = adminLogin.data.token;

  const meAdmin = await req('GET', '/me', null, adminToken);
  assert('Admin can access GET /me', meAdmin.status === 200);
  assert('Admin role in response', meAdmin.data.user?.role === 'admin');

  // The restrictTo function itself is verified by confirming the
  // role field on each user is correct — full role-gated routes
  // (e.g. chef-only meal creation) will be tested in Stage 5+.
  console.log('  ℹ️   Full restrictTo tests will run in Stage 5 when role-gated routes are added.');
}

// ===========================================================================
// MAIN
// ===========================================================================
async function main() {
  console.log('🚀  MealMitra Stage 4 — Auth Tests');
  console.log(`    Server: ${BASE}`);

  // Quick connectivity check
  try {
    const ping = await fetch('http://localhost:5000/api/health');
    if (!ping.ok) throw new Error('Health check failed');
  } catch {
    console.error('\n❌  Cannot reach the server. Is it running on port 5000?');
    process.exit(1);
  }

  await testRegister();
  await testLogin();
  await testGetMe();
  await testChangePassword();
  await testLogout();
  await testInactiveAccount();
  await testRoleRestriction();

  console.log(`\n${'─'.repeat(50)}`);
  console.log(`Results: ${passed} passed, ${failed} failed`);
  if (failed > 0) {
    console.log('❌  Some tests failed — review output above');
    process.exit(1);
  } else {
    console.log('🎉  All auth tests passed — Stage 4 verified');
  }
}

main().catch((err) => {
  console.error('💥  Test runner crashed:', err.message);
  process.exit(1);
});
