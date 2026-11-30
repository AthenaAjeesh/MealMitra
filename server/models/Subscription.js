import mongoose from 'mongoose';

const { Schema } = mongoose;

// ---------------------------------------------------------------------------
// Address snapshot reused from Order — keep it DRY via a shared inline def
// ---------------------------------------------------------------------------
const addressSnapshotSchema = new Schema(
  {
    fullName: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    line1: { type: String, required: true, trim: true },
    line2: { type: String, trim: true },
    landmark: { type: String, trim: true },
    city: { type: String, required: true, trim: true },
    state: { type: String, required: true, trim: true },
    pincode: { type: String, required: true, trim: true },
  },
  { _id: false }
);

// ---------------------------------------------------------------------------
// Subscription schema
//
// Plan durations:
//   daily   → 1 day  (essentially a trial / one-off day pass)
//   weekly  → 7 days
//   monthly → 30 days
//
// Status lifecycle:
//   active → paused  (customer-initiated, resumes on resumeDate)
//   paused → active  (auto-resume or manual resume)
//   active → cancelled
//   expired: set by a cron job when endDate < today and status was active/paused
// ---------------------------------------------------------------------------
const subscriptionSchema = new Schema(
  {
    customer: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Subscription must have a customer'],
      index: true,
    },
    // The specific meal the customer subscribed to
    meal: {
      type: Schema.Types.ObjectId,
      ref: 'Meal',
      required: [true, 'Subscription must reference a meal'],
    },
    // The chef who provides the meal (denormalised for fast chef-side queries)
    chef: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Subscription must reference a chef'],
    },
    plan: {
      type: String,
      required: [true, 'Plan type is required'],
      enum: {
        values: ['daily', 'weekly', 'monthly'],
        message: 'Plan must be daily, weekly, or monthly',
      },
    },
    // Chosen meal slot for every delivery in this subscription
    deliverySlot: {
      type: String,
      required: [true, 'Delivery slot is required'],
      enum: [
        'Breakfast (7am–10am)',
        'Lunch (12pm–2pm)',
        'Evening Snack (4pm–6pm)',
        'Dinner (7pm–9pm)',
      ],
    },
    startDate: {
      type: Date,
      required: [true, 'Start date is required'],
    },
    endDate: {
      type: Date,
      required: [true, 'End date is required'],
    },
    status: {
      type: String,
      enum: {
        values: ['active', 'paused', 'cancelled', 'expired'],
        message: '{VALUE} is not a valid subscription status',
      },
      default: 'active',
      index: true,
    },
    // --- Pause / resume support ---
    // Array of individual dates the customer chose to skip delivery
    pausedDates: [
      {
        type: Date,
      },
    ],
    // When the subscription is paused, store the date it should auto-resume
    resumeDate: { type: Date },

    // Pricing snapshot at subscription time
    pricePerMeal: {
      type: Number,
      required: [true, 'Price per meal is required'],
      min: [0, 'Price cannot be negative'],
    },
    totalAmount: {
      type: Number,
      required: [true, 'Total amount is required'],
      min: [0, 'Total amount cannot be negative'],
    },

    // Payment reference for the subscription purchase
    payment: {
      method: {
        type: String,
        enum: ['cod', 'upi', 'card', 'netbanking', 'wallet'],
        required: true,
      },
      status: {
        type: String,
        enum: ['pending', 'paid', 'failed', 'refunded'],
        default: 'pending',
      },
      transactionId: { type: String, trim: true },
      paidAt: { type: Date },
    },

    deliveryAddress: {
      type: addressSnapshotSchema,
      required: [true, 'Delivery address is required'],
    },

    // IDs of all Order documents generated from this subscription
    // Populated as daily orders are auto-created by a scheduled job
    generatedOrders: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Order',
      },
    ],

    // Reason provided when customer cancels
    cancellationReason: { type: String, trim: true, maxlength: 300 },
    cancelledAt: { type: Date },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ---------------------------------------------------------------------------
// Indexes
// ---------------------------------------------------------------------------
subscriptionSchema.index({ customer: 1, status: 1 });
subscriptionSchema.index({ status: 1, endDate: 1 });  // for expiry cron job
subscriptionSchema.index({ chef: 1, status: 1 });

// ---------------------------------------------------------------------------
// Virtual: days remaining in the subscription
// ---------------------------------------------------------------------------
subscriptionSchema.virtual('daysRemaining').get(function () {
  if (this.status === 'cancelled' || this.status === 'expired') return 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const end = new Date(this.endDate);
  end.setHours(0, 0, 0, 0);
  const diff = Math.ceil((end - today) / (1000 * 60 * 60 * 24));
  return Math.max(0, diff);
});

// ---------------------------------------------------------------------------
// Virtual: total meals delivered (order count from generatedOrders)
// ---------------------------------------------------------------------------
subscriptionSchema.virtual('mealsDelivered').get(function () {
  return this.generatedOrders ? this.generatedOrders.length : 0;
});

// ---------------------------------------------------------------------------
// Instance method: check whether a given date is a paused/skipped date
// ---------------------------------------------------------------------------
subscriptionSchema.methods.isDatePaused = function (date) {
  const d = new Date(date).toDateString();
  return this.pausedDates.some((p) => new Date(p).toDateString() === d);
};

const Subscription = mongoose.model('Subscription', subscriptionSchema);

export default Subscription;
