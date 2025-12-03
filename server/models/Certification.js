const { DataTypes } = require('sequelize');
const sequelize = require('../database');

const Certification = sequelize.define('Certification', {
    name: {
        type: DataTypes.STRING,
        allowNull: false
    },
    issuingOrganization: {
        type: DataTypes.STRING,
        allowNull: false
    },
    issueDate: {
        type: DataTypes.DATEONLY,
        allowNull: false
    },
    expirationDate: {
        type: DataTypes.DATEONLY,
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

module.exports = Certification;
