const { DataTypes } = require('sequelize');
const sequelize = require('../database');

const Payroll = sequelize.define('Payroll', {
    payPeriodStart: {
        type: DataTypes.DATEONLY,
        allowNull: false
    },
    payPeriodEnd: {
        type: DataTypes.DATEONLY,
        allowNull: false
    },
    grossSalary: {
        type: DataTypes.FLOAT,
        allowNull: false
    },
    deductions: {
        type: DataTypes.FLOAT,
        allowNull: false,
        defaultValue: 0
    },
    netSalary: {
        type: DataTypes.FLOAT,
        allowNull: false
    },
    status: {
        type: DataTypes.ENUM('Pending', 'Paid', 'Cancelled'),
        defaultValue: 'Pending'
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

module.exports = Payroll;
