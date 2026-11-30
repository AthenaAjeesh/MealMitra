/**
 * MealMitra — Stage 3 Model Validation Tests
 *
 * Verifies:
 *   1. Document counts match seed expectations
 *   2. Indexes exist on all collections
 *   3. Cross-collection references resolve (populate)
 *   4. Schema constraints reject bad data
 *   5. Instance methods and virtuals work correctly
 *   6. Subscription pause/resume fields are correct
 *   7. Order statusHistory was populated by the pre-save hook
 *
 * Usage: node testModels.js
 */

import mongoose from 'mongoose';
import dotenv from 'dotenv';

import User from './models/User.js';
import Address from './models/Address.js';
import Meal from './models/Meal.js';
import Cart from './models/Cart.js';
import Order from './models/Order.js';
import Subscription from './models/Subscription.js';

dotenv.config();

// ---------------------------------------------------------------------------
// Tiny test runner
// ---------------------------------------------------------------------------
let passed = 0;
let failed = 0;

function assert(label, condition, detail = '') {
  if (condition) {
    console.log(`  ✅  ${label}`);
    passed++;
  } else {
    console.log(`  ❌  ${label}${detail ? ' — ' + detail : ''}`);
    failed++;
  }
}

async function assertThrows(label, fn) {
  try {
    await fn();
    console.log(`  ❌  ${label} — expected an error but none was thrown`);
    failed++;
  } catch {
    console.log(`  ✅  ${label}`);
    passed++;
  }
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

async function testCounts() {
  console.log('\n📊  Document counts');
  assert('6 users', (await User.countDocuments()) === 6);
  assert('4 addresses', (await Address.countDocuments()) === 4);
  assert('8 meals', (await Meal.countDocuments()) === 8);
  assert('2 carts', (await Cart.countDocuments()) === 2);
  assert('5 orders', (await Order.countDocuments()) === 5);
  assert('3 subscriptions', (await Subscription.countDocuments()) === 3);
}

async function testUserRoles() {
  console.log('\n👤  User roles and chef profile');

  const admin = await User.findOne({ role: 'admin' });
  assert('Admin user exists', admin !== null);
  assert('Admin has no chefProfile', admin.chefProfile == null);

  const chefs = await User.find({ role: 'chef' });
  assert('2 chef users', chefs.length === 2);
  for (const chef of chefs) {
    assert(`${chef.name} has chefProfile`, chef.chefProfile != null);
    assert(`${chef.name} isVerified`, chef.chefProfile.isVerified === true);
    assert(`${chef.name} isChef virtual`, chef.isChef === true);
  }

  const customers = await User.find({ role: 'customer' });
  assert('3 customer users', customers.length === 3);
}

async function testPasswordHashing() {
  console.log('\n🔑  Password hashing');

  const user = await User.findOne({ email: 'arjun@example.com' }).select('+password');
  assert('Password field is a bcrypt hash', user.password.startsWith('$2'));

  const match = await user.matchPassword('Pass@1234');
  assert('matchPassword() returns true for correct password', match === true);

  const noMatch = await user.matchPassword('wrongpassword');
  assert('matchPassword() returns false for wrong password', noMatch === false);
}

async function testPopulateReferences() {
  console.log('\n🔗  Cross-collection references (populate)');

  // Meals → chef
  const meal = await Meal.findOne({ dietType: 'veg' }).populate('chef', 'name role');
  assert('Meal.chef populates', meal.chef != null);
  assert('Meal.chef is a chef', meal.chef.role === 'chef');

  // Cart → user, items.meal
  const cart = await Cart.findOne().populate('user', 'name').populate('items.meal', 'name price');
  assert('Cart.user populates', cart.user != null);
  assert('Cart items.meal populates', cart.items[0]?.meal?.name != null);

  // Order → customer + chef + items.meal
  const order = await Order.findOne({ status: 'delivered' })
    .populate('customer', 'name')
    .populate('chef', 'name');
  assert('Order.customer populates', order.customer != null);
  assert('Order.chef populates', order.chef != null);
  assert('Delivered order has review', order.review?.rating >= 1);

  // Subscription → customer + meal + chef
  const sub = await Subscription.findOne().populate('customer', 'name').populate('meal', 'name');
  assert('Subscription.customer populates', sub.customer != null);
  assert('Subscription.meal populates', sub.meal?.name != null);
}

async function testIndexes() {
  console.log('\n📇  Index existence');

  const check = async (Model, expectedField) => {
    const indexes = await Model.collection.indexes();
    const found = indexes.some((idx) => Object.keys(idx.key).includes(expectedField));
    assert(`${Model.modelName} has index on '${expectedField}'`, found);
  };

  await check(User, 'email');
  await check(Meal, 'cuisine');
  await check(Meal, 'isAvailable');
  await check(Cart, 'user');
  await check(Order, 'customer');
  await check(Order, 'status');
  await check(Subscription, 'customer');
  await check(Subscription, 'endDate');
}

async function testSchemaValidation() {
  console.log('\n🛡   Schema validation (bad data must be rejected)');

  // User: duplicate email
  await assertThrows('User rejects duplicate email', async () => {
    await User.create({
      name: 'Duplicate', email: 'arjun@example.com',
      password: 'Test@1234', role: 'customer',
    });
  });

  // User: invalid phone
  await assertThrows('User rejects invalid phone number', async () => {
    const u = new User({
      name: 'Bad Phone', email: 'badphone@example.com',
      password: 'Test@1234', phone: '1234', role: 'customer',
    });
    await u.validate();
  });

  // Meal: discountedPrice >= price should fail
  await assertThrows('Meal rejects discountedPrice >= price', async () => {
    const chef = await User.findOne({ role: 'chef' });
    const m = new Meal({
      chef: chef._id, name: 'Bad Meal', cuisine: 'South Indian',
      category: 'Lunch Thalis', dietType: 'veg', price: 100, discountedPrice: 110,
    });
    await m.validate();
  });

  // Cart: quantity > 20 should fail
  await assertThrows('Cart rejects quantity > 20', async () => {
    const customer = await User.findOne({ role: 'customer' });
    const meal = await Meal.findOne();
    const cart = new Cart({
      user: new mongoose.Types.ObjectId(), // new user so no unique conflict
      items: [{
        meal: meal._id, quantity: 25,
        deliveryDate: new Date(Date.now() + 86400000),
        deliverySlot: 'Lunch (12pm–2pm)', priceAtAdd: meal.price,
      }],
    });
    await cart.validate();
  });

  // Order: missing items array should fail
  await assertThrows('Order rejects empty items array', async () => {
    const customer = await User.findOne({ role: 'customer' });
    const chef = await User.findOne({ role: 'chef' });
    const o = new Order({
      customer: customer._id, chef: chef._id, items: [],
      deliveryAddress: { fullName: 'A', phone: '9800000000', line1: 'x', city: 'B', state: 'C', pincode: '560001' },
      payment: { method: 'cod' },
      subtotal: 0, totalAmount: 0,
    });
    await o.validate();
  });
}

async function testVirtuals() {
  console.log('\n✨  Virtuals and instance methods');

  // Cart subtotal virtual
  const cart = await Cart.findOne().populate('items.meal');
  assert('Cart subtotal virtual is a number', typeof cart.subtotal === 'number');
  assert('Cart itemCount virtual >= 1', cart.itemCount >= 1);

  // Meal effectivePrice virtual
  const discountedMeal = await Meal.findOne({ discountedPrice: { $exists: true, $ne: null } });
  if (discountedMeal) {
    assert(
      'Meal effectivePrice uses discountedPrice when set',
      discountedMeal.effectivePrice === discountedMeal.discountedPrice
    );
  }

  const fullPriceMeal = await Meal.findOne({ discountedPrice: null });
  if (fullPriceMeal) {
    assert(
      'Meal effectivePrice falls back to price when no discount',
      fullPriceMeal.effectivePrice === fullPriceMeal.price
    );
  }

  // Subscription daysRemaining virtual
  const sub = await Subscription.findOne({ status: 'active' });
  assert('Subscription daysRemaining >= 0', sub.daysRemaining >= 0);

  // Subscription isDatePaused method
  const pausedSub = await Subscription.findOne({ status: 'paused' });
  if (pausedSub && pausedSub.pausedDates.length > 0) {
    assert(
      'isDatePaused() returns true for a paused date',
      pausedSub.isDatePaused(pausedSub.pausedDates[0]) === true
    );
    assert(
      'isDatePaused() returns false for a non-paused date',
      pausedSub.isDatePaused(new Date('2000-01-01')) === false
    );
  }
}

async function testOrderStatusHistory() {
  console.log('\n📜  Order statusHistory hook');

  const delivered = await Order.findOne({ status: 'delivered' });
  assert(
    'Delivered order has statusHistory entries',
    delivered.statusHistory.length > 0
  );
  assert(
    'statusHistory includes "delivered"',
    delivered.statusHistory.some((h) => h.status === 'delivered')
  );

  const cancelled = await Order.findOne({ status: 'cancelled' });
  assert(
    'Cancelled order has cancellationReason',
    cancelled.cancellationReason?.length > 0
  );
}

async function testTextSearch() {
  console.log('\n🔍  Meal text index search');

  const results = await Meal.find({ $text: { $search: 'thali' } });
  assert('Text search for "thali" returns at least 1 result', results.length >= 1);

  const veganResults = await Meal.find({
    isAvailable: true,
    isActive: true,
    dietType: 'vegan',
  });
  assert('Filtered query for vegan + available meals works', veganResults.length >= 1);
}

async function testChefMealQuery() {
  console.log('\n👨‍🍳  Chef-specific queries');

  const chef = await User.findOne({ role: 'chef', 'chefProfile.cuisineSpecialties': 'South Indian' });
  assert('Can find chef by cuisine specialty', chef != null);

  const chefMeals = await Meal.find({ chef: chef._id, isActive: true });
  assert(`Chef "${chef.name}" has active meals`, chefMeals.length >= 1);

  const activeSubs = await Subscription.find({ chef: chef._id, status: 'active' });
  assert(`Chef "${chef.name}" has active subscriptions`, activeSubs.length >= 1);
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------
async function main() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log(`\n✅  Connected: ${mongoose.connection.host} (${mongoose.connection.name})`);

    await testCounts();
    await testUserRoles();
    await testPasswordHashing();
    await testPopulateReferences();
    await testIndexes();
    await testSchemaValidation();
    await testVirtuals();
    await testOrderStatusHistory();
    await testTextSearch();
    await testChefMealQuery();

    console.log(`\n${'─'.repeat(50)}`);
    console.log(`Results: ${passed} passed, ${failed} failed`);
    if (failed > 0) {
      console.log('❌  Some tests failed — review output above');
      process.exit(1);
    } else {
      console.log('🎉  All tests passed — Stage 3 models verified');
    }
  } catch (err) {
    console.error('\n💥  Test runner error:', err.message);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    console.log('🔌  Disconnected.');
  }
}

main();
