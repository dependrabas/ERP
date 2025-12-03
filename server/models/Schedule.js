const { DataTypes } = require('sequelize');
const sequelize = require('../database');

const Schedule = sequelize.define('Schedule', {
    date: {
        type: DataTypes.DATEONLY,
        allowNull: false
    },
    employeeId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'Employees',
            key: 'id'
        }
    },
    shiftId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'Shifts',
            key: 'id'
        }
    }
});

module.exports = Schedule;
