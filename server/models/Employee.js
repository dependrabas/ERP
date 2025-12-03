const { DataTypes } = require('sequelize');
const sequelize = require('../database');

const Employee = sequelize.define('Employee', {
    firstName: {
        type: DataTypes.STRING,
        allowNull: false
    },
    lastName: {
        type: DataTypes.STRING,
        allowNull: false
    },
    email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        validate: {
            isEmail: true
        }
    },
    position: {
        type: DataTypes.STRING,
        allowNull: false
    },
    // Legacy department name kept for compatibility with existing UI/data
    department: {
        type: DataTypes.STRING,
        allowNull: false
    },
    // New normalized department reference
    departmentId: {
        type: DataTypes.INTEGER,
        allowNull: true
    },
    salary: {
        type: DataTypes.FLOAT,
        allowNull: false
    },
    dateOfJoining: {
        type: DataTypes.DATEONLY,
        allowNull: false
    },
    userId: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
            model: 'Users',
            key: 'id'
        }
    },
    status: {
        type: DataTypes.STRING,
        allowNull: true,
        defaultValue: 'Active'
    }
});

module.exports = Employee;
