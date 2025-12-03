const { DataTypes } = require('sequelize');
const sequelize = require('../database');

const Kpi = sequelize.define('Kpi', {
    title: {
        type: DataTypes.STRING,
        allowNull: false
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: true
    }
});

module.exports = Kpi;
