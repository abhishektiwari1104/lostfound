const express = require('express');
const Item = require('../models/Item');
const { auth } = require('../middleware/auth');
const router = express.Router();

// POST /api/claims/items/:id/claims
router.post('/items/:id/claims', auth, async (req, res) => {
  try {
    const { message } = req.body;
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item not found' });
    if (item.type !== 'found') return res.status(400).json({ message: 'Can only claim found items' });
    if (item.userId.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'Cannot claim your own item' });
    }
    if (item.claims.some(c => c.userId.toString() === req.user._id.toString())) {
      return res.status(400).json({ message: 'You already submitted a claim' });
    }

    item.claims.push({ userId: req.user._id, message });
    await item.save();
    await item.populate('claims.userId', 'name email avatar');
    res.status(201).json(item);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// PUT /api/claims/items/:id/claims/:claimUserId
router.put('/items/:id/claims/:claimUserId', auth, async (req, res) => {
  try {
    const { status } = req.body;
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item not found' });
    if (item.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    const claim = item.claims.find(c => c.userId.toString() === req.params.claimUserId);
    if (!claim) return res.status(404).json({ message: 'Claim not found' });

    claim.status = status;
    if (status === 'approved') item.status = 'resolved';
    await item.save();
    await item.populate('claims.userId', 'name email avatar');
    res.json(item);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// GET /api/claims/my
router.get('/my', auth, async (req, res) => {
  try {
    const items = await Item.find({ 'claims.userId': req.user._id })
      .populate('userId', 'name email avatar phone')
      .populate('claims.userId', 'name email avatar');
    const myClaims = [];
    items.forEach(item => {
      item.claims.filter(c => c.userId._id.toString() === req.user._id.toString())
        .forEach(claim => myClaims.push({ ...claim.toObject(), item }));
    });
    res.json(myClaims);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// GET /api/claims/incoming
router.get('/incoming', auth, async (req, res) => {
  try {
    const items = await Item.find({ userId: req.user._id, 'claims.status': 'pending' })
      .populate('userId', 'name email avatar phone')
      .populate('claims.userId', 'name email avatar');
    const incoming = [];
    items.forEach(item => {
      item.claims.filter(c => c.status === 'pending')
        .forEach(claim => incoming.push({ ...claim.toObject(), item }));
    });
    res.json(incoming);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
