const express = require('express');
const { body, query } = require('express-validator');
const Listing = require('../models/Listing');
const Review = require('../models/Review');
const { protect, optionalAuth, authorize } = require('../middleware/auth');
const { handleValidation } = require('../middleware/validate');
const { calculateMatchForListing, DEFAULT_WORKPLACE } = require('../utils/matchEngine');

const router = express.Router();

// GET /api/listings - query filters, sort, pagination
router.get(
  '/',
  optionalAuth,
  [
    query('page').optional().isInt({ min: 1 }).toInt(),
    query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
    query('minRent').optional().isNumeric(),
    query('maxRent').optional().isNumeric(),
  ],
  handleValidation,
  async (req, res, next) => {
    try {
      const {
        search,
        area,
        propertyType,
        bhk,
        furnishing,
        genderAllowed,
        amenities,
        verified,
        minRent,
        maxRent,
        owner,
        sort = 'newest',
        page = 1,
        limit = 12,
      } = req.query;

      const filter = {};

      if (search && search.trim()) {
        const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
        filter.$or = [
          { title: regex },
          { area: regex },
          { address: regex },
          { description: regex },
        ];
      }

      if (area && area !== 'All') {
        const areas = area.split(',').map((a) => a.trim()).filter(Boolean);
        if (areas.length === 1) {
          filter.area = new RegExp(areas[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
        } else if (areas.length > 1) {
          filter.area = { $in: areas };
        }
      }

      if (propertyType && propertyType !== 'Any' && propertyType !== 'All') {
        const types = propertyType.split(',').map((t) => t.trim()).filter(Boolean);
        filter.propertyType = types.length > 1 ? { $in: types } : types[0];
      }

      if (bhk && bhk !== 'Any' && bhk !== 'All') {
        filter.bhk = bhk;
      }

      if (furnishing && furnishing !== 'Any' && furnishing !== 'All') {
        filter.furnishing = furnishing;
      }

      if (genderAllowed && genderAllowed !== 'All') {
        if (genderAllowed === 'Male' || genderAllowed === 'Female') {
          filter.genderAllowed = { $in: [genderAllowed, 'Any'] };
        } else {
          filter.genderAllowed = genderAllowed;
        }
      }

      if (amenities) {
        const amenityList = amenities
          .split(',')
          .map((a) => a.trim())
          .filter(Boolean);
        if (amenityList.length > 0) {
          filter.amenities = { $all: amenityList };
        }
      }

      if (verified === 'true') {
        filter.verified = true;
      }

      if (owner) {
        filter.owner = owner;
      }

      if (minRent || maxRent) {
        filter.rent = {};
        if (minRent) filter.rent.$gte = Number(minRent);
        if (maxRent) filter.rent.$lte = Number(maxRent);
      }

      let sortOption = { createdAt: -1 };
      if (sort === 'price_asc') sortOption = { rent: 1 };
      else if (sort === 'price_desc') sortOption = { rent: -1 };
      else if (sort === 'rating') sortOption = { rating: -1, reviewCount: -1 };
      else if (sort === 'views') sortOption = { views: -1 };
      else if (sort === 'newest') sortOption = { createdAt: -1 };

      const pageNum = Math.max(1, Number(page) || 1);
      const limitNum = Math.min(100, Math.max(1, Number(limit) || 12));
      const skip = (pageNum - 1) * limitNum;

      const userPrefs = req.user?.preferences?.toObject
        ? req.user.preferences.toObject()
        : req.user?.preferences || {
            budgetMin: 4000,
            budgetMax: 15000,
            preferredAreas: [],
            propertyType: 'Any',
            furnishing: 'Any',
            gender: 'Any',
            amenities: [],
            workplace: DEFAULT_WORKPLACE,
          };

      let listings = [];
      let total = 0;

      if (sort === 'match') {
        const allMatching = await Listing.find(filter)
          .populate('owner', 'name phone email')
          .lean();
        total = allMatching.length;
        const scored = allMatching
          .map((item) => ({
            ...item,
            match: calculateMatchForListing(item, userPrefs),
          }))
          .sort((a, b) => b.match.score - a.match.score);
        listings = scored.slice(skip, skip + limitNum);
      } else {
        const [docs, count] = await Promise.all([
          Listing.find(filter)
            .populate('owner', 'name phone email')
            .sort(sortOption)
            .skip(skip)
            .limit(limitNum)
            .lean(),
          Listing.countDocuments(filter),
        ]);
        total = count;
        listings = docs.map((item) => ({
          ...item,
          match: calculateMatchForListing(item, userPrefs),
        }));
      }

      res.json({
        success: true,
        listings,
        pagination: {
          total,
          page: pageNum,
          limit: limitNum,
          totalPages: Math.ceil(total / limitNum) || 1,
        },
      });
    } catch (err) {
      next(err);
    }
  }
);

// GET /api/listings/mine - listings owned by logged-in owner
router.get('/mine', protect, authorize('owner', 'admin'), async (req, res, next) => {
  try {
    const listings = await Listing.find({ owner: req.user._id })
      .sort({ createdAt: -1 })
      .lean();
    res.json({ success: true, listings });
  } catch (err) {
    next(err);
  }
});

// GET /api/listings/:id/similar
router.get('/:id/similar', async (req, res, next) => {
  try {
    const target = await Listing.findById(req.params.id).lean();
    if (!target) {
      return res.status(404).json({ success: false, message: 'Listing not found' });
    }

    const minRent = Math.max(0, target.rent * 0.65);
    const maxRent = target.rent * 1.4;

    const similar = await Listing.find({
      _id: { $ne: target._id },
      $or: [
        { area: target.area },
        { propertyType: target.propertyType, rent: { $gte: minRent, $lte: maxRent } },
      ],
    })
      .populate('owner', 'name phone')
      .sort({ verified: -1, rating: -1 })
      .limit(4)
      .lean();

    res.json({ success: true, listings: similar });
  } catch (err) {
    next(err);
  }
});

// GET /api/listings/:id
router.get('/:id', optionalAuth, async (req, res, next) => {
  try {
    const listing = await Listing.findByIdAndUpdate(
      req.params.id,
      { $inc: { views: 1 } },
      { new: true }
    )
      .populate('owner', 'name email phone createdAt')
      .lean();

    if (!listing) {
      return res.status(404).json({ success: false, message: 'Listing not found' });
    }

    if (listing.importedFromSource && listing.owner) {
      listing.owner = {
        _id: listing.owner._id,
        name: listing.sourceOwnerName || listing.source?.website || 'Public Source Listing',
      };
    }

    const reviews = await Review.find({ listing: listing._id })
      .populate('user', 'name role')
      .sort({ createdAt: -1 })
      .lean();

    const sgsitsMatch = calculateMatchForListing(listing, {
      budgetMin: 4000,
      budgetMax: 15000,
      workplace: DEFAULT_WORKPLACE,
    });

    let userMatch = null;
    if (req.user) {
      const prefs = req.user.preferences?.toObject
        ? req.user.preferences.toObject()
        : req.user.preferences || {};
      userMatch = calculateMatchForListing(listing, prefs);
    }

    res.json({
      success: true,
      listing,
      reviews,
      sgsitsDistanceKm: sgsitsMatch.distanceKm,
      sgsitsCommuteText: sgsitsMatch.commuteText,
      match: userMatch,
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/listings - Create listing (owner or admin)
router.post(
  '/',
  protect,
  authorize('owner', 'admin'),
  [
    body('title').trim().isLength({ min: 5, max: 140 }).withMessage('Title must be 5-140 characters'),
    body('description').trim().isLength({ min: 15 }).withMessage('Description must be at least 15 characters'),
    body('propertyType').isIn(['PG', 'Flat', 'Room', 'Hostel', 'House']).withMessage('Invalid property type'),
    body('rent').isFloat({ min: 1000 }).withMessage('Rent must be at least ₹1,000'),
    body('furnishing').isIn(['Furnished', 'Semi', 'Unfurnished']).withMessage('Invalid furnishing type'),
    body('genderAllowed').optional().isIn(['Male', 'Female', 'Any']),
    body('area').trim().notEmpty().withMessage('Area is required'),
    body('address').trim().notEmpty().withMessage('Address is required'),
    body('location.lat').isFloat({ min: -90, max: 90 }).withMessage('Valid latitude is required'),
    body('location.lng').isFloat({ min: -180, max: 180 }).withMessage('Valid longitude is required'),
  ],
  handleValidation,
  async (req, res, next) => {
    try {
      const payload = {
        ...req.body,
        owner: req.user._id,
        brokerage: req.body.brokerage ?? 0,
        verified: req.user.role === 'admin' ? Boolean(req.body.verified) : false,
      };

      const listing = await Listing.create(payload);
      const populated = await Listing.findById(listing._id).populate('owner', 'name phone email');

      res.status(201).json({
        success: true,
        message: 'Listing published successfully!',
        listing: populated,
      });
    } catch (err) {
      next(err);
    }
  }
);

// PUT /api/listings/:id - Update listing (owner of listing or admin)
router.put(
  '/:id',
  protect,
  authorize('owner', 'admin'),
  async (req, res, next) => {
    try {
      const existing = await Listing.findById(req.params.id);
      if (!existing) {
        return res.status(404).json({ success: false, message: 'Listing not found' });
      }

      if (
        existing.owner.toString() !== req.user._id.toString() &&
        req.user.role !== 'admin'
      ) {
        return res.status(403).json({
          success: false,
          message: 'You are not authorized to edit this listing.',
        });
      }

      const allowedFields = [
        'title',
        'description',
        'propertyType',
        'bhk',
        'rent',
        'deposit',
        'maintenance',
        'electricityIncluded',
        'brokerage',
        'furnishing',
        'genderAllowed',
        'area',
        'address',
        'location',
        'amenities',
        'images',
        'availableFrom',
      ];

      allowedFields.forEach((field) => {
        if (req.body[field] !== undefined) {
          existing[field] = req.body[field];
        }
      });

      if (req.user.role === 'admin' && req.body.verified !== undefined) {
        existing.verified = Boolean(req.body.verified);
      }

      await existing.save();
      const populated = await Listing.findById(existing._id).populate('owner', 'name phone email');

      res.json({
        success: true,
        message: 'Listing updated successfully!',
        listing: populated,
      });
    } catch (err) {
      next(err);
    }
  }
);

// DELETE /api/listings/:id
router.delete(
  '/:id',
  protect,
  authorize('owner', 'admin'),
  async (req, res, next) => {
    try {
      const listing = await Listing.findById(req.params.id);
      if (!listing) {
        return res.status(404).json({ success: false, message: 'Listing not found' });
      }

      if (
        listing.owner.toString() !== req.user._id.toString() &&
        req.user.role !== 'admin'
      ) {
        return res.status(403).json({
          success: false,
          message: 'You are not authorized to delete this listing.',
        });
      }

      await listing.deleteOne();
      await Review.deleteMany({ listing: listing._id });

      res.json({
        success: true,
        message: 'Listing deleted successfully.',
      });
    } catch (err) {
      next(err);
    }
  }
);

module.exports = router;
