
import Subscription from '../models/Subscription.js';
import Meal from '../models/Meal.js';
import User from '../models/User.js';

// ---------------------------------------------------------------------------
// Helper: Validate delivery address
// ---------------------------------------------------------------------------
const validateAddress = (address) => {
  const requiredFields = [
    'fullName',
    'phone',
    'line1',
    'city',
    'state',
    'pincode',
  ];

  if (!address) return false;

  return requiredFields.every(
    (field) => String(address[field] || '').trim()
  );
};

// ---------------------------------------------------------------------------
// 1. CREATE SUBSCRIPTION
// POST /api/subscriptions
// ---------------------------------------------------------------------------
export const createSubscription = async (req, res, next) => {
  try {
    const {
      mealId,
      plan,
      deliverySlot,
      startDate,
      deliveryAddress,
      paymentMethod,
    } = req.body;

    if (
      !mealId ||
      !plan ||
      !deliverySlot ||
      !startDate ||
      !deliveryAddress ||
      !paymentMethod
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required subscription details.',
      });
    }

    const validPlans = ['daily', 'weekly', 'monthly'];
    const validSlots = [
      'Breakfast (7am–10am)',
      'Lunch (12pm–2pm)',
      'Evening Snack (4pm–6pm)',
      'Dinner (7pm–9pm)',
    ];
    const validPaymentMethods = [
      'cod', 'upi', 'card', 'netbanking', 'wallet',
    ];

    if (!validPlans.includes(plan)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid subscription plan.',
      });
    }

    if (!validSlots.includes(deliverySlot)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid delivery slot.',
      });
    }

    if (!validPaymentMethods.includes(paymentMethod)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid payment method.',
      });
    }

    if (!validateAddress(deliveryAddress)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a complete delivery address.',
      });
    }

    const meal = await Meal.findById(mealId);

    if (!meal || !meal.isActive || !meal.isAvailable) {
      return res.status(404).json({
        success: false,
        message: 'Meal not found or currently unavailable.',
      });
    }

    const chef = await User.findById(meal.chef);

    if (!chef || !chef.isActive || chef.chefProfile?.isAcceptingOrders === false) {
      return res.status(400).json({
        success: false,
        message: 'This chef is currently not accepting orders.',
      });
    }

    if (
      meal.availability?.slots?.length &&
      !meal.availability.slots.includes(deliverySlot)
    ) {
      return res.status(400).json({
        success: false,
        message: 'This meal is not available in the selected delivery slot.',
      });
    }

    const parsedStartDate = new Date(startDate);

    if (Number.isNaN(parsedStartDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: 'Invalid subscription start date.',
      });
    }

    parsedStartDate.setHours(0, 0, 0, 0);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (parsedStartDate < today) {
      return res.status(400).json({
        success: false,
        message: 'Subscription cannot start in the past.',
      });
    }

    const durationDays = {
      daily: 1,
      weekly: 7,
      monthly: 30,
    }[plan];

    const endDate = new Date(parsedStartDate);
    endDate.setDate(endDate.getDate() + durationDays - 1);

    // Get the days on which this meal is available.
    const availableDays = meal.availability?.days?.length
    ? meal.availability.days
    : [0, 1, 2, 3, 4, 5, 6];

    // Ensure the subscription starts on an available delivery day.
    if (!availableDays.includes(parsedStartDate.getDay())) {
    return res.status(400).json({
        success: false,
        message: 'This meal is not available on the selected start date.',
    });
    }

    // Count actual delivery days within the subscription period.
    let deliveryCount = 0;
    const currentDate = new Date(parsedStartDate);

    while (currentDate <= endDate) {
    if (availableDays.includes(currentDate.getDay())) {
        deliveryCount++;
    }

    currentDate.setDate(currentDate.getDate() + 1);
    }

    const pricePerMeal = meal.discountedPrice ?? meal.price;
    const totalAmount = pricePerMeal * deliveryCount;

    const subscription = await Subscription.create({
      customer: req.user._id,
      meal: meal._id,
      chef: chef._id,
      plan,
      deliverySlot,
      startDate: parsedStartDate,
      endDate,
      status: 'active',
      pricePerMeal,
      totalAmount,
      payment: {
        method: paymentMethod,
        status: 'pending',
      },
      deliveryAddress: {
        fullName: deliveryAddress.fullName.trim(),
        phone: deliveryAddress.phone.trim(),
        line1: deliveryAddress.line1.trim(),
        line2: deliveryAddress.line2?.trim() || '',
        landmark: deliveryAddress.landmark?.trim() || '',
        city: deliveryAddress.city.trim(),
        state: deliveryAddress.state.trim(),
        pincode: deliveryAddress.pincode.trim(),
      },
    });

    res.status(201).json({
      success: true,
      message: 'Subscription created successfully.',
      subscription,
    });
  } catch (error) {
    next(error);
  }
};

