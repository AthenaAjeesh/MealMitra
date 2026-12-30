import mongoose from 'mongoose';

const { Schema } = mongoose;

// ---------------------------------------------------------------------------
// Sub-schema: Nutritional info (optional, chef-provided)
// ---------------------------------------------------------------------------
const nutritionSchema = new Schema(
  {
    calories: { type: Number, min: 0 },
    protein: { type: Number, min: 0 },   // grams
    carbs: { type: Number, min: 0 },     // grams
    fat: { type: Number, min: 0 },       // grams
  },
  { _id: false }
);

// ---------------------------------------------------------------------------
// Sub-schema: Availability window within a single day
// ---------------------------------------------------------------------------
const availabilityWindowSchema = new Schema(
  {
    // Days of the week this meal is offered (0=Sun … 6=Sat)
    days: [
      {
        type: Number,
        min: 0,
        max: 6,
      },
    ],
    // Delivery slot labels — e.g. "Lunch (12pm–2pm)", "Dinner (7pm–9pm)"
    slots: [
      {
        type: String,
        enum: [
          'Breakfast (7am–10am)',
          'Lunch (12pm–2pm)',
          'Evening Snack (4pm–6pm)',
          'Dinner (7pm–9pm)',
        ],
      },
    ],
    // Max number of orders the chef accepts per slot
    maxOrdersPerSlot: { type: Number, default: 20, min: 1 },
  },
  { _id: false }
);

// ---------------------------------------------------------------------------
// Meal schema
// ---------------------------------------------------------------------------
const mealSchema = new Schema(
  {
    chef: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Meal must belong to a chef'],
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Meal name is required'],
      trim: true,
      minlength: [3, 'Meal name must be at least 3 characters'],
      maxlength: [100, 'Meal name cannot exceed 100 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
    },
    // Regional cuisine tag for the Taste of Home explorer
    cuisine: {
      type: String,
      required: [true, 'Cuisine type is required'],
      enum: {
        values: [
          'South Indian',
          'North Indian',
          'Maharashtrian',
          'Bengali',
          'Gujarati',
          'Punjabi',
          'Rajasthani',
          'Kerala',
          'Goan',
          'Hyderabadi',
          'Continental',
          'Chinese',
          'Other',
        ],
        message: '{VALUE} is not a supported cuisine type',
      },
      index: true,
    },
    // Meal category for browse/filter
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: {
        values: [
          'Lunch Thalis',
          'Dinner Combos',
          'Healthy Millet Bowls',
          'Breakfast Tiffins',
          'High-Protein Home Meals',
          'Festive Specials',
          'Snacks',
          'Desserts',
        ],
        message: '{VALUE} is not a supported category',
      },
      index: true,
    },
    // Dietary classification
    dietType: {
      type: String,
      required: [true, 'Diet type is required'],
      enum: {
        values: ['veg', 'non-veg', 'vegan', 'jain'],
        message: 'Diet type must be veg, non-veg, vegan, or jain',
      },
      index: true,
    },
    // Ingredients list (for allergen awareness)
    ingredients: [{ type: String, trim: true }],
    // Allergen flags
    allergens: [
      {
        type: String,
        enum: ['gluten', 'dairy', 'nuts', 'soy', 'eggs', 'shellfish'],
      },
    ],
    images: [{ type: String, trim: true }],
    // Pricing
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [1, 'Price must be at least ₹1'],
    },
    // Optional discounted price (e.g. for subscribers)
    discountedPrice: {
      type: Number,
      validate: {
        validator: function (v) {
          if (v == null) return true;
          // Update validators receive a query. The controller checks the
          // existing price when the update does not include one.
          const price = this instanceof mongoose.Query ? this.get('price') : this.price;
          return Number.isFinite(v) && v > 0 && (price == null || v < price);
        },
        message: 'Discounted price must be greater than 0 and less than the base price',
      },
    },
    portionSize: {
      type: String,
      trim: true,
      maxlength: [50, 'Portion size cannot exceed 50 characters'],
      // e.g. "Serves 1", "300g", "Full thali"
    },
    preparationTime: {
      type: Number, // minutes
      min: [1, 'Preparation time must be at least 1 minute'],
    },
    nutrition: { type: nutritionSchema },
    availability: { type: availabilityWindowSchema },
    // Toggle the chef can flip without deleting the meal
    isAvailable: { type: Boolean, default: true, index: true },
    // Soft-delete — excluded from customer listings but preserved for order history
    isActive: { type: Boolean, default: true, index: true },
    // Aggregate stats maintained via application logic
    averageRating: { type: Number, default: 0, min: 0, max: 5 },
    totalRatings: { type: Number, default: 0, min: 0 },
    totalOrderCount: { type: Number, default: 0, min: 0 },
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
// Compound: used for the main customer browse feed
mealSchema.index({ isAvailable: 1, isActive: 1, cuisine: 1 });
mealSchema.index({ isAvailable: 1, isActive: 1, category: 1 });
mealSchema.index({ isAvailable: 1, isActive: 1, dietType: 1 });
// Text search on name and description
mealSchema.index({ name: 'text', description: 'text' });

// ---------------------------------------------------------------------------
// Virtual: effective price (discounted if set, otherwise base price)
// ---------------------------------------------------------------------------
mealSchema.virtual('effectivePrice').get(function () {
  return this.discountedPrice != null ? this.discountedPrice : this.price;
});

const Meal = mongoose.model('Meal', mealSchema);

export default Meal;
