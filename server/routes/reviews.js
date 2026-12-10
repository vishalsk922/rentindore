const express = require('express');
const { body } = require('express-validator');
const Review = require('../models/Review');
const Listing = require('../models/Listing');
const { protect } = require('../middleware/auth');
const { handleValidation } = require('../middleware/validate');

const router = express.Router();

async function recomputeListingRating(listingId) {
  const reviews = await Review.find({ listing: listingId });
  if (reviews.length === 0) {
    await Listing.findByIdAndUpdate(listingId, { rating: 0, reviewCount: 0 });
    return { rating: 0, reviewCount: 0 };
  }
  const avg = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
  const rounded = Number(avg.toFixed(1));
  await Listing.findByIdAndUpdate(listingId, {
    rating: rounded,
    reviewCount: reviews.length,
  });
  return { rating: rounded, reviewCount: reviews.length };
}

// GET /api/reviews/:listingId
router.get('/:listingId', async (req, res, next) => {
  try {
    const reviews = await Review.find({ listing: req.params.listingId })
      .populate('user', 'name role')
      .sort({ createdAt: -1 })
      .lean();

    res.json({ success: true, reviews });
  } catch (err) {
    next(err);
  }
});

// POST /api/reviews
router.post(
  '/',
  protect,
  [
    body('listingId').notEmpty().withMessage('Listing ID is required'),
    body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
    body('comment').trim().isLength({ min: 3, max: 1000 }).withMessage('Comment must be 3-1000 characters'),
  ],
  handleValidation,
  async (req, res, next) => {
    try {
      const { listingId, rating, comment } = req.body;
      const listing = await Listing.findById(listingId);
      if (!listing) {
        return res.status(404).json({ success: false, message: 'Listing not found' });
      }

      const existing = await Review.findOne({ listing: listingId, user: req.user._id });
      let review;
      if (existing) {
        existing.rating = Number(rating);
        existing.comment = comment;
        review = await existing.save();
      } else {
        review = await Review.create({
          listing: listingId,
          user: req.user._id,
          rating: Number(rating),
          comment,
        });
      }

      const stats = await recomputeListingRating(listingId);
      const populated = await Review.findById(review._id).populate('user', 'name role');

      res.status(existing ? 200 : 201).json({
        success: true,
        message: existing ? 'Review updated!' : 'Review submitted!',
        review: populated,
        ...stats,
      });
    } catch (err) {
      next(err);
    }
  }
);

module.exports = router;
