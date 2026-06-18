const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const Article = require('../models/Article');
const Category = require('../models/Category');
const Visitor = require('../models/Visitor');
const DailyStat = require('../models/DailyStat');
const { Op } = require('sequelize');

router.get('/stats', authMiddleware, async (req, res) => {
  try {
    const totalArticles = await Article.count();
    const totalCategories = await Category.count();
    
    // Real tracking queries
    const totalVisitors = await Visitor.count();
    
    // Active Sessions (Active within the last 5 minutes)
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
    const activeSessions = await Visitor.count({
      where: {
        lastActiveAt: { [Op.gte]: fiveMinutesAgo }
      }
    });

    // Fetch DailyStats for the last 7 days
    const today = new Date();
    const visitorHistory = [];
    
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const dayStr = d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
      const isoDateStr = d.toISOString().split('T')[0];

      // Find stat for this date in DB
      const stat = await DailyStat.findOne({ where: { date: isoDateStr } });
      
      visitorHistory.push({
        date: dayStr,
        visitors: stat ? stat.visitors : 0,
        pageViews: stat ? stat.pageViews : 0
      });
    }

    res.json({
      totalArticles,
      totalCategories,
      totalVisitors,
      activeSessions,
      visitorHistory
    });
  } catch (error) {
    console.error('Dashboard Stats Error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
