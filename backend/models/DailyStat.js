const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const DailyStat = sequelize.define('DailyStat', {
  date: {
    type: DataTypes.DATEONLY,
    primaryKey: true,
  },
  visitors: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  pageViews: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  }
});

module.exports = DailyStat;
