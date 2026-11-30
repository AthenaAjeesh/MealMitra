import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const { Schema } = mongoose;

// ---------------------------------------------------------------------------
// Sub-schema: Chef-specific profile (only populated when role === 'chef')
// ---------------------------------------------------------------------------
const chefProfileSchema = new Schema(
  {
    kitchenName: {
      type: String,
      trim: true,
      maxlength: [100, 'Kitchen name cannot exceed 100 characters'],
    },
    bio: {
      type: String,
      trim: true,
      maxlength: [500, 'Bio cannot exceed 500 characters'],
    },
    // FSSAI licence number (Food Safety and Standards Authority of India)
    fssaiLicence: {
      type: String,
      trim: true,
      match: [/^\d{14}$/, 'FSSAI licence must be a 14-digit number'],
    },
    // Cuisines this chef specialises in
    cuisineSpecialties: [
      {
        type: String,
        enum: [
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
      },
    ],
    // Pincodes / areas the chef delivers to
    serviceAreas: [{ type: String, trim: true }],
    // Average rating derived from Order reviews (maintained via application logic)
    averageRating: { type: Number, default: 0, min: 0, max: 5 },
    totalRatings: { type: Number, default: 0, min: 0 },
    isVerified: { type: Boolean, default: false },
    isAcceptingOrders: { type: Boolean, default: true },
  },
  { _id: false }
);

// ---------------------------------------------------------------------------
// Main User schema
// ---------------------------------------------------------------------------
const userSchema = new Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [80, 'Name cannot exceed 80 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
    },
    phone: {
      type: String,
      trim: true,
      match: [/^[6-9]\d{9}$/, 'Please provide a valid 10-digit Indian mobile number'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false, // never returned in queries by default
    },
    role: {
      type: String,
      enum: {
        values: ['customer', 'chef', 'admin'],
        message: 'Role must be customer, chef, or admin',
      },
      default: 'customer',
    },
    profileImage: { type: String, trim: true },
    // Chef-only sub-document (undefined for customers and admins)
    chefProfile: { type: chefProfileSchema, default: undefined },
    // Soft-disable an account without deleting it
    isActive: { type: Boolean, default: true },
    lastLoginAt: { type: Date },
    // JWT password-reset token fields (used in Stage 4)
    resetPasswordToken: { type: String, select: false },
    resetPasswordExpire: { type: Date, select: false },
  },
  {
    timestamps: true, // adds createdAt and updatedAt
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ---------------------------------------------------------------------------
// Indexes
// ---------------------------------------------------------------------------
userSchema.index({ role: 1 });
userSchema.index({ 'chefProfile.isVerified': 1, role: 1 });

// ---------------------------------------------------------------------------
// Pre-save hook: hash password before persisting
// ---------------------------------------------------------------------------
userSchema.pre('save', async function (next) {
  // Only re-hash if the password field was actually modified
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// ---------------------------------------------------------------------------
// Instance method: compare a plain-text password against the stored hash
// ---------------------------------------------------------------------------
userSchema.methods.matchPassword = async function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

// ---------------------------------------------------------------------------
// Virtual: expose id as a plain string (Mongoose adds _id by default)
// ---------------------------------------------------------------------------
userSchema.virtual('isChef').get(function () {
  return this.role === 'chef';
});

const User = mongoose.model('User', userSchema);

export default User;
