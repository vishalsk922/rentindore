const express = require('express');
const { body } = require('express-validator');
const VisitRequest = require('../models/VisitRequest');
const Listing = require('../models/Listing');
const { protect, authorize } = require('../middleware/auth');
const { handleValidation } = require('../middleware/validate');

const router = express.Router();

// POST /api/visits - Create a visit request (any authenticated seeker/user)
router.post(
  '/',
  protect,
  [
    body('listingId').notEmpty().withMessage('Listing ID is required'),
    body('preferredDate').isISO8601().withMessage('Please select a valid visit date'),
    body('message').optional().trim().isLength({ max: 500 }),
  ],
  handleValidation,
  async (req, res, next) => {
    try {
      const { listingId, preferredDate, message } = req.body;
      const listing = await Listing.findById(listingId);
      if (!listing) {
        return res.status(404).json({ success: false, message: 'Listing not found' });
      }

      if (listing.owner.toString() === req.user._id.toString()) {
        return res.status(400).json({
          success: false,
          message: 'You cannot request a visit to your own listing.',
        });
      }

      const visit = await VisitRequest.create({
        listing: listing._id,
        seeker: req.user._id,
        owner: listing.owner,
        preferredDate: new Date(preferredDate),
        message: message || '',
        status: 'pending',
      });

      const populated = await VisitRequest.findById(visit._id)
        .populate('listing', 'title area rent propertyType images')
        .populate('owner', 'name phone email')
        .populate('seeker', 'name phone email');

      res.status(201).json({
        success: true,
        message: 'Visit request sent to owner!',
        visit: populated,
      });
    } catch (err) {
      next(err);
    }
  }
);

// GET /api/visits/mine - Seeker's own visit requests
router.get('/mine', protect, async (req, res, next) => {
  try {
    const visits = await VisitRequest.find({ seeker: req.user._id })
      .populate('listing', 'title area rent propertyType images address')
      .populate('owner', 'name phone email')
      .sort({ createdAt: -1 })
      .lean();

    res.json({ success: true, visits });
  } catch (err) {
    next(err);
  }
});

// GET /api/visits/owner - Visit requests received by owner
router.get('/owner', protect, authorize('owner', 'admin'), async (req, res, next) => {
  try {
    const query = req.user.role === 'admin' ? {} : { owner: req.user._id };
    const visits = await VisitRequest.find(query)
      .populate('listing', 'title area rent propertyType images')
      .populate('seeker', 'name phone email')
      .sort({ createdAt: -1 })
      .lean();

    res.json({ success: true, visits });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/visits/:id - Owner/Admin updates status (accepted/rejected)
router.patch(
  '/:id',
  protect,
  authorize('owner', 'admin'),
  [
    body('status')
      .isIn(['pending', 'accepted', 'rejected'])
      .withMessage('Status must be pending, accepted, or rejected'),
  ],
  handleValidation,
  async (req, res, next) => {
    try {
      const visit = await VisitRequest.findById(req.params.id);
      if (!visit) {
        return res.status(404).json({ success: false, message: 'Visit request not found' });
      }

      if (
        visit.owner.toString() !== req.user._id.toString() &&
        req.user.role !== 'admin'
      ) {
        return res.status(403).json({
          success: false,
          message: 'Not authorized to update this visit request.',
        });
      }

      visit.status = req.body.status;
      await visit.save();

      const populated = await VisitRequest.findById(visit._id)
        .populate('listing', 'title area rent propertyType images')
        .populate('seeker', 'name phone email');

      res.json({
        success: true,
        message: `Visit request ${visit.status}.`,
        visit: populated,
      });
    } catch (err) {
      next(err);
    }
  }
);

module.exports = router;
