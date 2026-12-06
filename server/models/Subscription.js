
import mongoose from 'mongoose';

const { Schema } = mongoose;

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

const subscriptionSchema = new Schema(
  {
    customer: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },

    // Subscription duration
    plan: {
      type: String,
      required: true,
      enum: ['daily', 'weekly', 'monthly'],
    },

    // Customer's food preferences
    dietPreference: {
      type: String,
      enum: ['any', 'veg', 'non-veg', 'vegan'],
      default: 'any',
    },

    // Empty arrays mean the customer is flexible
    preferredSlots: {
      type: [{
        type: String,
        enum: [
          'Breakfast (7am–10am)',
          'Lunch (12pm–2pm)',
          'Evening Snack (4pm–6pm)',
          'Dinner (7pm–9pm)',
        ],
      }],
      default: [],
    },

    // 0 = Sunday, 1 = Monday ... 6 = Saturday
    preferredDays: {
      type: [{
        type: Number,
        min: 0,
        max: 6,
      }],
      default: [],
    },

    // Optional preferred spending limit per meal
    budgetPerMeal: {
      type: Number,
      min: 0,
      default: null,
    },

    startDate: {
      type: Date,
      required: true,
    },

    endDate: {
      type: Date,
      required: true,
    },

    status: {
      type: String,
      enum: ['active', 'paused', 'cancelled', 'expired'],
      default: 'active',
      index: true,
    },

    // Pause and skip support
    pausedDates: [{ type: Date }],
    resumeDate: Date,

    // Payment details
    payment: {
      method: {
        type: String,
        enum: ['cod', 'upi', 'card', 'netbanking', 'wallet'],
      },
      status: {
        type: String,
        enum: ['pending', 'paid', 'failed', 'refunded'],
        default: 'pending',
      },
      transactionId: String,
      paidAt: Date,
    },

    deliveryAddress: {
      type: addressSnapshotSchema,
      required: true,
    },

    generatedOrders: [{
      type: Schema.Types.ObjectId,
      ref: 'Order',
    }],

    cancellationReason: {
      type: String,
      trim: true,
      maxlength: 300,
    },

    cancelledAt: Date,
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

subscriptionSchema.index({ customer: 1, status: 1 });
subscriptionSchema.index({ status: 1, endDate: 1 });

subscriptionSchema.virtual('daysRemaining').get(function () {
  if (this.status === 'cancelled' || this.status === 'expired') {
    return 0;
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const end = new Date(this.endDate);
  end.setHours(0, 0, 0, 0);

  const diff = Math.ceil(
    (end - today) / (1000 * 60 * 60 * 24)
  );

  return Math.max(0, diff);
});

subscriptionSchema.virtual('mealsDelivered').get(function () {
  return this.generatedOrders?.length || 0;
});

subscriptionSchema.methods.isDatePaused = function (date) {
  const selectedDate = new Date(date).toDateString();

  return this.pausedDates.some(
    (pausedDate) =>
      new Date(pausedDate).toDateString() === selectedDate
  );
};

const Subscription = mongoose.model('Subscription', subscriptionSchema);

export default Subscription;
