const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Article = sequelize.define('Article', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  title_en: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  title_hi: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  excerpt_en: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  excerpt_hi: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  content_en: {
    type: DataTypes.TEXT('long'),
    allowNull: true,
  },
  content_hi: {
    type: DataTypes.TEXT('long'),
    allowNull: true,
  },
  category: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  image: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  publishedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
  author_en: {
    type: DataTypes.STRING,
    defaultValue: 'GlobalNews',
  },
  author_hi: {
    type: DataTypes.STRING,
    defaultValue: 'ग्लोबल न्यूज़',
  },
  isTrending: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
  isBreaking: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  }
}, {
  tableName: 'articles',
  timestamps: true, // adds createdAt and updatedAt
});

module.exports = Article;
