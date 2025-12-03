const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const sequelize = require('./database');
const Employee = require('./models/Employee');
const User = require('./models/User');
const Department = require('./models/Department');
const Attendance = require('./models/Attendance');
const LeaveType = require('./models/LeaveType');
const LeaveRequest = require('./models/LeaveRequest');
const Payroll = require('./models/Payroll');
const Kpi = require('./models/Kpi');
const Goal = require('./models/Goal');
const PerformanceReview = require('./models/PerformanceReview');
const Shift = require('./models/Shift');
const Schedule = require('./models/Schedule');
const Project = require('./models/Project');
const Task = require('./models/Task');
const TrainingCourse = require('./models/TrainingCourse');
const EmployeeCourse = require('./models/EmployeeCourse');
const Certification = require('./models/Certification');

const app = express();
const PORT = process.env.PORT || 5001;
const SECRET_KEY = 'your_secret_key_here'; // In prod, use env var

app.use(cors());
app.use(bodyParser.json());

// Associations
Department.hasMany(Employee, { foreignKey: 'departmentId' });
Employee.belongsTo(Department, { foreignKey: 'departmentId' });
Employee.hasMany(Attendance, { foreignKey: 'employeeId' });
Attendance.belongsTo(Employee, { foreignKey: 'employeeId' });

LeaveType.hasMany(LeaveRequest, { foreignKey: 'leaveTypeId' });
LeaveRequest.belongsTo(LeaveType, { foreignKey: 'leaveTypeId' });

Employee.hasMany(LeaveRequest, { foreignKey: 'employeeId' });
LeaveRequest.belongsTo(Employee, { foreignKey: 'employeeId' });

Employee.hasMany(Payroll, { foreignKey: 'employeeId' });
Payroll.belongsTo(Employee, { foreignKey: 'employeeId' });

Employee.hasMany(Goal, { foreignKey: 'employeeId' });
Goal.belongsTo(Employee, { foreignKey: 'employeeId' });

Employee.hasMany(PerformanceReview, { foreignKey: 'employeeId' });
PerformanceReview.belongsTo(Employee, { foreignKey: 'employeeId' });

Shift.hasMany(Schedule, { foreignKey: 'shiftId' });
Schedule.belongsTo(Shift, { foreignKey: 'shiftId' });

Employee.hasMany(Schedule, { foreignKey: 'employeeId' });
Schedule.belongsTo(Employee, { foreignKey: 'employeeId' });

Project.hasMany(Task, { foreignKey: 'projectId' });
Task.belongsTo(Project, { foreignKey: 'projectId' });

Employee.hasMany(Task, { foreignKey: 'employeeId' });
Task.belongsTo(Employee, { foreignKey: 'employeeId' });

Employee.hasMany(EmployeeCourse, { foreignKey: 'employeeId' });
EmployeeCourse.belongsTo(Employee, { foreignKey: 'employeeId' });

TrainingCourse.hasMany(EmployeeCourse, { foreignKey: 'trainingCourseId' });
EmployeeCourse.belongsTo(TrainingCourse, { foreignKey: 'trainingCourseId' });

Employee.hasMany(Certification, { foreignKey: 'employeeId' });
Certification.belongsTo(Employee, { foreignKey: 'employeeId' });

User.hasOne(Employee, { foreignKey: 'userId' });
Employee.belongsTo(User, { foreignKey: 'userId' });

// Sync Database with environment-aware behavior
const isTest = process.env.NODE_ENV === 'test';
const syncDb = async () => {
    try {
        if (process.env.DEV_DB_RESET === 'true') {
            await sequelize.sync({ force: true });
        } else {
            // Use force: false to avoid alter issues with SQLite
            // For schema changes, delete database.sqlite and restart
            await sequelize.sync({ force: false });
        }
        if (!isTest) console.log('Database synced');
    } catch (err) {
        if (!isTest) console.error('Failed to sync database:', err);
        // If sync fails, try force sync as fallback
        if (!isTest) {
            console.log('Attempting force sync...');
            try {
                await sequelize.sync({ force: true });
                console.log('Force sync successful');
            } catch (forceErr) {
                console.error('Force sync also failed:', forceErr.message);
            }
        }
    }
};

syncDb().then(() => {
    if (process.env.NODE_ENV !== 'test') {
        autoSeed();
    }
});

// Middleware to verify token
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) return res.sendStatus(401);

    jwt.verify(token, SECRET_KEY, (err, user) => {
        if (err) return res.sendStatus(403);
        req.user = user;
        next();
    });
};

