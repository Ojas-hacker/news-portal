const express = require('express');
const router = express.Router();
const Visitor = require('../models/Visitor');
const DailyStat = require('../models/DailyStat');

router.post('/', async (req, res) => {
  try {
    const { visitorId } = req.body;
    if (!visitorId) {
      return res.status(400).json({ error: 'visitorId is required' });
    }

    const todayStr = new Date().toISOString().split('T')[0];

    // Find or create today's stat record
    const [dailyStat, created] = await DailyStat.findOrCreate({
      where: { date: todayStr },
      defaults: { visitors: 0, pageViews: 0 }
    });

    const visitor = await Visitor.findByPk(visitorId);

    if (!visitor) {
      // New visitor
      await Visitor.create({ id: visitorId });
      // Increment unique visitors for today
      dailyStat.visitors += 1;
    } else {
      // Existing visitor, update last active
      visitor.lastActiveAt = new Date();
      await visitor.save();
    }

    // Every track hit counts as a page view
    dailyStat.pageViews += 1;
    await dailyStat.save();

    res.json({ success: true });
  } catch (err) {
    console.error('Tracking Error:', err);
    res.status(500).json({ error: 'Failed to track' });
  }
});

router.get('/count', async (req, res) => {
  try {
    const totalVisitors = await Visitor.count();
    res.json({ totalVisitors });
  } catch (err) {
    console.error('Failed to get visitor count:', err);
    res.status(500).json({ error: 'Failed to get visitor count' });
  }
});

module.exports = router;
