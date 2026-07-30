const express = require('express');
const User = require('../models/User');
const Item = require('../models/Item');
const { auth, adminOnly } = require('../middleware/auth');
const router = express.Router();

// GET /api/admin/stats
router.get('/stats', auth, adminOnly, async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalItems = await Item.countDocuments();
    const resolved = await Item.countDocuments({ status: 'resolved' });
    const activeLost = await Item.countDocuments({ type: 'lost', status: 'active' });
    const activeFound = await Item.countDocuments({ type: 'found', status: 'active' });

    const categoryStats = await Item.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    const recentActivity = await Item.find()
      .populate('userId', 'name')
      .sort({ createdAt: -1 })
      .limit(10);

    res.json({
      totalUsers, totalItems, resolved, activeLost, activeFound,
      successRate: totalItems > 0 ? Math.round((resolved / totalItems) * 100) : 0,
      categoryStats,
      recentActivity
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// GET /api/admin/users
router.get('/users', auth, adminOnly, async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// DELETE /api/admin/users/:id
router.delete('/users/:id', auth, adminOnly, async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    await Item.deleteMany({ userId: req.params.id });
    res.json({ message: 'User deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
