const { DataTypes } = require('sequelize');
const sequelize = require('../database');

const TrainingCourse = sequelize.define('TrainingCourse', {
    title: {
        type: DataTypes.STRING,
        allowNull: false
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    provider: {
        type: DataTypes.STRING,
        allowNull: true
    },
    duration: {
        type: DataTypes.INTEGER, // in hours
        allowNull: true
    }
});

module.exports = TrainingCourse;
