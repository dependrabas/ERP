const { DataTypes } = require('sequelize');
const sequelize = require('../database');

const User = sequelize.define('User', {
    username: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
    },
    password: {
        type: DataTypes.STRING,
        allowNull: false
    },
    role: {
        // Expanded roles for RBAC foundation
        type: DataTypes.ENUM('admin', 'hr', 'manager', 'employee', 'client'),
        defaultValue: 'client'
    }
});

module.exports = User;
