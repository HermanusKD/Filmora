const express = require('express');
const Genre = require('../models/Genre');
const { protect } = require('../middleware/authMiddleware');
const { adminOnly } = require('../middleware/adminMiddleware');

const router = express.Router();

// Create genre (for testing purposes)
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const { name, description } = req.body;
    
    if (typeof name !== 'string' || !name.trim() || name.length > 80 ||
        (description !== undefined && (typeof description !== 'string' || description.length > 500))) {
      return res.status(400).json({ message: 'Genre name is required' });
    }

    const genre = await Genre.create({
      name,
      description
    });

    res.status(201).json({
      message: 'Genre created successfully',
      genre
    });
  } catch (error) {
    console.error('Create genre error:', error.name);
    res.status(500).json({ message: 'Failed to create genre' });
  }
});

module.exports = router;
