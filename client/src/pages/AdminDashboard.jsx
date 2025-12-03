import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
    PieChart, Pie, BarChart, Bar, LineChart, Line, XAxis, YAxis, 
    CartesianGrid, Tooltip, Cell, ResponsiveContainer, Legend 
} from 'recharts';
import { 
    Users, DollarSign, TrendingUp, Calendar, ClipboardList, 
    Banknote, Star, Clock, Briefcase, GraduationCap, UserPlus,
    AlertCircle, CheckCircle, XCircle, Download, Filter,
    Search, MoreVertical, Edit2, Trash2, Eye
} from 'lucide-react';
import EmployeeList from '../components/EmployeeList';
import EmployeeForm from '../components/EmployeeForm';

const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#3b82f6'];
const API_URL = 'http://localhost:5001';

const AdminDashboard = () => {
    const [employees, setEmployees] = useState([]);
    const [analytics, setAnalytics] = useState(null);
    const [recentActivity, setRecentActivity] = useState([]);
    const [pendingLeaves, setPendingLeaves] = useState([]);
    const [pendingPayrolls, setPendingPayrolls] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentEmployee, setCurrentEmployee] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('overview');
    const [searchTerm, setSearchTerm] = useState('');
    const navigate = useNavigate();

    const token = localStorage.getItem('token');
    const username = localStorage.getItem('username');

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [empRes, analyticsRes, leavesRes, payrollRes, attendanceRes] = await Promise.all([
                fetch(`${API_URL}/api/employees`, { headers: { 'Authorization': `Bearer ${token}` } }),
                fetch(`${API_URL}/api/analytics`, { headers: { 'Authorization': `Bearer ${token}` } }).catch(() => null),
                fetch(`${API_URL}/api/leave-requests`, { headers: { 'Authorization': `Bearer ${token}` } }).catch(() => null),
                fetch(`${API_URL}/api/payroll`, { headers: { 'Authorization': `Bearer ${token}` } }).catch(() => null),
                fetch(`${API_URL}/api/attendance`, { headers: { 'Authorization': `Bearer ${token}` } }).catch(() => null)
            ]);

            const empData = empRes.ok ? await empRes.json() : [];
            setEmployees(Array.isArray(empData) ? empData : []);

            if (analyticsRes && analyticsRes.ok) {
                const analyticsData = await analyticsRes.json();
                setAnalytics({
                    totalEmployees: analyticsData.totalEmployees ?? empData.length,
                    departmentChart: Array.isArray(analyticsData.departmentChart) ? analyticsData.departmentChart : [],
                    salaryChart: Array.isArray(analyticsData.salaryChart) ? analyticsData.salaryChart : []
                });
            } else {
                setAnalytics({ totalEmployees: empData.length, departmentChart: [], salaryChart: [] });
            }

            if (leavesRes && leavesRes.ok) {
                const leavesData = await leavesRes.json();
                setPendingLeaves(leavesData.filter(l => l.status === 'Pending' || !l.status));
            }

            if (payrollRes && payrollRes.ok) {
                const payrollData = await payrollRes.json();
                setPendingPayrolls(payrollData.filter(p => p.status !== 'Paid'));
            }

            // Generate recent activity from attendance
            if (attendanceRes && attendanceRes.ok) {
                const attendanceData = await attendanceRes.json();
                const recent = attendanceData
                    .sort((a, b) => new Date(b.createdAt || b.date) - new Date(a.createdAt || a.date))
                    .slice(0, 5)
                    .map(a => ({
                        id: a.id,
                        type: 'attendance',
                        message: `${a.Employee?.firstName || 'Employee'} ${a.Employee?.lastName || ''} checked ${a.checkOut ? 'out' : 'in'}`,
                        time: new Date(a.checkOut || a.checkIn || a.date).toLocaleString()
                    }));
                setRecentActivity(recent);
            }
        } catch (error) {
            console.error('Error fetching data:', error);
            setEmployees([]);
            setAnalytics({ totalEmployees: 0, departmentChart: [], salaryChart: [] });
        } finally {
            setLoading(false);
        }
    };

    const handleAddClick = () => {
        setCurrentEmployee(null);
        setIsModalOpen(true);
    };

    const handleEditClick = (employee) => {
        setCurrentEmployee(employee);
        setIsModalOpen(true);
    };

    const handleDeleteClick = async (id) => {
        if (window.confirm('Are you sure you want to delete this employee?')) {
            try {
                await fetch(`${API_URL}/api/employees/${id}`, {
                    method: 'DELETE',
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                fetchData();
            } catch (error) {
                console.error('Error deleting employee:', error);
            }
        }
    };

    const handleSubmit = async (formData) => {
        try {
            if (currentEmployee) {
                await fetch(`${API_URL}/api/employees/${currentEmployee.id}`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify(formData)
                });
            } else {
                await fetch(`${API_URL}/api/employees`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify(formData)
                });
            }
            setIsModalOpen(false);
            fetchData();
        } catch (error) {
            console.error('Error saving employee:', error);
        }
    };

    const handleLeaveAction = async (id, status) => {
        try {
            await fetch(`${API_URL}/api/leave-requests/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ status })
            });
            fetchData();
        } catch (error) {
            console.error('Error updating leave:', error);
        }
    };

    const filteredEmployees = employees.filter(emp =>
        `${emp.firstName} ${emp.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (emp.department || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (emp.position || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (emp.email || '').toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading) {
        return (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
                <div style={{ textAlign: 'center' }}>
                    <div style={{ width: 40, height: 40, border: '3px solid var(--border-color)', borderTopColor: 'var(--primary-color)', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
                    <p style={{ marginTop: '1rem', color: 'var(--text-secondary)' }}>Loading dashboard...</p>
                </div>
            </div>
        );
    }

    const StatCard = ({ icon: Icon, label, value, change, color, onClick }) => (
        <div className="card" style={{ cursor: onClick ? 'pointer' : 'default' }} onClick={onClick}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '0.5rem' }}>{label}</p>
                    <h2 style={{ fontSize: '1.75rem', fontWeight: 700 }}>{value}</h2>
                    {change && (
                        <p style={{ fontSize: '0.75rem', color: change > 0 ? '#10b981' : '#ef4444', marginTop: '0.25rem' }}>
                            {change > 0 ? '↑' : '↓'} {Math.abs(change)}% from last month
                        </p>
                    )}
                </div>
                <div style={{ padding: '0.75rem', backgroundColor: `${color}20`, borderRadius: 'var(--radius)' }}>
                    <Icon size={24} style={{ color }} />
                </div>
            </div>
        </div>
    );

    const QuickActionCard = ({ icon: Icon, label, description, onClick, color }) => (
        <div 
            className="card" 
            style={{ cursor: 'pointer', transition: 'transform 0.2s' }}
            onClick={onClick}
            onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
            onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
        >
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ padding: '0.75rem', backgroundColor: `${color}20`, borderRadius: 'var(--radius)' }}>
                    <Icon size={24} style={{ color }} />
                </div>
                <div>
                    <h4 style={{ marginBottom: '0.25rem' }}>{label}</h4>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>{description}</p>
                </div>
            </div>
        </div>
    );

    return (
        <div>
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                    <h1 style={{ marginBottom: '0.5rem' }}>Admin Dashboard</h1>
                    <p style={{ color: 'var(--text-secondary)' }}>Welcome back, {username}. Here's your organization overview.</p>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <button className="primary" onClick={handleAddClick}>
                        <UserPlus size={18} /> Add Employee
                    </button>
                    <button className="secondary" onClick={() => navigate('/admin/attendance')}>
                        <Calendar size={18} /> Attendance
                    </button>
                </div>
            </div>

            {/* Stats Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
                <StatCard 
                    icon={Users} 
                    label="Total Employees" 
                    value={analytics?.totalEmployees || 0} 
                    change={5}
                    color="#6366f1" 
                />
                <StatCard 
                    icon={ClipboardList} 
                    label="Pending Leaves" 
                    value={pendingLeaves.length} 
                    color="#f59e0b"
                    onClick={() => navigate('/admin/leaves')}
                />
                <StatCard 
                    icon={Banknote} 
                    label="Pending Payroll" 
                    value={pendingPayrolls.length} 
                    color="#10b981"
                    onClick={() => navigate('/admin/payroll')}
                />
                <StatCard 
                    icon={TrendingUp} 
                    label="Departments" 
                    value={analytics?.departmentChart?.length || 0} 
                    color="#ec4899" 
                />
            </div>

            {/* Quick Actions */}
            <div style={{ marginBottom: '2rem' }}>
                <h3 style={{ marginBottom: '1rem' }}>Quick Actions</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
                    <QuickActionCard 
                        icon={Calendar} 
                        label="Manage Attendance" 
                        description="View and manage employee attendance"
                        onClick={() => navigate('/admin/attendance')}
                        color="#6366f1"
                    />
                    <QuickActionCard 
                        icon={ClipboardList} 
                        label="Leave Requests" 
                        description={`${pendingLeaves.length} pending requests`}
                        onClick={() => navigate('/admin/leaves')}
                        color="#f59e0b"
                    />
                    <QuickActionCard 
                        icon={Banknote} 
                        label="Payroll Management" 
                        description="Generate and manage payroll"
                        onClick={() => navigate('/admin/payroll')}
                        color="#10b981"
                    />
                    <QuickActionCard 
                        icon={Star} 
                        label="Performance Reviews" 
                        description="Track employee performance"
                        onClick={() => navigate('/admin/performance')}
                        color="#ec4899"
                    />
                    <QuickActionCard 
                        icon={Briefcase} 
                        label="Projects & Tasks" 
                        description="Manage projects and assignments"
                        onClick={() => navigate('/admin/projects')}
                        color="#8b5cf6"
                    />
                    <QuickActionCard 
                        icon={GraduationCap} 
                        label="Training Programs" 
                        description="Manage employee training"
                        onClick={() => navigate('/admin/training')}
                        color="#3b82f6"
                    />
                </div>
            </div>

            {/* Charts Row */}
            {analytics && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
                    <div className="card">
                        <h3 style={{ marginBottom: '1rem' }}>Department Distribution</h3>
                        <ResponsiveContainer width="100%" height={300}>
                            <PieChart>
                                <Pie
                                    data={analytics.departmentChart}
                                    cx="50%"
                                    cy="50%"
                                    labelLine={false}
                                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                                    outerRadius={100}
                                    fill="#8884d8"
                                    dataKey="value"
                                >
                                    {analytics.departmentChart.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>

                    <div className="card">
                        <h3 style={{ marginBottom: '1rem' }}>Average Salary by Department</h3>
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={analytics.salaryChart}>
                                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                                <XAxis dataKey="name" stroke="var(--text-secondary)" />
                                <YAxis stroke="var(--text-secondary)" />
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: 'var(--surface-dark)',
                                        border: '1px solid var(--border-color)',
                                        borderRadius: 'var(--radius)'
                                    }}
                                />
                                <Bar dataKey="salary" fill="var(--primary-color)" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            )}

            {/* Pending Leave Requests */}
            {pendingLeaves.length > 0 && (
                <div className="card" style={{ marginBottom: '2rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                        <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <AlertCircle size={20} style={{ color: '#f59e0b' }} />
                            Pending Leave Requests
                        </h3>
                        <button className="secondary" onClick={() => navigate('/admin/leaves')}>View All</button>
                    </div>
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                                    <th style={{ padding: '0.75rem', textAlign: 'left' }}>Employee</th>
                                    <th style={{ padding: '0.75rem', textAlign: 'left' }}>Type</th>
                                    <th style={{ padding: '0.75rem', textAlign: 'left' }}>Duration</th>
                                    <th style={{ padding: '0.75rem', textAlign: 'left' }}>Reason</th>
                                    <th style={{ padding: '0.75rem', textAlign: 'left' }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {pendingLeaves.slice(0, 5).map(leave => (
                                    <tr key={leave.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                        <td style={{ padding: '0.75rem' }}>
                                            {leave.Employee?.firstName} {leave.Employee?.lastName}
                                        </td>
                                        <td style={{ padding: '0.75rem' }}>{leave.LeaveType?.name || 'N/A'}</td>
                                        <td style={{ padding: '0.75rem' }}>
                                            {new Date(leave.startDate).toLocaleDateString()} - {new Date(leave.endDate).toLocaleDateString()}
                                        </td>
                                        <td style={{ padding: '0.75rem' }}>{leave.reason}</td>
                                        <td style={{ padding: '0.75rem' }}>
                                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                <button 
                                                    onClick={() => handleLeaveAction(leave.id, 'Approved')}
                                                    style={{ padding: '0.5rem', backgroundColor: 'rgba(16, 185, 129, 0.1)', color: '#10b981', border: 'none', borderRadius: 'var(--radius)', cursor: 'pointer' }}
                                                >
                                                    <CheckCircle size={16} />
                                                </button>
                                                <button 
                                                    onClick={() => handleLeaveAction(leave.id, 'Rejected')}
                                                    style={{ padding: '0.5rem', backgroundColor: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', border: 'none', borderRadius: 'var(--radius)', cursor: 'pointer' }}
                                                >
                                                    <XCircle size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Recent Activity & Employee List */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '1rem', marginBottom: '2rem' }}>
                {/* Recent Activity */}
                <div className="card">
                    <h3 style={{ marginBottom: '1rem' }}>Recent Activity</h3>
                    <div style={{ display: 'grid', gap: '0.75rem' }}>
                        {recentActivity.length > 0 ? recentActivity.map(activity => (
                            <div key={activity.id} style={{ padding: '0.75rem', backgroundColor: 'var(--background-dark)', borderRadius: 'var(--radius)' }}>
                                <p style={{ fontWeight: 500, marginBottom: '0.25rem' }}>{activity.message}</p>
                                <p style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>{activity.time}</p>
                            </div>
                        )) : (
                            <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '1rem' }}>No recent activity</p>
                        )}
                    </div>
                </div>

                {/* Employee Quick View */}
                <div className="card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                        <h3>Employees</h3>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <div style={{ position: 'relative' }}>
                                <Search size={18} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
                                <input
                                    type="text"
                                    placeholder="Search employees..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    style={{ paddingLeft: '2.5rem', width: '200px' }}
                                />
                            </div>
                            <button className="primary" onClick={handleAddClick}>
                                <UserPlus size={16} />
                            </button>
                        </div>
                    </div>
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                                    <th style={{ padding: '0.75rem', textAlign: 'left' }}>Name</th>
                                    <th style={{ padding: '0.75rem', textAlign: 'left' }}>Position</th>
                                    <th style={{ padding: '0.75rem', textAlign: 'left' }}>Department</th>
                                    <th style={{ padding: '0.75rem', textAlign: 'left' }}>Status</th>
                                    <th style={{ padding: '0.75rem', textAlign: 'left' }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredEmployees.slice(0, 5).map(emp => (
                                    <tr key={emp.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                        <td style={{ padding: '0.75rem' }}>
                                            <div>
                                                <p style={{ fontWeight: 500 }}>{emp.firstName} {emp.lastName}</p>
                                                <p style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>{emp.email}</p>
                                            </div>
                                        </td>
                                        <td style={{ padding: '0.75rem' }}>{emp.position}</td>
                                        <td style={{ padding: '0.75rem' }}>{emp.department || emp.Department?.name}</td>
                                        <td style={{ padding: '0.75rem' }}>
                                            <span style={{ 
                                                padding: '0.25rem 0.75rem', 
                                                borderRadius: '9999px', 
                                                fontSize: '0.75rem',
                                                backgroundColor: emp.status === 'Active' || !emp.status ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                                                color: emp.status === 'Active' || !emp.status ? '#10b981' : '#ef4444'
                                            }}>
                                                {emp.status || 'Active'}
                                            </span>
                                        </td>
                                        <td style={{ padding: '0.75rem' }}>
                                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                <button 
                                                    onClick={() => handleEditClick(emp)}
                                                    style={{ padding: '0.5rem', backgroundColor: 'rgba(99, 102, 241, 0.1)', color: '#6366f1', border: 'none', borderRadius: 'var(--radius)', cursor: 'pointer' }}
                                                >
                                                    <Edit2 size={14} />
                                                </button>
                                                <button 
                                                    onClick={() => handleDeleteClick(emp.id)}
                                                    style={{ padding: '0.5rem', backgroundColor: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', border: 'none', borderRadius: 'var(--radius)', cursor: 'pointer' }}
                                                >
                                                    <Trash2 size={14} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    {filteredEmployees.length > 5 && (
                        <div style={{ textAlign: 'center', marginTop: '1rem' }}>
                            <button className="secondary" onClick={() => setActiveTab('employees')}>
                                View All {filteredEmployees.length} Employees
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* Full Employee List (when tab is employees) */}
            {activeTab === 'employees' && (
                <EmployeeList
                    employees={filteredEmployees}
                    onEdit={handleEditClick}
                    onDelete={handleDeleteClick}
                />
            )}

            {/* Employee Form Modal */}
            {isModalOpen && (
                <EmployeeForm
                    employee={currentEmployee}
                    onSubmit={handleSubmit}
                    onCancel={() => setIsModalOpen(false)}
                />
            )}

            <style>{`
                @keyframes spin {
                    to { transform: rotate(360deg); }
                }
            `}</style>
        </div>
    );
};

export default AdminDashboard;
