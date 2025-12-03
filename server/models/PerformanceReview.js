const { DataTypes } = require('sequelize');
const sequelize = require('../database');

const PerformanceReview = sequelize.define('PerformanceReview', {
    reviewDate: {
        type: DataTypes.DATEONLY,
        allowNull: false
    },
    rating: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
            min: 1,
            max: 5
        }
    },
    comments: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    employeeId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'Employees',
            key: 'id'
        }
    }
});

module.exports = PerformanceReview;
