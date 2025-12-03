const { DataTypes } = require('sequelize');
const sequelize = require('../database');

const LeaveRequest = sequelize.define('LeaveRequest', {
    startDate: {
        type: DataTypes.DATEONLY,
        allowNull: false
    },
    endDate: {
        type: DataTypes.DATEONLY,
        allowNull: false
    },
    status: {
        type: DataTypes.ENUM('Pending', 'Approved', 'Rejected'),
        defaultValue: 'Pending'
    },
    reason: {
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
    },
    leaveTypeId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'LeaveTypes',
            key: 'id'
        }
    }
});

module.exports = LeaveRequest;
