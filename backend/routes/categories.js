const express = require('express');
const router = express.Router();
const Category = require('../models/Category');
const translate = require('google-translate-api-x');
const authMiddleware = require('../middleware/auth');

// Get all categories
router.get('/', async (req, res) => {
  try {
    const categories = await Category.findAll();
    res.json(categories);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create a category
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { name_en, slug } = req.body;
    let name_hi = req.body.name_hi;

    if (!name_hi || name_hi === name_en) {
      try {
        const tr = await translate(name_en, { to: 'hi' });
        name_hi = tr.text;
      } catch (err) {
        name_hi = name_en;
      }
    }

    const category = await Category.create({ name_en, name_hi, slug });
    res.status(201).json(category);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Delete a category
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const category = await Category.findByPk(req.params.id);
    if (!category) return res.status(404).json({ message: 'Category not found' });
    
    await category.destroy();
    res.json({ message: 'Category deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
