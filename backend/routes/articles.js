const express = require('express');
const router = express.Router();
const Article = require('../models/Article');
const translate = require('google-translate-api-x');
const authMiddleware = require('../middleware/auth');


// Helper to translate fields
async function autoTranslateToHindi(data) {
  const translated = { ...data };
  try {
    if (data.title_en && (!data.title_hi || data.title_hi === data.title_en)) {
      const res = await translate(data.title_en, { to: 'hi' });
      translated.title_hi = res.text;
    }
    if (data.excerpt_en && (!data.excerpt_hi || data.excerpt_hi === data.excerpt_en)) {
      const res = await translate(data.excerpt_en, { to: 'hi' });
      translated.excerpt_hi = res.text;
    }
    if (data.content_en && (!data.content_hi || data.content_hi === data.content_en)) {
      const res = await translate(data.content_en, { to: 'hi' });
      translated.content_hi = res.text;
    }
  } catch (err) {
    console.error('Translation error:', err);
    // On error, we just keep the English text or whatever was passed
  }
  return translated;
}

// Get all articles
router.get('/', async (req, res) => {
  try {
    const { category, limit, isTrending, isBreaking } = req.query;
    
    let whereClause = {};
    if (category && category !== 'all') whereClause.category = category;
    if (isTrending === 'true') whereClause.isTrending = true;
    if (isBreaking === 'true') whereClause.isBreaking = true;
    
    const options = {
      where: whereClause,
      order: [['publishedAt', 'DESC']]
    };
    
    if (limit) options.limit = parseInt(limit, 10);
    
    const articles = await Article.findAll(options);
    res.json(articles);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get a single article
router.get('/:id', async (req, res) => {
  try {
    const article = await Article.findByPk(req.params.id);
    if (!article) return res.status(404).json({ message: 'Article not found' });
    res.json(article);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create an article
router.post('/', authMiddleware, async (req, res) => {
  try {
    const translatedBody = await autoTranslateToHindi(req.body);
    const article = await Article.create(translatedBody);
    res.status(201).json(article);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Update an article
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const article = await Article.findByPk(req.params.id);
    if (!article) return res.status(404).json({ message: 'Article not found' });
    
    const translatedBody = await autoTranslateToHindi(req.body);
    await article.update(translatedBody);
    res.json(article);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Delete an article
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const article = await Article.findByPk(req.params.id);
    if (!article) return res.status(404).json({ message: 'Article not found' });
    
    await article.destroy();
    res.json({ message: 'Article deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
