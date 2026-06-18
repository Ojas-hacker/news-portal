const express = require('express');
const router = express.Router();
const Setting = require('../models/Setting');
const authMiddleware = require('../middleware/auth');

// GET /api/settings - Public
router.get('/', async (req, res) => {
  try {
    const settingsList = await Setting.findAll();
    // Convert array of {key, value} into an object { [key]: value }
    const settings = {};
    settingsList.forEach(s => {
      settings[s.key] = s.value;
    });
    res.json(settings);
  } catch (error) {
    console.error('Fetch Settings Error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// PUT /api/settings - Admin Only
router.put('/', authMiddleware, async (req, res) => {
  try {
    const updates = req.body;
    const keys = Object.keys(updates);
    
    for (const key of keys) {
      await Setting.upsert({
        key: key,
        value: updates[key]
      });
    }
    
    res.json({ success: true, message: 'Settings updated' });
  } catch (error) {
    console.error('Update Settings Error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