// ---------------------------------------------------------------------------
// 2. GET CUSTOMER SUBSCRIPTIONS
// GET /api/subscriptions/my-subscriptions
// ---------------------------------------------------------------------------
export const getMySubscriptions = async (req, res, next) => {
  try {
    const subscriptions = await Subscription.find({
      customer: req.user._id,
    })
      .populate('meal', 'name image price cuisine dietType')
      .populate('chef', 'name');

    res.status(200).json({
      success: true,
      count: subscriptions.length,
      subscriptions,
    });
  } catch (error) {
    next(error);
  }
};

// ---------------------------------------------------------------------------
// 3. GET SINGLE SUBSCRIPTION
// GET /api/subscriptions/:id
// ---------------------------------------------------------------------------
export const getSubscriptionById = async (req, res, next) => {
  try {
    const subscription = await Subscription.findById(req.params.id)
      .populate('meal')
      .populate('chef', 'name email phone')
      .populate('customer', 'name email phone')
      .populate('generatedOrders');

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: 'Subscription not found.',
      });
    }

    const isOwner =
      subscription.customer._id.toString() === req.user._id.toString();

    const isAssignedChef =
      subscription.chef._id.toString() === req.user._id.toString();

    if (
      !isOwner &&
      !isAssignedChef &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to view this subscription.',
      });
    }

    res.status(200).json({
      success: true,
      subscription,
    });
  } catch (error) {
    next(error);
  }
};

// ---------------------------------------------------------------------------
// 4. PAUSE SUBSCRIPTION
// PATCH /api/subscriptions/:id/pause
// ---------------------------------------------------------------------------
export const pauseSubscription = async (req, res, next) => {
  try {
    const subscription = await Subscription.findOne({
      _id: req.params.id,
      customer: req.user._id,
    });

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: 'Subscription not found.',
      });
    }

    if (subscription.status !== 'active') {
      return res.status(400).json({
        success: false,
        message: 'Only active subscriptions can be paused.',
      });
    }

    subscription.status = 'paused';

    if (req.body.resumeDate) {
      const resumeDate = new Date(req.body.resumeDate);

      if (
        Number.isNaN(resumeDate.getTime()) ||
        resumeDate <= new Date() ||
        resumeDate > subscription.endDate
      ) {
        return res.status(400).json({
          success: false,
          message: 'Please provide a valid future resume date within the subscription period.',
        });
      }

      subscription.resumeDate = resumeDate;
    }

    await subscription.save();

    res.status(200).json({
      success: true,
      message: 'Subscription paused successfully.',
      subscription,
    });
  } catch (error) {
    next(error);
  }
};

