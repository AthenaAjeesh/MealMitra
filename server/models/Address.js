import mongoose from 'mongoose';

const { Schema } = mongoose;

// ---------------------------------------------------------------------------
// Address schema
// A customer can save multiple addresses (home, hostel, office, etc.)
// Orders embed a *snapshot* of this data at checkout time so that editing
// or deleting a saved address never corrupts historical order records.
// ---------------------------------------------------------------------------
const addressSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Address must belong to a user'],
      index: true,
    },
    label: {
      type: String,
      trim: true,
      maxlength: [30, 'Label cannot exceed 30 characters'],
      default: 'Home',
      // e.g. "Home", "PG", "Office", "Hostel"
    },
    fullName: {
      type: String,
      required: [true, 'Recipient name is required'],
      trim: true,
      maxlength: [80, 'Name cannot exceed 80 characters'],
    },
    phone: {
      type: String,
      required: [true, 'Contact number is required'],
      trim: true,
      match: [/^[6-9]\d{9}$/, 'Please provide a valid 10-digit Indian mobile number'],
    },
    line1: {
      type: String,
      required: [true, 'Address line 1 is required'],
      trim: true,
      maxlength: [150, 'Address line 1 cannot exceed 150 characters'],
    },
    line2: {
      type: String,
      trim: true,
      maxlength: [150, 'Address line 2 cannot exceed 150 characters'],
    },
    landmark: {
      type: String,
      trim: true,
      maxlength: [100, 'Landmark cannot exceed 100 characters'],
    },
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true,
      maxlength: [60, 'City cannot exceed 60 characters'],
    },
    state: {
      type: String,
      required: [true, 'State is required'],
      trim: true,
      maxlength: [60, 'State cannot exceed 60 characters'],
    },
    pincode: {
      type: String,
      required: [true, 'Pincode is required'],
      trim: true,
      match: [/^\d{6}$/, 'Pincode must be a 6-digit number'],
    },
    isDefault: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// ---------------------------------------------------------------------------
// Compound index: user + isDefault — used to quickly find the default address
// ---------------------------------------------------------------------------
addressSchema.index({ user: 1, isDefault: 1 });

// ---------------------------------------------------------------------------
// Utility: produce a plain snapshot object suitable for embedding in an Order
// ---------------------------------------------------------------------------
addressSchema.methods.toSnapshot = function () {
  return {
    fullName: this.fullName,
    phone: this.phone,
    line1: this.line1,
    line2: this.line2 ?? '',
    landmark: this.landmark ?? '',
    city: this.city,
    state: this.state,
    pincode: this.pincode,
  };
};

const Address = mongoose.model('Address', addressSchema);

export default Address;
