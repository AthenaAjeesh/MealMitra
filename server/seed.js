/**
 * MealMitra — Development Seed Script
 *
 * Populates the local MongoDB database with realistic sample data for every
 * collection defined in Stage 3.
 *
 * Usage:
 *   node seed.js           → wipe + re-seed all collections
 *   node seed.js --clear   → wipe only, no insert
 *
 * Safe to run repeatedly in development. NEVER run against a production URI.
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
// Guard: refuse to run if pointed at a non-local URI
// ---------------------------------------------------------------------------
const MONGO_URI = process.env.MONGO_URI;
if (!MONGO_URI) {
  console.error('❌  MONGO_URI is not set in .env');
  process.exit(1);
}
if (!MONGO_URI.includes('127.0.0.1') && !MONGO_URI.includes('localhost')) {
  console.error('❌  Refusing to seed a non-local database. Set MONGO_URI to a localhost URI.');
  process.exit(1);
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
const day = (offsetDays = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  d.setHours(0, 0, 0, 0);
  return d;
};

// ---------------------------------------------------------------------------
// Clear all collections
// ---------------------------------------------------------------------------
async function clearCollections() {
  await Promise.all([
    User.deleteMany({}),
    Address.deleteMany({}),
    Meal.deleteMany({}),
    Cart.deleteMany({}),
    Order.deleteMany({}),
    Subscription.deleteMany({}),
  ]);
  console.log('🗑   Cleared all collections');
}

// ---------------------------------------------------------------------------
// Seed
// ---------------------------------------------------------------------------
async function seed() {
  // ── 1. Users ───────────────────────────────────────────────────────────────
  console.log('\n👤  Seeding users…');

  const [admin, chef1, chef2, cust1, cust2, cust3] = await User.create([
    // Admin
    {
      name: 'Priya Sharma',
      email: 'admin@mealmitra.in',
      phone: '9900001111',
      password: 'Admin@1234',
      role: 'admin',
    },
    // Chef 1 — South Indian specialist in Bengaluru
    {
      name: 'Meenakshi Iyer',
      email: 'meenakshi@mealmitra.in',
      phone: '9900002222',
      password: 'Chef@1234',
      role: 'chef',
      chefProfile: {
        kitchenName: "Meenakshi's Kitchen",
        bio: 'Authentic South Indian home cooking from a Tam-Brahm household. Speciality in sambar varieties, kootu and rice-based meals.',
        fssaiLicence: '11223344556677',
        cuisineSpecialties: ['South Indian', 'Kerala'],
        serviceAreas: ['560001', '560004', '560008', '560034'],
        isVerified: true,
        isAcceptingOrders: true,
        averageRating: 4.7,
        totalRatings: 128,
      },
    },
    // Chef 2 — North Indian / Punjabi specialist in Bengaluru
    {
      name: 'Harpreet Kaur',
      email: 'harpreet@mealmitra.in',
      phone: '9900003333',
      password: 'Chef@1234',
      role: 'chef',
      chefProfile: {
        kitchenName: "Harpreet's Punjabi Dhaba",
        bio: 'Wholesome North Indian meals cooked fresh daily. Dal makhani, rajma, aloo paratha — straight from a Punjabi kitchen.',
        fssaiLicence: '22334455667788',
        cuisineSpecialties: ['North Indian', 'Punjabi'],
        serviceAreas: ['560001', '560025', '560030', '560047'],
        isVerified: true,
        isAcceptingOrders: true,
        averageRating: 4.5,
        totalRatings: 94,
      },
    },
    // Customer 1 — engineering student
    {
      name: 'Arjun Nair',
      email: 'arjun@example.com',
      phone: '9811112222',
      password: 'Pass@1234',
      role: 'customer',
    },
    // Customer 2 — software engineer
    {
      name: 'Sneha Reddy',
      email: 'sneha@example.com',
      phone: '9822223333',
      password: 'Pass@1234',
      role: 'customer',
    },
    // Customer 3 — PG resident
    {
      name: 'Rahul Deshmukh',
      email: 'rahul@example.com',
      phone: '9833334444',
      password: 'Pass@1234',
      role: 'customer',
    },
  ]);

  console.log(`   ✔ Created ${await User.countDocuments()} users`);

  // ── 2. Addresses ───────────────────────────────────────────────────────────
  console.log('\n📍  Seeding addresses…');

  const [addr1, addr2, addr3, addr4] = await Address.create([
    {
      user: cust1._id,
      label: 'Hostel',
      fullName: 'Arjun Nair',
      phone: '9811112222',
      line1: 'Room 204, Cauvery Hostel',
      line2: 'RV College Campus',
      landmark: 'Near Main Gate',
      city: 'Bengaluru',
      state: 'Karnataka',
      pincode: '560059',
      isDefault: true,
    },
    {
      user: cust2._id,
      label: 'Office',
      fullName: 'Sneha Reddy',
      phone: '9822223333',
      line1: '3rd Floor, Tower B, Prestige Tech Park',
      landmark: 'Near Sarjapur Road Signal',
      city: 'Bengaluru',
      state: 'Karnataka',
      pincode: '560103',
      isDefault: true,
    },
    {
      user: cust2._id,
      label: 'Home',
      fullName: 'Sneha Reddy',
      phone: '9822223333',
      line1: 'Flat 12A, Sunrise Apartments',
      line2: 'BTM Layout, 2nd Stage',
      city: 'Bengaluru',
      state: 'Karnataka',
      pincode: '560076',
      isDefault: false,
    },
    {
      user: cust3._id,
      label: 'PG',
      fullName: 'Rahul Deshmukh',
      phone: '9833334444',
      line1: 'Sri Laxmi PG, Koramangala 5th Block',
      landmark: 'Opp. Forum Mall',
      city: 'Bengaluru',
      state: 'Karnataka',
      pincode: '560095',
      isDefault: true,
    },
  ]);

  console.log(`   ✔ Created ${await Address.countDocuments()} addresses`);

  // ── 3. Meals ────────────────────────────────────────────────────────────────
  console.log('\n🍱  Seeding meals…');

  const weekdays = [1, 2, 3, 4, 5]; // Mon–Fri
  const everyday = [0, 1, 2, 3, 4, 5, 6];

  const meals = await Meal.create([
    // ── Chef 1 (Meenakshi) meals ──────────────────────────────────────────
    {
      chef: chef1._id,
      name: 'South Indian Veg Thali',
      description: 'Steamed rice, sambar, rasam, kootu, papad, pickle and curd.',
      cuisine: 'South Indian',
      category: 'Lunch Thalis',
      dietType: 'veg',
      ingredients: ['rice', 'toor dal', 'tamarind', 'coconut', 'seasonal vegetables', 'ghee'],
      price: 120,
      discountedPrice: 99,
      portionSize: 'Serves 1 (full thali)',
      preparationTime: 45,
      nutrition: { calories: 650, protein: 18, carbs: 110, fat: 12 },
      availability: {
        days: weekdays,
        slots: ['Lunch (12pm–2pm)'],
        maxOrdersPerSlot: 30,
      },
      images: ['https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=800'],
      isAvailable: true,
      averageRating: 4.8,
      totalRatings: 76,
      totalOrderCount: 312,
    },
    {
      chef: chef1._id,
      name: 'Kerala Fish Curry Meal',
      description: 'Red rice with spicy Kerala fish curry, thoran and moru (buttermilk).',
      cuisine: 'Kerala',
      category: 'Dinner Combos',
      dietType: 'non-veg',
      ingredients: ['red rice', 'kingfish', 'coconut milk', 'kodampuli', 'curry leaves'],
      price: 180,
      portionSize: 'Serves 1',
      preparationTime: 60,
      nutrition: { calories: 720, protein: 35, carbs: 90, fat: 18 },
      availability: {
        days: everyday,
        slots: ['Dinner (7pm–9pm)'],
        maxOrdersPerSlot: 20,
      },
      images: ['https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=800'],
      isAvailable: true,
      averageRating: 4.6,
      totalRatings: 42,
      totalOrderCount: 155,
    },
    {
      chef: chef1._id,
      name: 'Ragi Mudde & Bassaaru',
      description: 'Traditional Karnataka ragi mudde with green-gram bassaaru and ghee.',
      cuisine: 'South Indian',
      category: 'Healthy Millet Bowls',
      dietType: 'vegan',
      ingredients: ['ragi flour', 'green gram', 'garlic', 'cumin', 'turmeric'],
      price: 95,
      portionSize: '2 mudde + 200ml bassaaru',
      preparationTime: 30,
      nutrition: { calories: 420, protein: 14, carbs: 72, fat: 6 },
      availability: {
        days: [1, 3, 5], // Mon, Wed, Fri
        slots: ['Lunch (12pm–2pm)', 'Dinner (7pm–9pm)'],
        maxOrdersPerSlot: 25,
      },
      images: [],
      isAvailable: true,
      averageRating: 4.4,
      totalRatings: 28,
      totalOrderCount: 89,
    },
    {
      chef: chef1._id,
      name: 'Idli Vada Combo',
      description: '4 soft idlis + 2 medu vadas with sambar and three chutneys.',
      cuisine: 'South Indian',
      category: 'Breakfast Tiffins',
      dietType: 'veg',
      ingredients: ['urad dal', 'rice', 'toor dal', 'coconut', 'coriander'],
      price: 80,
      portionSize: '4 idli + 2 vada',
      preparationTime: 20,
      nutrition: { calories: 390, protein: 12, carbs: 68, fat: 8 },
      availability: {
        days: everyday,
        slots: ['Breakfast (7am–10am)'],
        maxOrdersPerSlot: 40,
      },
      images: [],
      isAvailable: true,
      averageRating: 4.9,
      totalRatings: 110,
      totalOrderCount: 490,
    },

    // ── Chef 2 (Harpreet) meals ───────────────────────────────────────────
    {
      chef: chef2._id,
      name: 'Punjabi Rajma Chawal',
      description: 'Slow-cooked kidney bean curry with steamed basmati rice, salad and pickle.',
      cuisine: 'Punjabi',
      category: 'Lunch Thalis',
      dietType: 'veg',
      ingredients: ['kidney beans', 'basmati rice', 'onion', 'tomato', 'ghee', 'garam masala'],
      price: 110,
      portionSize: 'Serves 1',
      preparationTime: 50,
      nutrition: { calories: 580, protein: 22, carbs: 95, fat: 10 },
      availability: {
        days: weekdays,
        slots: ['Lunch (12pm–2pm)'],
        maxOrdersPerSlot: 25,
      },
      images: ['https://images.unsplash.com/photo-1586190848861-99aa4a171e90?w=800'],
      isAvailable: true,
      averageRating: 4.5,
      totalRatings: 55,
      totalOrderCount: 203,
    },
    {
      chef: chef2._id,
      name: 'Aloo Paratha Set',
      description: '3 stuffed aloo parathas with white butter, curd and mango pickle.',
      cuisine: 'Punjabi',
      category: 'Breakfast Tiffins',
      dietType: 'veg',
      ingredients: ['whole wheat flour', 'potato', 'green chilli', 'ajwain', 'butter', 'curd'],
      price: 90,
      portionSize: '3 parathas',
      preparationTime: 25,
      nutrition: { calories: 510, protein: 14, carbs: 76, fat: 16 },
      availability: {
        days: everyday,
        slots: ['Breakfast (7am–10am)'],
        maxOrdersPerSlot: 30,
      },
      images: [],
      isAvailable: true,
      averageRating: 4.7,
      totalRatings: 68,
      totalOrderCount: 275,
    },
    {
      chef: chef2._id,
      name: 'Dal Makhani & Rice',
      description: 'Creamy overnight dal makhani with steam rice, laccha onion and papad.',
      cuisine: 'North Indian',
      category: 'Dinner Combos',
      dietType: 'veg',
      ingredients: ['black lentils', 'kidney beans', 'butter', 'cream', 'basmati rice', 'fenugreek'],
      price: 130,
      portionSize: 'Serves 1',
      preparationTime: 55,
      nutrition: { calories: 640, protein: 24, carbs: 88, fat: 18 },
      availability: {
        days: everyday,
        slots: ['Dinner (7pm–9pm)'],
        maxOrdersPerSlot: 25,
      },
      images: [],
      isAvailable: true,
      averageRating: 4.6,
      totalRatings: 47,
      totalOrderCount: 180,
    },
    {
      chef: chef2._id,
      name: 'High-Protein Paneer Bowl',
      description: 'Paneer bhurji, chana dal, multigrain roti, cucumber raita and salad.',
      cuisine: 'North Indian',
      category: 'High-Protein Home Meals',
      dietType: 'veg',
      ingredients: ['paneer', 'chana dal', 'multigrain flour', 'cucumber', 'curd', 'spices'],
      price: 150,
      portionSize: 'Serves 1 (protein-focused)',
      preparationTime: 35,
      nutrition: { calories: 550, protein: 38, carbs: 58, fat: 14 },
      availability: {
        days: weekdays,
        slots: ['Lunch (12pm–2pm)', 'Dinner (7pm–9pm)'],
        maxOrdersPerSlot: 20,
      },
      images: [],
      isAvailable: true,
      averageRating: 4.3,
      totalRatings: 22,
      totalOrderCount: 74,
    },
  ]);

  const [
    siThali, keralaFish, ragiMudde, idliVada,
    rajmaChawal, alooParatha, dalMakhani, paneerBowl,
  ] = meals;

  console.log(`   ✔ Created ${await Meal.countDocuments()} meals`);

  // ── 4. Carts ────────────────────────────────────────────────────────────────
  console.log('\n🛒  Seeding carts…');

  await Cart.create([
    // Arjun's cart — 2 items from Meenakshi
    {
      user: cust1._id,
      items: [
        {
          meal: siThali._id,
          quantity: 1,
          deliveryDate: day(1),
          deliverySlot: 'Lunch (12pm–2pm)',
          priceAtAdd: siThali.discountedPrice,
        },
        {
          meal: idliVada._id,
          quantity: 2,
          deliveryDate: day(1),
          deliverySlot: 'Breakfast (7am–10am)',
          priceAtAdd: idliVada.price,
        },
      ],
    },
    // Sneha's cart — 1 item from Harpreet
    {
      user: cust2._id,
      items: [
        {
          meal: paneerBowl._id,
          quantity: 1,
          deliveryDate: day(2),
          deliverySlot: 'Lunch (12pm–2pm)',
          priceAtAdd: paneerBowl.price,
          specialInstructions: 'Please make it less spicy',
        },
      ],
    },
  ]);

  console.log(`   ✔ Created ${await Cart.countDocuments()} carts`);

  // ── 5. Orders ───────────────────────────────────────────────────────────────
  console.log('\n📦  Seeding orders…');

  // Address snapshot helper
  const snap = (addr) => ({
    fullName: addr.fullName,
    phone: addr.phone,
    line1: addr.line1,
    line2: addr.line2 ?? '',
    landmark: addr.landmark ?? '',
    city: addr.city,
    state: addr.state,
    pincode: addr.pincode,
  });

  const orders = await Order.create([
    // Order 1: Arjun — delivered SI Thali (with review)
    {
      orderNumber: 'MM-20261126-10001',
      customer: cust1._id,
      chef: chef1._id,
      items: [
        {
          meal: siThali._id,
          mealName: siThali.name,
          mealImage: siThali.images[0] ?? '',
          cuisine: siThali.cuisine,
          dietType: siThali.dietType,
          quantity: 1,
          unitPrice: 99,
          deliveryDate: day(-3),
          deliverySlot: 'Lunch (12pm–2pm)',
        },
      ],
      deliveryAddress: snap(addr1),
      payment: { method: 'upi', status: 'paid', transactionId: 'UPI2026112901', paidAt: day(-3) },
      status: 'delivered',
      subtotal: 99,
      deliveryFee: 20,
      discount: 0,
      totalAmount: 119,
      review: {
        rating: 5,
        comment: 'Absolutely loved the sambar! Felt like home.',
        reviewedAt: day(-2),
      },
    },
    // Order 2: Arjun — confirmed Idli Vada (upcoming)
    {
      orderNumber: 'MM-20261129-10002',
      customer: cust1._id,
      chef: chef1._id,
      items: [
        {
          meal: idliVada._id,
          mealName: idliVada.name,
          cuisine: idliVada.cuisine,
          dietType: idliVada.dietType,
          quantity: 2,
          unitPrice: 80,
          deliveryDate: day(1),
          deliverySlot: 'Breakfast (7am–10am)',
        },
      ],
      deliveryAddress: snap(addr1),
      payment: { method: 'upi', status: 'paid', transactionId: 'UPI2026112902', paidAt: new Date() },
      status: 'confirmed',
      subtotal: 160,
      deliveryFee: 20,
      discount: 0,
      totalAmount: 180,
    },
    // Order 3: Sneha — delivered Rajma Chawal (with review)
    {
      orderNumber: 'MM-20261124-10003',
      customer: cust2._id,
      chef: chef2._id,
      items: [
        {
          meal: rajmaChawal._id,
          mealName: rajmaChawal.name,
          cuisine: rajmaChawal.cuisine,
          dietType: rajmaChawal.dietType,
          quantity: 1,
          unitPrice: 110,
          deliveryDate: day(-5),
          deliverySlot: 'Lunch (12pm–2pm)',
        },
      ],
      deliveryAddress: snap(addr2),
      payment: { method: 'cod', status: 'paid', paidAt: day(-5) },
      status: 'delivered',
      subtotal: 110,
      deliveryFee: 15,
      discount: 0,
      totalAmount: 125,
      review: {
        rating: 4,
        comment: 'Really authentic rajma. Rice could be slightly more cooked.',
        reviewedAt: day(-4),
      },
    },
    // Order 4: Rahul — pending Dal Makhani
    {
      orderNumber: 'MM-20261129-10004',
      customer: cust3._id,
      chef: chef2._id,
      items: [
        {
          meal: dalMakhani._id,
          mealName: dalMakhani.name,
          cuisine: dalMakhani.cuisine,
          dietType: dalMakhani.dietType,
          quantity: 1,
          unitPrice: 130,
          deliveryDate: day(0),
          deliverySlot: 'Dinner (7pm–9pm)',
        },
      ],
      deliveryAddress: snap(addr4),
      payment: { method: 'upi', status: 'pending' },
      status: 'pending',
      subtotal: 130,
      deliveryFee: 20,
      discount: 10,
      totalAmount: 140,
      couponCode: 'NEWUSER10',
    },
    // Order 5: Sneha — cancelled Kerala Fish Curry
    {
      orderNumber: 'MM-20261128-10005',
      customer: cust2._id,
      chef: chef1._id,
      items: [
        {
          meal: keralaFish._id,
          mealName: keralaFish.name,
          cuisine: keralaFish.cuisine,
          dietType: keralaFish.dietType,
          quantity: 1,
          unitPrice: 180,
          deliveryDate: day(-1),
          deliverySlot: 'Dinner (7pm–9pm)',
        },
      ],
      deliveryAddress: snap(addr3),
      payment: { method: 'upi', status: 'refunded', transactionId: 'UPI2026112903' },
      status: 'cancelled',
      subtotal: 180,
      deliveryFee: 20,
      discount: 0,
      totalAmount: 200,
      cancellationReason: 'Changed plans — will order again tomorrow.',
    },
  ]);

  console.log(`   ✔ Created ${await Order.countDocuments()} orders`);

  // ── 6. Subscriptions ────────────────────────────────────────────────────────
  console.log('\n🔁  Seeding subscriptions…');

  await Subscription.create([
    // Arjun — active weekly SI Thali subscription
    {
      customer: cust1._id,
      meal: siThali._id,
      chef: chef1._id,
      plan: 'weekly',
      deliverySlot: 'Lunch (12pm–2pm)',
      startDate: day(0),
      endDate: day(6),
      status: 'active',
      pricePerMeal: 99,
      totalAmount: 693, // 99 × 7
      payment: {
        method: 'upi',
        status: 'paid',
        transactionId: 'SUB2026112901',
        paidAt: day(0),
      },
      deliveryAddress: snap(addr1),
      generatedOrders: [orders[0]._id],
    },
    // Sneha — paused monthly Paneer Bowl subscription
    {
      customer: cust2._id,
      meal: paneerBowl._id,
      chef: chef2._id,
      plan: 'monthly',
      deliverySlot: 'Lunch (12pm–2pm)',
      startDate: day(-10),
      endDate: day(20),
      status: 'paused',
      pausedDates: [day(-2), day(-1), day(0)],
      resumeDate: day(1),
      pricePerMeal: 150,
      totalAmount: 4500, // 150 × 30
      payment: {
        method: 'card',
        status: 'paid',
        transactionId: 'SUB2026112902',
        paidAt: day(-10),
      },
      deliveryAddress: snap(addr2),
      generatedOrders: [orders[2]._id],
    },
    // Rahul — active daily Dal Makhani subscription (trial)
    {
      customer: cust3._id,
      meal: dalMakhani._id,
      chef: chef2._id,
      plan: 'daily',
      deliverySlot: 'Dinner (7pm–9pm)',
      startDate: day(0),
      endDate: day(0),
      status: 'active',
      pricePerMeal: 130,
      totalAmount: 130,
      payment: {
        method: 'upi',
        status: 'paid',
        transactionId: 'SUB2026112903',
        paidAt: day(0),
      },
      deliveryAddress: snap(addr4),
      generatedOrders: [],
    },
  ]);

  console.log(`   ✔ Created ${await Subscription.countDocuments()} subscriptions`);
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------
async function main() {
  const clearOnly = process.argv.includes('--clear');

  try {
    await mongoose.connect(MONGO_URI);
    console.log(`✅  Connected to MongoDB: ${mongoose.connection.host} (${mongoose.connection.name})`);

    await clearCollections();

    if (!clearOnly) {
      await seed();
      console.log('\n🌱  Seed complete. Summary:');
      console.log(`    Users         : ${await User.countDocuments()}`);
      console.log(`    Addresses     : ${await Address.countDocuments()}`);
      console.log(`    Meals         : ${await Meal.countDocuments()}`);
      console.log(`    Carts         : ${await Cart.countDocuments()}`);
      console.log(`    Orders        : ${await Order.countDocuments()}`);
      console.log(`    Subscriptions : ${await Subscription.countDocuments()}`);
    }
  } catch (err) {
    console.error('\n❌  Seed failed:', err.message);
    if (err.errors) {
      Object.entries(err.errors).forEach(([field, e]) => {
        console.error(`    • ${field}: ${e.message}`);
      });
    }
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    console.log('\n🔌  Disconnected.');
  }
}

main();
