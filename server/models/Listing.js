const mongoose = require('mongoose');

const AMENITIES_ENUM = [
  'WiFi',
  'Meals',
  'AC',
  'Parking',
  'Laundry',
  'Power Backup',
  'CCTV',
  'Gym',
  'Attached Bathroom',
  'Water Purifier',
];

const listingSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [160, 'Title cannot exceed 160 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters'],
      maxlength: [3000, 'Description cannot exceed 3000 characters'],
    },
    propertyType: {
      type: String,
      enum: ['PG', 'Flat', 'Room', 'Hostel', 'House'],
      required: [true, 'Property type is required'],
      index: true,
    },
    bhk: {
      type: String,
      default: '1 RK',
      trim: true,
    },
    rent: {
      type: Number,
      required: [true, 'Monthly rent is required'],
      min: [1000, 'Rent must be at least ₹1,000'],
      index: true,
    },
    rentRangeText: {
      type: String,
      default: '',
      trim: true,
    },
    sharingOptions: {
      type: [String],
      default: [],
    },
    availability: {
      type: String,
      default: 'Available',
      trim: true,
    },
    deposit: {
      type: Number,
      default: 0,
      min: 0,
    },
    maintenance: {
      type: Number,
      default: 0,
      min: 0,
    },
    electricityIncluded: {
      type: Boolean,
      default: false,
    },
    brokerage: {
      type: Number,
      default: 0,
      min: 0,
    },
    furnishing: {
      type: String,
      enum: ['Furnished', 'Semi', 'Unfurnished'],
      required: [true, 'Furnishing status is required'],
      index: true,
    },
    genderAllowed: {
      type: String,
      enum: ['Male', 'Female', 'Any'],
      default: 'Any',
      index: true,
    },
    area: {
      type: String,
      required: [true, 'Area/locality is required'],
      trim: true,
      index: true,
    },
    address: {
      type: String,
      required: [true, 'Address is required'],
      trim: true,
    },
    location: {
      lat: {
        type: Number,
        required: [true, 'Latitude is required'],
      },
      lng: {
        type: Number,
        required: [true, 'Longitude is required'],
      },
    },
    approximateLocation: {
      type: Boolean,
      default: false,
    },
    amenities: {
      type: [String],
      enum: AMENITIES_ENUM,
      default: [],
    },
    images: {
      type: [String],
      default: [],
    },
    availableFrom: {
      type: Date,
      default: Date.now,
    },
    verified: {
      type: Boolean,
      default: false,
      index: true,
    },
    source: {
      website: { type: String, default: '', trim: true },
      url: { type: String, default: '', trim: true },
      claimedVerified: { type: String, default: '', trim: true },
    },
    sourceOwnerName: {
      type: String,
      default: '',
      trim: true,
    },
    sourceOwnerPhoneMasked: {
      type: String,
      default: '',
      trim: true,
    },
    importedFromSource: {
      type: Boolean,
      default: false,
      index: true,
    },
    views: {
      type: Number,
      default: 0,
    },
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    reviewCount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: true },
  }
);

listingSchema.index({ area: 1, propertyType: 1, rent: 1 });
listingSchema.index({ title: 'text', description: 'text', area: 'text', address: 'text' });

module.exports = mongoose.model('Listing', listingSchema);
module.exports.AMENITIES_ENUM = AMENITIES_ENUM;
