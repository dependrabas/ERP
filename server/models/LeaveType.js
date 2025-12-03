const { DataTypes } = require('sequelize');
const sequelize = require('../database');

const LeaveType = sequelize.define('LeaveType', {
    name: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
    },
    daysAllowed: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0
    }
});

module.exports = LeaveType;
