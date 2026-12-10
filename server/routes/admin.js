const express = require('express');
const User = require('../models/User');
const Listing = require('../models/Listing');
const VisitRequest = require('../models/VisitRequest');
const Review = require('../models/Review');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// All admin routes require admin role
router.use(protect, authorize('admin'));

// GET /api/admin/stats - Platform stats and chart breakdowns
router.get('/stats', async (req, res, next) => {
  try {
    const [
      totalUsers,
      totalSeekers,
      totalOwners,
      totalListings,
      verifiedListings,
      totalVisits,
      totalReviews,
      areaStats,
      typeStats,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'seeker' }),
      User.countDocuments({ role: 'owner' }),
      Listing.countDocuments(),
      Listing.countDocuments({ verified: true }),
      VisitRequest.countDocuments(),
      Review.countDocuments(),
      Listing.aggregate([
        { $group: { _id: '$area', count: { $sum: 1 }, avgRent: { $avg: '$rent' } } },
        { $sort: { count: -1 } },
        { $limit: 10 },
      ]),
      Listing.aggregate([
        { $group: { _id: '$propertyType', count: { $sum: 1 }, avgRent: { $avg: '$rent' } } },
        { $sort: { count: -1 } },
      ]),
    ]);

    res.json({
      success: true,
      stats: {
        totalUsers,
        totalSeekers,
        totalOwners,
        totalListings,
        verifiedListings,
        unverifiedListings: totalListings - verifiedListings,
        totalVisits,
        totalReviews,
      },
      areaStats: areaStats.map((a) => ({
        area: a._id,
        count: a.count,
        avgRent: Math.round(a.avgRent),
      })),
      typeStats: typeStats.map((t) => ({
        type: t._id,
        count: t.count,
        avgRent: Math.round(t.avgRent),
      })),
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/admin/users
router.get('/users', async (req, res, next) => {
  try {
    const users = await User.find({})
      .select('-password')
      .sort({ createdAt: -1 })
      .lean();
    res.json({ success: true, users });
  } catch (err) {
    next(err);
  }
});

// GET /api/admin/listings
router.get('/listings', async (req, res, next) => {
  try {
    const listings = await Listing.find({})
      .populate('owner', 'name email phone')
      .sort({ createdAt: -1 })
      .lean();
    res.json({ success: true, listings });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/admin/listings/:id/verify - Toggle or set verified status
router.patch('/listings/:id/verify', async (req, res, next) => {
  try {
    const listing = await Listing.findById(req.params.id);
    if (!listing) {
      return res.status(404).json({ success: false, message: 'Listing not found' });
    }

    listing.verified =
      typeof req.body.verified === 'boolean' ? req.body.verified : !listing.verified;
    await listing.save();

    res.json({
      success: true,
      message: listing.verified ? 'Listing verified!' : 'Listing marked unverified.',
      listing,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
