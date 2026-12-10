const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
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
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false,
    },
    phone: {
      type: String,
      trim: true,
      default: '+91 98260 00000',
    },
    role: {
      type: String,
      enum: ['seeker', 'owner', 'admin'],
      default: 'seeker',
    },
    preferences: {
      budgetMin: { type: Number, default: 4000, min: 0 },
      budgetMax: { type: Number, default: 15000, min: 0 },
      preferredAreas: { type: [String], default: [] },
      propertyType: {
        type: String,
        enum: ['Any', 'PG', 'Flat', 'Room', 'Hostel', 'House'],
        default: 'Any',
      },
      furnishing: {
        type: String,
        enum: ['Any', 'Furnished', 'Semi', 'Unfurnished'],
        default: 'Any',
      },
      gender: {
        type: String,
        enum: ['Male', 'Female', 'Any'],
        default: 'Any',
      },
      amenities: { type: [String], default: [] },
      workplace: {
        name: { type: String, default: 'SGSITS Indore' },
        lat: { type: Number, default: 22.7244 },
        lng: { type: Number, default: 75.8719 },
      },
    },
    favorites: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Listing',
      },
    ],
  },
  {
    timestamps: { createdAt: true, updatedAt: true },
  }
);

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
