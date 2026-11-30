import mongoose from 'mongoose';

const { Schema } = mongoose;

// ---------------------------------------------------------------------------
// Sub-schema: a single line-item in the cart
// ---------------------------------------------------------------------------
const cartItemSchema = new Schema(
  {
    meal: {
      type: Schema.Types.ObjectId,
      ref: 'Meal',
      required: [true, 'Cart item must reference a meal'],
    },
    quantity: {
      type: Number,
      required: [true, 'Quantity is required'],
      min: [1, 'Quantity must be at least 1'],
      max: [20, 'Cannot add more than 20 of a single meal'],
      default: 1,
    },
    // Customer's chosen delivery date for this item
    deliveryDate: {
      type: Date,
      required: [true, 'Delivery date is required'],
      validate: {
        validator: (v) => v >= new Date(new Date().setHours(0, 0, 0, 0)),
        message: 'Delivery date cannot be in the past',
      },
    },
    // Chosen delivery slot label (must match Meal.availability.slots)
    deliverySlot: {
      type: String,
      enum: {
        values: [
          'Breakfast (7am–10am)',
          'Lunch (12pm–2pm)',
          'Evening Snack (4pm–6pm)',
          'Dinner (7pm–9pm)',
        ],
        message: '{VALUE} is not a valid delivery slot',
      },
      required: [true, 'Delivery slot is required'],
    },
    // Price captured at the time the item was added to the cart
    // Prevents stale price display if the chef updates the meal later
    priceAtAdd: {
      type: Number,
      required: [true, 'Price at add time is required'],
      min: [0, 'Price cannot be negative'],
    },
    // Special instructions from the customer (e.g. "less spicy")
    specialInstructions: {
      type: String,
      trim: true,
      maxlength: [200, 'Instructions cannot exceed 200 characters'],
    },
  },
  { _id: true, timestamps: false }
);

// ---------------------------------------------------------------------------
// Cart schema — one document per customer (enforced by unique index on user)
// ---------------------------------------------------------------------------
const cartSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Cart must belong to a user'],
      unique: true, // one cart per customer
    },
    items: {
      type: [cartItemSchema],
      default: [],
    },
    // Convenience: a coupon code the customer has applied (validated in service layer)
    appliedCoupon: {
      type: String,
      trim: true,
      uppercase: true,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ---------------------------------------------------------------------------
// Virtual: cart subtotal using the price captured at add time
// ---------------------------------------------------------------------------
cartSchema.virtual('subtotal').get(function () {
  return this.items.reduce((sum, item) => sum + item.priceAtAdd * item.quantity, 0);
});

// ---------------------------------------------------------------------------
// Virtual: total item count
// ---------------------------------------------------------------------------
cartSchema.virtual('itemCount').get(function () {
  return this.items.reduce((sum, item) => sum + item.quantity, 0);
});

const Cart = mongoose.model('Cart', cartSchema);

export default Cart;
