const express = require('express');
const Listing = require('../models/Listing');
const User = require('../models/User');
const { protect, optionalAuth } = require('../middleware/auth');
const { rankListings, calculateMatchForListing, DEFAULT_WORKPLACE } = require('../utils/matchEngine');

const router = express.Router();

// GET /api/match - Ranked listings for current user (or default SGSITS preferences if guest)
router.get('/', optionalAuth, async (req, res, next) => {
  try {
    const preferences = req.user?.preferences?.toObject
      ? req.user.preferences.toObject()
      : req.user?.preferences || {
          budgetMin: 4000,
          budgetMax: 12000,
          preferredAreas: [],
          propertyType: 'Any',
          furnishing: 'Any',
          gender: 'Any',
          amenities: ['WiFi'],
          workplace: DEFAULT_WORKPLACE,
        };

    const listings = await Listing.find({})
      .populate('owner', 'name phone email')
      .lean();

    const ranked = rankListings(listings, preferences);

    res.json({
      success: true,
      preferences,
      total: ranked.length,
      listings: ranked,
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/match - Compute ranked matches for submitted preferences (and save if logged in)
router.post('/', optionalAuth, async (req, res, next) => {
  try {
    const preferences = {
      budgetMin: Number(req.body.budgetMin ?? 4000),
      budgetMax: Number(req.body.budgetMax ?? 15000),
      preferredAreas: Array.isArray(req.body.preferredAreas) ? req.body.preferredAreas : [],
      propertyType: req.body.propertyType || 'Any',
      furnishing: req.body.furnishing || 'Any',
      gender: req.body.gender || 'Any',
      amenities: Array.isArray(req.body.amenities) ? req.body.amenities : [],
      workplace:
        req.body.workplace &&
        typeof req.body.workplace.lat === 'number' &&
        typeof req.body.workplace.lng === 'number'
          ? req.body.workplace
          : DEFAULT_WORKPLACE,
    };

    // Persist preferences if user is authenticated
    if (req.user) {
      await User.findByIdAndUpdate(req.user._id, {
        $set: { preferences },
      });
    }

    const listings = await Listing.find({})
      .populate('owner', 'name phone email')
      .lean();

    const ranked = rankListings(listings, preferences);

    res.json({
      success: true,
      saved: Boolean(req.user),
      preferences,
      total: ranked.length,
      listings: ranked,
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/match/:listingId - Match score & breakdown for one listing
router.get('/:listingId', protect, async (req, res, next) => {
  try {
    const listing = await Listing.findById(req.params.listingId).lean();
    if (!listing) {
      return res.status(404).json({ success: false, message: 'Listing not found' });
    }

    const preferences = req.user.preferences?.toObject
      ? req.user.preferences.toObject()
      : req.user.preferences || {};

    const match = calculateMatchForListing(listing, preferences);
    res.json({
      success: true,
      match,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
