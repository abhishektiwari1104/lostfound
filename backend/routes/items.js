const express = require('express');
const { body } = require('express-validator');
const Item = require('../models/Item');
const { auth } = require('../middleware/auth');
const router = express.Router();
const multer = require("multer");
const path = require("path");

// GET /api/items
router.get('/', async (req, res) => {
  try {
    const { type, status, category, search, userId } = req.query;
    let query = {};

    if (type) query.type = type;
    if (status) query.status = status;
    if (category) query.category = category;
    if (userId) query.userId = userId;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { location: { $regex: search, $options: 'i' } },
        { category: { $regex: search, $options: 'i' } }
      ];
    }

    const items = await Item.find(query)
      .populate('userId', 'name email avatar phone')
      .populate('claims.userId', 'name email avatar')
      .sort({ createdAt: -1 });

    res.json(items);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// GET /api/items/:id
router.get('/:id', async (req, res) => {
  try {
    const item = await Item.findById(req.params.id)
      .populate('userId', 'name email avatar phone')
      .populate('claims.userId', 'name email avatar');
    if (!item) return res.status(404).json({ message: 'Item not found' });
    res.json(item);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, "../uploads"));
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});

const upload = multer({ storage });

// POST /api/items
router.post('/', auth,upload.single("image"), [
  body('title').trim().notEmpty(),
  body('category').trim().notEmpty(),
  body('location').trim().notEmpty(),
  body('date').notEmpty(),
  body('description').trim().notEmpty(),
  body('type').isIn(['lost', 'found'])
], async (req, res) => {
  try {
  const { type, title, category, location, date, description } = req.body;

  const image = req.file ? req.file.filename : "";

  const item = new Item({
    type,
    title,
    category,
    location,
    date,
    description,
    image,
    userId: req.user._id
  });

  await item.save();
  await item.populate('userId', 'name email avatar phone');
  res.status(201).json(item);
} catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// PUT /api/items/:id
router.put('/:id', auth, async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item not found' });
    if (item.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }
    const updated = await Item.findByIdAndUpdate(req.params.id, { $set: req.body }, { new: true })
      .populate('userId', 'name email avatar phone');
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// DELETE /api/items/:id
router.delete('/:id', auth, async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item not found' });
    if (item.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }
    await Item.findByIdAndDelete(req.params.id);
    res.json({ message: 'Item deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
