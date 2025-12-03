const { DataTypes } = require('sequelize');
const sequelize = require('../database');

const EmployeeCourse = sequelize.define('EmployeeCourse', {
    enrollmentDate: {
        type: DataTypes.DATEONLY,
        allowNull: false
    },
    completionDate: {
        type: DataTypes.DATEONLY,
        allowNull: true
    },
    status: {
        type: DataTypes.ENUM('Enrolled', 'In Progress', 'Completed', 'Dropped'),
        defaultValue: 'Enrolled'
    },
    employeeId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'Employees',
            key: 'id'
        }
    },
    trainingCourseId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'TrainingCourses',
            key: 'id'
        }
    }
});

module.exports = EmployeeCourse;