// Role-based access control middleware
const authorizeRoles = (...roles) => (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
        return res.status(403).json({ error: 'Forbidden' });
    }
    next();
};

// Simple activity log middleware (foundation)
app.use((req, _res, next) => {
    // In production, persist to a table; for now, console log
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
    next();
});

// Seed route to create default users (dev only)
app.post('/api/dev/seed', async (req, res) => {
    try {
        const adminPass = await bcrypt.hash('Admin@123', 10);
        const hrPass = await bcrypt.hash('Hr@123', 10);
        const managerPass = await bcrypt.hash('Manager@123', 10);
        const employeePass = await bcrypt.hash('Employee@123', 10);

        const [adminUser] = await User.findOrCreate({ where: { username: 'admin' }, defaults: { password: adminPass, role: 'admin' } });
        const [hrUser] = await User.findOrCreate({ where: { username: 'hr' }, defaults: { password: hrPass, role: 'hr' } });
        const [managerUser] = await User.findOrCreate({ where: { username: 'manager' }, defaults: { password: managerPass, role: 'manager' } });
        const [employeeUser] = await User.findOrCreate({ where: { username: 'employee' }, defaults: { password: employeePass, role: 'employee' } });

        // Create corresponding Employee records if they don't exist
        const ensureEmployee = async (user, firstName, lastName, position, deptName, salary) => {
            const [dep] = await Department.findOrCreate({ where: { name: deptName } });
            await Employee.findOrCreate({
                where: { userId: user.id },
                defaults: {
                    firstName,
                    lastName,
                    email: `${user.username}@example.com`,
                    position,
                    department: deptName,
                    departmentId: dep.id,
                    salary: salary || 50000,
                    dateOfJoining: new Date(),
                    userId: user.id,
                    status: 'Active'
                }
            });
        };

        await ensureEmployee(adminUser, 'Admin', 'User', 'Administrator', 'Administration', 80000);
        await ensureEmployee(hrUser, 'HR', 'User', 'HR Manager', 'Human Resources', 65000);
        await ensureEmployee(managerUser, 'Manager', 'User', 'Manager', 'Operations', 70000);
        await ensureEmployee(employeeUser, 'John', 'Doe', 'Software Developer', 'Engineering', 55000);

        // Seed leave types
        const leaveTypes = ['Annual Leave', 'Sick Leave', 'Personal Leave', 'Maternity Leave', 'Paternity Leave'];
        for (const name of leaveTypes) {
            await LeaveType.findOrCreate({ where: { name }, defaults: { name, maxDays: name === 'Annual Leave' ? 20 : name === 'Sick Leave' ? 10 : 5 } });
        }

        // Seed some sample KPIs
        const kpis = [
            { name: 'Code Quality', description: 'Quality of code submissions', target: 90, weight: 30 },
            { name: 'Task Completion', description: 'Percentage of tasks completed on time', target: 85, weight: 25 },
            { name: 'Team Collaboration', description: 'Collaboration with team members', target: 80, weight: 20 },
            { name: 'Communication', description: 'Effective communication skills', target: 85, weight: 15 },
            { name: 'Innovation', description: 'New ideas and improvements', target: 70, weight: 10 }
        ];
        for (const kpi of kpis) {
            await Kpi.findOrCreate({ where: { name: kpi.name }, defaults: kpi });
        }

        res.json({ message: 'Seeded users, employees, leave types, and KPIs successfully!' });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// Auto-seed on startup in development
const autoSeed = async () => {
    try {
        const userCount = await User.count();
        if (userCount === 0) {
            console.log('No users found, auto-seeding...');
            const adminPass = await bcrypt.hash('Admin@123', 10);
            const employeePass = await bcrypt.hash('Employee@123', 10);

            const adminUser = await User.create({ username: 'admin', password: adminPass, role: 'admin' });
            const employeeUser = await User.create({ username: 'employee', password: employeePass, role: 'employee' });

            const [adminDep] = await Department.findOrCreate({ where: { name: 'Administration' } });
            const [engDep] = await Department.findOrCreate({ where: { name: 'Engineering' } });

            await Employee.create({
                firstName: 'Admin', lastName: 'User', email: 'admin@example.com',
                position: 'Administrator', department: 'Administration', departmentId: adminDep.id,
                salary: 80000, dateOfJoining: new Date(), userId: adminUser.id, status: 'Active'
            });
            await Employee.create({
                firstName: 'John', lastName: 'Doe', email: 'employee@example.com',
                position: 'Software Developer', department: 'Engineering', departmentId: engDep.id,
                salary: 55000, dateOfJoining: new Date(), userId: employeeUser.id, status: 'Active'
            });

            // Seed leave types
            await LeaveType.findOrCreate({ where: { name: 'Annual Leave' }, defaults: { name: 'Annual Leave', maxDays: 20 } });
            await LeaveType.findOrCreate({ where: { name: 'Sick Leave' }, defaults: { name: 'Sick Leave', maxDays: 10 } });
            await LeaveType.findOrCreate({ where: { name: 'Personal Leave' }, defaults: { name: 'Personal Leave', maxDays: 5 } });

            console.log('Auto-seed complete: admin/Admin@123, employee/Employee@123');
        }
    } catch (e) {
        console.error('Auto-seed error:', e.message);
    }
};

// Auth Routes
app.post('/api/auth/register', async (req, res) => {
    try {
        const { username, password, role } = req.body;
        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await User.create({ username, password: hashedPassword, role });
        res.status(201).json({ message: 'User created successfully' });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

app.post('/api/auth/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        const user = await User.findOne({ where: { username } });
        if (!user) return res.status(400).json({ error: 'User not found' });

        const validPassword = await bcrypt.compare(password, user.password);
        if (!validPassword) return res.status(400).json({ error: 'Invalid password' });

        const token = jwt.sign({ id: user.id, role: user.role }, SECRET_KEY, { expiresIn: '1h' });
        res.json({ token, role: user.role, username: user.username, id: user.id });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Analytics Route
app.get('/api/analytics', authenticateToken, async (req, res) => {
    try {
        const employees = await Employee.findAll();

        // Department Distribution
        const departmentData = {};
        employees.forEach(emp => {
            departmentData[emp.department] = (departmentData[emp.department] || 0) + 1;
        });
        const departmentChart = Object.keys(departmentData).map(dept => ({
            name: dept,
            value: departmentData[dept]
        }));

        // Salary Trends (Simplified: Avg salary per department)
        const salaryData = {};
        const deptCounts = {};
        employees.forEach(emp => {
            salaryData[emp.department] = (salaryData[emp.department] || 0) + emp.salary;
            deptCounts[emp.department] = (deptCounts[emp.department] || 0) + 1;
        });
        const salaryChart = Object.keys(salaryData).map(dept => ({
            name: dept,
            salary: Math.round(salaryData[dept] / deptCounts[dept])
        }));

        res.json({ departmentChart, salaryChart, totalEmployees: employees.length });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Employee Routes (Protected)
app.get('/api/employees', authenticateToken, async (req, res) => {
    try {
        const employees = await Employee.findAll({ include: [{ model: Department }] });
        // Ensure backward compatibility for department name
        const data = employees.map(e => ({
            ...e.toJSON(),
            department: e.department || e.Department?.name || ''
        }));
        res.json(data);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/employees', authenticateToken, authorizeRoles('admin', 'hr'), async (req, res) => {
    try {
        const { departmentId, department, userId, ...rest } = req.body;
        let depId = departmentId;
        // If only department name was provided, find or create Department
        if (!depId && department) {
            const [dep] = await Department.findOrCreate({ where: { name: department } });
            depId = dep.id;
        }
        const employee = await Employee.create({ ...rest, department, departmentId: depId, userId });
        const withDep = await Employee.findByPk(employee.id, { include: [{ model: Department }] });
        res.status(201).json({ ...withDep.toJSON(), department: withDep.department || withDep.Department?.name || '' });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

app.put('/api/employees/:id', authenticateToken, authorizeRoles('admin', 'hr'), async (req, res) => {
    try {
        const { id } = req.params;
        const { departmentId, department, ...rest } = req.body;
        let depId = departmentId;
        if (!depId && department) {
            const [dep] = await Department.findOrCreate({ where: { name: department } });
            depId = dep.id;
        }
        const [updated] = await Employee.update({ ...rest, department, departmentId: depId }, { where: { id } });
        if (updated) {
            const updatedEmployee = await Employee.findByPk(id, { include: [{ model: Department }] });
            res.json({ ...updatedEmployee.toJSON(), department: updatedEmployee.department || updatedEmployee.Department?.name || '' });
        } else {
            res.status(404).json({ error: 'Employee not found' });
        }
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Employee can update their own profile
app.put('/api/employees/my/profile', authenticateToken, async (req, res) => {
    try {
        const employee = await Employee.findOne({ where: { userId: req.user.id } });
        if (!employee) return res.status(404).json({ error: 'Employee profile not found' });

        // Only allow updating certain fields
        const { phone, address, email } = req.body;
        const updateData = {};
        if (phone !== undefined) updateData.phone = phone;
        if (address !== undefined) updateData.address = address;
        if (email !== undefined) updateData.email = email;

        await employee.update(updateData);
        const updatedEmployee = await Employee.findByPk(employee.id, { include: [{ model: Department }] });
        res.json(updatedEmployee);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

app.delete('/api/employees/:id', authenticateToken, authorizeRoles('admin', 'hr'), async (req, res) => {
    try {
        const { id } = req.params;
        const deleted = await Employee.destroy({ where: { id } });
        if (deleted) return res.status(204).send();
        res.status(404).json({ error: 'Employee not found' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Department Routes
app.get('/api/departments', authenticateToken, async (_req, res) => {
    try {
        const deps = await Department.findAll({ order: [['name', 'ASC']] });
        res.json(deps);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

app.post('/api/departments', authenticateToken, authorizeRoles('admin', 'hr'), async (req, res) => {
    try {
        const dep = await Department.create({ name: req.body.name, parentId: req.body.parentId || null });
        res.status(201).json(dep);
    } catch (e) {
        res.status(400).json({ error: e.message });
    }
});

app.put('/api/departments/:id', authenticateToken, authorizeRoles('admin', 'hr'), async (req, res) => {
    try {
        const { id } = req.params;
        const [updated] = await Department.update({ name: req.body.name, parentId: req.body.parentId || null }, { where: { id } });
        if (!updated) return res.status(404).json({ error: 'Department not found' });
        const dep = await Department.findByPk(id);
        res.json(dep);
    } catch (e) {
        res.status(400).json({ error: e.message });
    }
});

app.delete('/api/departments/:id', authenticateToken, authorizeRoles('admin', 'hr'), async (req, res) => {
    try {
        const { id } = req.params;
        const used = await Employee.count({ where: { departmentId: id } });
        if (used > 0) return res.status(400).json({ error: 'Department in use by employees' });
        const deleted = await Department.destroy({ where: { id } });
        if (!deleted) return res.status(404).json({ error: 'Department not found' });
        res.status(204).send();
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// Attendance Routes
app.post('/api/attendance/check-in', authenticateToken, async (req, res) => {
    try {
        const employee = await Employee.findOne({ where: { userId: req.user.id } });
        if (!employee) return res.status(404).json({ error: 'Employee profile not found for this user' });

        const today = new Date().toISOString().slice(0, 10);
        const existing = await Attendance.findOne({ where: { employeeId: employee.id, date: today } });

        if (existing && existing.checkIn) {
            return res.status(400).json({ error: 'Already checked in today' });
        }

        const attendance = await Attendance.create({
            employeeId: employee.id,
            date: today,
            checkIn: new Date(),
            status: 'Present'
        });

        res.status(201).json(attendance);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/attendance/check-out', authenticateToken, async (req, res) => {
    try {
        const employee = await Employee.findOne({ where: { userId: req.user.id } });
        if (!employee) return res.status(404).json({ error: 'Employee profile not found for this user' });

        const today = new Date().toISOString().slice(0, 10);
        const attendance = await Attendance.findOne({ where: { employeeId: employee.id, date: today } });

        if (!attendance || !attendance.checkIn) {
            return res.status(400).json({ error: 'Must check in before checking out' });
        }

        if (attendance.checkOut) {
            return res.status(400).json({ error: 'Already checked out today' });
        }

        attendance.checkOut = new Date();
        await attendance.save();

        res.json(attendance);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/attendance', authenticateToken, authorizeRoles('admin', 'hr'), async (req, res) => {
    try {
        const attendance = await Attendance.findAll({ include: [Employee] });
        res.json(attendance);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/attendance/:employeeId', authenticateToken, async (req, res) => {
    try {
        const { employeeId } = req.params;

        // Find the employee record to check ownership
        const targetEmployee = await Employee.findByPk(employeeId);
        if (!targetEmployee) return res.status(404).json({ error: 'Employee not found' });

        // Ensure the user is an admin/hr or the user linked to this employee
        if (req.user.role !== 'admin' && req.user.role !== 'hr' && req.user.id !== targetEmployee.userId) {
            return res.status(403).json({ error: 'Forbidden' });
        }
        const attendance = await Attendance.findAll({ where: { employeeId } });
        res.json(attendance);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.put('/api/attendance/:id', authenticateToken, authorizeRoles('admin', 'hr'), async (req, res) => {
    try {
        const { id } = req.params;
        const [updated] = await Attendance.update(req.body, { where: { id } });
        if (updated) {
            const updatedRecord = await Attendance.findByPk(id);
            res.json(updatedRecord);
        } else {
            res.status(404).json({ error: 'Attendance record not found' });
        }
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Leave Type Routes
app.get('/api/leave-types', authenticateToken, async (req, res) => {
    try {
        const leaveTypes = await LeaveType.findAll();
        res.json(leaveTypes);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/leave-types', authenticateToken, authorizeRoles('admin', 'hr'), async (req, res) => {
    try {
        const leaveType = await LeaveType.create(req.body);
        res.status(201).json(leaveType);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Leave Request Routes
app.get('/api/leave-requests', authenticateToken, authorizeRoles('admin', 'hr'), async (req, res) => {
    try {
        const leaveRequests = await LeaveRequest.findAll({ include: [Employee, LeaveType] });
        res.json(leaveRequests);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/leave-requests', authenticateToken, async (req, res) => {
    try {
        const { startDate, endDate, reason, leaveTypeId } = req.body;
        const employee = await Employee.findOne({ where: { userId: req.user.id } });
        if (!employee) return res.status(404).json({ error: 'Employee profile not found' });
        const employeeId = employee.id;
        const leaveRequest = await LeaveRequest.create({ startDate, endDate, reason, leaveTypeId, employeeId });
        res.status(201).json(leaveRequest);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

app.put('/api/leave-requests/:id', authenticateToken, authorizeRoles('admin', 'hr'), async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        const [updated] = await LeaveRequest.update({ status }, { where: { id } });
        if (updated) {
            const updatedRequest = await LeaveRequest.findByPk(id);
            res.json(updatedRequest);
        } else {
            res.status(404).json({ error: 'Leave request not found' });
        }
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Payroll Routes
app.get('/api/payroll', authenticateToken, authorizeRoles('admin', 'hr'), async (req, res) => {
    try {
        const payrolls = await Payroll.findAll({ include: [Employee] });
        res.json(payrolls);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/payroll', authenticateToken, authorizeRoles('admin', 'hr'), async (req, res) => {
    try {
        const { employeeId, payPeriodStart, payPeriodEnd, deductions } = req.body;
        const employee = await Employee.findByPk(employeeId);
        if (!employee) {
            return res.status(404).json({ error: 'Employee not found' });
        }

        const grossSalary = employee.salary;
        const netSalary = grossSalary - deductions;

        const payroll = await Payroll.create({
            employeeId,
            payPeriodStart,
            payPeriodEnd,
            grossSalary,
            deductions,
            netSalary
        });

        res.status(201).json(payroll);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

app.put('/api/payroll/:id', authenticateToken, authorizeRoles('admin', 'hr'), async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        const [updated] = await Payroll.update({ status }, { where: { id } });
        if (updated) {
            const updatedPayroll = await Payroll.findByPk(id);
            res.json(updatedPayroll);
        } else {
            res.status(404).json({ error: 'Payroll record not found' });
        }
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Performance Management Routes
// KPIs
app.get('/api/kpis', authenticateToken, authorizeRoles('admin', 'hr'), async (req, res) => {
    try {
        const kpis = await Kpi.findAll();
        res.json(kpis);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/kpis', authenticateToken, authorizeRoles('admin', 'hr'), async (req, res) => {
    try {
        const kpi = await Kpi.create(req.body);
        res.status(201).json(kpi);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Goals
app.get('/api/goals', authenticateToken, authorizeRoles('admin', 'hr'), async (req, res) => {
    try {
        const goals = await Goal.findAll({ include: [Employee] });
        res.json(goals);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/goals', authenticateToken, authorizeRoles('admin', 'hr'), async (req, res) => {
    try {
        const goal = await Goal.create(req.body);
        res.status(201).json(goal);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Performance Reviews
app.get('/api/reviews', authenticateToken, authorizeRoles('admin', 'hr'), async (req, res) => {
    try {
        const reviews = await PerformanceReview.findAll({ include: [Employee] });
        res.json(reviews);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/reviews', authenticateToken, authorizeRoles('admin', 'hr'), async (req, res) => {
    try {
        const review = await PerformanceReview.create(req.body);
        res.status(201).json(review);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Shift & Schedule Management Routes
// Shifts
app.get('/api/shifts', authenticateToken, authorizeRoles('admin', 'hr'), async (req, res) => {
    try {
        const shifts = await Shift.findAll();
        res.json(shifts);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/shifts', authenticateToken, authorizeRoles('admin', 'hr'), async (req, res) => {
    try {
        const shift = await Shift.create(req.body);
        res.status(201).json(shift);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Schedules
app.get('/api/schedules', authenticateToken, authorizeRoles('admin', 'hr'), async (req, res) => {
    try {
        const schedules = await Schedule.findAll({ include: [Employee, Shift] });
        res.json(schedules);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/schedules', authenticateToken, authorizeRoles('admin', 'hr'), async (req, res) => {
    try {
        const schedule = await Schedule.create(req.body);
        res.status(201).json(schedule);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Task & Project Management Routes
// Projects
app.get('/api/projects', authenticateToken, authorizeRoles('admin', 'hr'), async (req, res) => {
    try {
        const projects = await Project.findAll();
        res.json(projects);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/projects', authenticateToken, authorizeRoles('admin', 'hr'), async (req, res) => {
    try {
        const project = await Project.create(req.body);
        res.status(201).json(project);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Tasks
app.get('/api/tasks', authenticateToken, authorizeRoles('admin', 'hr'), async (req, res) => {
    try {
        const tasks = await Task.findAll({ include: [Employee, Project] });
        res.json(tasks);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/tasks', authenticateToken, authorizeRoles('admin', 'hr'), async (req, res) => {
    try {
        const task = await Task.create(req.body);
        res.status(201).json(task);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

app.put('/api/tasks/:id', authenticateToken, authorizeRoles('admin', 'hr'), async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        const [updated] = await Task.update({ status }, { where: { id } });
        if (updated) {
            const updatedTask = await Task.findByPk(id);
            res.json(updatedTask);
        } else {
            res.status(404).json({ error: 'Task not found' });
        }
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Training & Development Routes
// Training Courses
app.get('/api/courses', authenticateToken, authorizeRoles('admin', 'hr'), async (req, res) => {
    try {
        const courses = await TrainingCourse.findAll();
        res.json(courses);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/courses', authenticateToken, authorizeRoles('admin', 'hr'), async (req, res) => {
    try {
        const course = await TrainingCourse.create(req.body);
        res.status(201).json(course);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Employee Courses
app.get('/api/employee-courses', authenticateToken, authorizeRoles('admin', 'hr'), async (req, res) => {
    try {
        const employeeCourses = await EmployeeCourse.findAll({ include: [Employee, TrainingCourse] });
        res.json(employeeCourses);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/employee-courses', authenticateToken, authorizeRoles('admin', 'hr'), async (req, res) => {
    try {
        const employeeCourse = await EmployeeCourse.create(req.body);
        res.status(201).json(employeeCourse);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Certifications
app.get('/api/certifications', authenticateToken, authorizeRoles('admin', 'hr'), async (req, res) => {
    try {
        const certifications = await Certification.findAll({ include: [Employee] });
        res.json(certifications);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get employee's own certifications
app.get('/api/certifications/my', authenticateToken, async (req, res) => {
    try {
        const employee = await Employee.findOne({ where: { userId: req.user.id } });
        if (!employee) return res.status(404).json({ error: 'Employee profile not found' });

        const certifications = await Certification.findAll({ where: { employeeId: employee.id } });
        res.json(certifications);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Employee can add their own certification
app.post('/api/certifications', authenticateToken, async (req, res) => {
    try {
        const employee = await Employee.findOne({ where: { userId: req.user.id } });
        if (!employee) return res.status(404).json({ error: 'Employee profile not found' });

        const certification = await Certification.create({
            ...req.body,
            employeeId: employee.id
        });
        res.status(201).json(certification);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Delete certification (employee can delete their own, admin can delete any)
app.delete('/api/certifications/:id', authenticateToken, async (req, res) => {
    try {
        const { id } = req.params;
        const certification = await Certification.findByPk(id);

        if (!certification) {
            return res.status(404).json({ error: 'Certification not found' });
        }

        // Check if user is admin or owns the certification
        if (req.user.role !== 'admin' && req.user.role !== 'hr') {
            const employee = await Employee.findOne({ where: { userId: req.user.id } });
            if (!employee || certification.employeeId !== employee.id) {
                return res.status(403).json({ error: 'Forbidden' });
            }
        }

        await certification.destroy();
        res.status(204).send();
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

if (process.env.NODE_ENV !== 'test') {
    app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
    });
}

module.exports = app;