// ---------------------------------------------------------------------------
// 5. RESUME SUBSCRIPTION
// PATCH /api/subscriptions/:id/resume
// ---------------------------------------------------------------------------
export const resumeSubscription = async (req, res, next) => {
  try {
    const subscription = await Subscription.findOne({
      _id: req.params.id,
      customer: req.user._id,
    });

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: 'Subscription not found.',
      });
    }

    if (subscription.status !== 'paused') {
      return res.status(400).json({
        success: false,
        message: 'Only paused subscriptions can be resumed.',
      });
    }

    if (subscription.endDate < new Date()) {
      subscription.status = 'expired';
      await subscription.save();

      return res.status(400).json({
        success: false,
        message: 'This subscription has expired.',
      });
    }

    subscription.status = 'active';
    subscription.resumeDate = undefined;

    await subscription.save();

    res.status(200).json({
      success: true,
      message: 'Subscription resumed successfully.',
      subscription,
    });
  } catch (error) {
    next(error);
  }
};

// ---------------------------------------------------------------------------
// 6. SKIP A DELIVERY DATE
// PATCH /api/subscriptions/:id/skip
// ---------------------------------------------------------------------------
export const skipDelivery = async (req, res, next) => {
  try {
    const subscription = await Subscription.findOne({
      _id: req.params.id,
      customer: req.user._id,
    });

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: 'Subscription not found.',
      });
    }

    if (subscription.status !== 'active') {
      return res.status(400).json({
        success: false,
        message: 'Only active subscriptions can skip deliveries.',
      });
    }

    if (!req.body.date) {
      return res.status(400).json({
        success: false,
        message: 'Please provide the delivery date to skip.',
      });
    }

    const skipDate = new Date(req.body.date);

    if (Number.isNaN(skipDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: 'Invalid delivery date.',
      });
    }

    skipDate.setHours(0, 0, 0, 0);

    const start = new Date(subscription.startDate);
    start.setHours(0, 0, 0, 0);

    const end = new Date(subscription.endDate);
    end.setHours(0, 0, 0, 0);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (skipDate < today || skipDate < start || skipDate > end) {
      return res.status(400).json({
        success: false,
        message: 'You can only skip a future delivery date within the subscription period.',
      });
    }

    if (subscription.isDatePaused(skipDate)) {
      return res.status(400).json({
        success: false,
        message: 'This delivery date has already been skipped.',
      });
    }

    subscription.pausedDates.push(skipDate);
    await subscription.save();

    res.status(200).json({
      success: true,
      message: 'Delivery skipped successfully.',
      subscription,
    });
  } catch (error) {
    next(error);
  }
};

// ---------------------------------------------------------------------------
// 7. CANCEL SUBSCRIPTION
// PATCH /api/subscriptions/:id/cancel
// ---------------------------------------------------------------------------
export const cancelSubscription = async (req, res, next) => {
  try {
    const subscription = await Subscription.findOne({
      _id: req.params.id,
      customer: req.user._id,
    });

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: 'Subscription not found.',
      });
    }

    if (!['active', 'paused'].includes(subscription.status)) {
      return res.status(400).json({
        success: false,
        message: 'This subscription cannot be cancelled.',
      });
    }

    const reason = String(req.body.reason || '').trim();

    if (reason.length > 300) {
      return res.status(400).json({
        success: false,
        message: 'Cancellation reason cannot exceed 300 characters.',
      });
    }

    subscription.status = 'cancelled';
    subscription.cancellationReason = reason;
    subscription.cancelledAt = new Date();

    await subscription.save();

    res.status(200).json({
      success: true,
      message: 'Subscription cancelled successfully.',
      subscription,
    });
  } catch (error) {
    next(error);
  }
};

// ---------------------------------------------------------------------------
// 8. GET CHEF SUBSCRIPTIONS
// GET /api/subscriptions/chef
// ---------------------------------------------------------------------------
export const getChefSubscriptions = async (req, res, next) => {
  try {
    const subscriptions = await Subscription.find({
      chef: req.user._id,
    })
      .populate('customer', 'name email phone')
      .populate('meal', 'name image price cuisine dietType');

    res.status(200).json({
      success: true,
      count: subscriptions.length,
      subscriptions,
    });
  } catch (error) {
    next(error);
  }
};
