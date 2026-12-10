const express = require('express');
const User = require('../models/User');
const Listing = require('../models/Listing');
const { protect } = require('../middleware/auth');

const router = express.Router();

// GET /api/favorites - Get logged-in user's favorite listings
router.get('/', protect, async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id)
      .populate({
        path: 'favorites',
        populate: { path: 'owner', select: 'name phone email' },
      })
      .lean();

    res.json({
      success: true,
      favorites: (user?.favorites || []).filter(Boolean),
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/favorites/:listingId - Toggle favorite status
router.post('/:listingId', protect, async (req, res, next) => {
  try {
    const { listingId } = req.params;
    const listing = await Listing.findById(listingId);
    if (!listing) {
      return res.status(404).json({ success: false, message: 'Listing not found' });
    }

    const user = await User.findById(req.user._id);
    const existsIndex = user.favorites.findIndex((id) => id.toString() === listingId);

    let isFavorite = false;
    if (existsIndex > -1) {
      user.favorites.splice(existsIndex, 1);
      isFavorite = false;
    } else {
      user.favorites.push(listing._id);
      isFavorite = true;
    }

    await user.save();

    res.json({
      success: true,
      isFavorite,
      favorites: user.favorites,
      message: isFavorite ? 'Saved to wishlist' : 'Removed from wishlist',
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
