const { DataTypes } = require('sequelize');
const sequelize = require('../database');

const Attendance = sequelize.define('Attendance', {
    date: {
        type: DataTypes.DATEONLY,
        allowNull: false,
    },
    checkIn: {
        type: DataTypes.DATE,
        allowNull: true,
    },
    checkOut: {
        type: DataTypes.DATE,
        allowNull: true,
    },
    status: {
        type: DataTypes.ENUM('Present', 'Late', 'Half-day', 'Absent'),
        defaultValue: 'Absent',
    },
    notes: {
        type: DataTypes.TEXT,
        allowNull: true,
    },
    employeeId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'Employees', // table name
            key: 'id',
        }
    }
});

module.exports = Attendance;
