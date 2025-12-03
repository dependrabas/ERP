import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
    User, Clock, Calendar, DollarSign, Target, CheckSquare, Bell, 
    FileText, Upload, Edit2, Save, X, Plus, ChevronRight, 
    TrendingUp, Award, Briefcase, BookOpen
} from 'lucide-react';

const API_URL = 'http://localhost:5001';

const ClientDashboard = () => {
    const [activeTab, setActiveTab] = useState('overview');
    const [profile, setProfile] = useState(null);
    const [attendance, setAttendance] = useState([]);
    const [todayRecord, setTodayRecord] = useState(null);
    const [leaveRequests, setLeaveRequests] = useState([]);
    const [leaveTypes, setLeaveTypes] = useState([]);
    const [payslips, setPayslips] = useState([]);
    const [tasks, setTasks] = useState([]);
    const [reviews, setReviews] = useState([]);
    const [goals, setGoals] = useState([]);
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    
    // Modal states
    const [showLeaveModal, setShowLeaveModal] = useState(false);
    const [showProfileModal, setShowProfileModal] = useState(false);
    const [leaveForm, setLeaveForm] = useState({ startDate: '', endDate: '', reason: '', leaveTypeId: '' });
    const [profileForm, setProfileForm] = useState({});

    const navigate = useNavigate();
    const token = localStorage.getItem('token');
    const userId = localStorage.getItem('userId');
    const username = localStorage.getItem('username');

    useEffect(() => {
        fetchAllData();
    }, []);

    const fetchAllData = async () => {
        setLoading(true);
        try {
            await Promise.all([
                fetchProfile(),
                fetchAttendance(),
                fetchLeaveRequests(),
                fetchLeaveTypes(),
                fetchPayslips(),
                fetchTasks(),
                fetchReviews(),
                fetchGoals()
            ]);
            generateNotifications();
        } catch (err) {
            console.error('Error fetching data:', err);
        } finally {
            setLoading(false);
        }
    };

    const fetchProfile = async () => {
        try {
            const res = await fetch(`${API_URL}/api/employees`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await res.json();
            const myProfile = data.find(e => e.userId === parseInt(userId));
            if (myProfile) {
                setProfile(myProfile);
                setProfileForm(myProfile);
            }
        } catch (err) {
            console.error('Error fetching profile:', err);
        }
    };

    const fetchAttendance = async () => {
        try {
            const res = await fetch(`${API_URL}/api/attendance/${userId}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setAttendance(Array.isArray(data) ? data : []);
                const today = new Date().toISOString().slice(0, 10);
                const todayRec = data.find(rec => rec.date === today);
                setTodayRecord(todayRec);
            }
        } catch (err) {
            console.error('Error fetching attendance:', err);
        }
    };

    const fetchLeaveRequests = async () => {
        try {
            // For employees, we need to filter their own requests
            // The API might need adjustment, for now we'll handle it client-side
            const res = await fetch(`${API_URL}/api/leave-requests`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                // Filter to only show current user's requests
                const myRequests = data.filter(r => r.Employee?.userId === parseInt(userId));
                setLeaveRequests(myRequests);
            }
        } catch (err) {
            console.error('Error fetching leave requests:', err);
        }
    };

    const fetchLeaveTypes = async () => {
        try {
            const res = await fetch(`${API_URL}/api/leave-types`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setLeaveTypes(data);
            }
        } catch (err) {
            console.error('Error fetching leave types:', err);
        }
    };

    const fetchPayslips = async () => {
        try {
            const res = await fetch(`${API_URL}/api/payroll`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                const myPayslips = data.filter(p => p.Employee?.userId === parseInt(userId));
                setPayslips(myPayslips);
            }
        } catch (err) {
            console.error('Error fetching payslips:', err);
        }
    };

    const fetchTasks = async () => {
        try {
            const res = await fetch(`${API_URL}/api/tasks`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                const myTasks = data.filter(t => t.Employee?.userId === parseInt(userId));
                setTasks(myTasks);
            }
        } catch (err) {
            console.error('Error fetching tasks:', err);
        }
    };

    const fetchReviews = async () => {
        try {
            const res = await fetch(`${API_URL}/api/reviews`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                const myReviews = data.filter(r => r.Employee?.userId === parseInt(userId));
                setReviews(myReviews);
            }
        } catch (err) {
            console.error('Error fetching reviews:', err);
        }
    };

    const fetchGoals = async () => {
        try {
            const res = await fetch(`${API_URL}/api/goals`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                const myGoals = data.filter(g => g.Employee?.userId === parseInt(userId));
                setGoals(myGoals);
            }
        } catch (err) {
            console.error('Error fetching goals:', err);
        }
    };

    const generateNotifications = () => {
        const notifs = [];
        // Add sample notifications based on data
        if (todayRecord && !todayRecord.checkIn) {
            notifs.push({ id: 1, type: 'reminder', message: "Don't forget to check in today!", time: 'Now' });
        }
        if (leaveRequests.some(r => r.status === 'Approved')) {
            notifs.push({ id: 2, type: 'success', message: 'Your leave request has been approved', time: '1h ago' });
        }
        if (tasks.some(t => t.status === 'Pending' && new Date(t.dueDate) <= new Date())) {
            notifs.push({ id: 3, type: 'warning', message: 'You have overdue tasks', time: '2h ago' });
        }
        setNotifications(notifs);
    };

    const handleCheckIn = async () => {
        try {
            setError('');
            const res = await fetch(`${API_URL}/api/attendance/check-in`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!res.ok) {
                const err = await res.json();
                throw new Error(err.error);
            }
            setSuccess('Checked in successfully!');
            fetchAttendance();
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            setError(err.message);
        }
    };

    const handleCheckOut = async () => {
        try {
            setError('');
            const res = await fetch(`${API_URL}/api/attendance/check-out`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!res.ok) {
                const err = await res.json();
                throw new Error(err.error);
            }
            setSuccess('Checked out successfully!');
            fetchAttendance();
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            setError(err.message);
        }
    };

    const handleLeaveSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch(`${API_URL}/api/leave-requests`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(leaveForm)
            });
            if (!res.ok) {
                const err = await res.json();
                throw new Error(err.error);
            }
            setSuccess('Leave request submitted successfully!');
            setShowLeaveModal(false);
            setLeaveForm({ startDate: '', endDate: '', reason: '', leaveTypeId: '' });
            fetchLeaveRequests();
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            setError(err.message);
        }
    };

    const handleTaskUpdate = async (taskId, status) => {
        try {
            const res = await fetch(`${API_URL}/api/tasks/${taskId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ status })
            });
            if (res.ok) {
                setSuccess('Task updated successfully!');
                fetchTasks();
                setTimeout(() => setSuccess(''), 3000);
            }
        } catch (err) {
            setError(err.message);
        }
    };

    if (loading) {
        return (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
                <div style={{ textAlign: 'center' }}>
                    <div className="spinner" style={{ width: 40, height: 40, border: '3px solid var(--border-color)', borderTopColor: 'var(--primary-color)', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
                    <p style={{ marginTop: '1rem', color: 'var(--text-secondary)' }}>Loading your dashboard...</p>
                </div>
            </div>
        );
    }

    const StatCard = ({ icon: Icon, label, value, color, onClick }) => (
        <div className="card" style={{ cursor: onClick ? 'pointer' : 'default' }} onClick={onClick}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '0.5rem' }}>{label}</p>
                    <h2 style={{ fontSize: '1.75rem', fontWeight: 700 }}>{value}</h2>
                </div>
                <div style={{ padding: '0.75rem', backgroundColor: `${color}20`, borderRadius: 'var(--radius)' }}>
                    <Icon size={24} style={{ color }} />
                </div>
            </div>
        </div>
    );

    const TabButton = ({ id, icon: Icon, label }) => (
        <button
            onClick={() => setActiveTab(id)}
            style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.75rem 1rem',
                backgroundColor: activeTab === id ? 'var(--primary-color)' : 'transparent',
                color: activeTab === id ? 'white' : 'var(--text-secondary)',
                border: 'none',
                borderRadius: 'var(--radius)',
                cursor: 'pointer',
                fontWeight: 500,
                transition: 'all 0.2s'
            }}
        >
            <Icon size={18} />
            {label}
        </button>
    );

    const renderOverview = () => (
        <>
            {/* Quick Stats */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
                <StatCard icon={Clock} label="Today's Status" value={todayRecord?.checkIn ? 'Checked In' : 'Not Checked In'} color="#10b981" />
                <StatCard icon={Calendar} label="Leave Balance" value={`${20 - leaveRequests.filter(r => r.status === 'Approved').length} days`} color="#6366f1" />
                <StatCard icon={CheckSquare} label="Pending Tasks" value={tasks.filter(t => t.status !== 'Completed').length} color="#f59e0b" />
                <StatCard icon={Target} label="Goals Progress" value={`${goals.length > 0 ? Math.round(goals.reduce((a, g) => a + (g.progress || 0), 0) / goals.length) : 0}%`} color="#ec4899" />
            </div>

            {/* Today's Attendance */}
            <div className="card" style={{ marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Clock size={20} /> Today's Attendance
                    </h3>
                    <span style={{ color: 'var(--text-secondary)' }}>{new Date().toDateString()}</span>
                </div>
                <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                    <button
                        className="primary"
                        onClick={handleCheckIn}
                        disabled={todayRecord?.checkIn}
                        style={{ opacity: todayRecord?.checkIn ? 0.5 : 1 }}
                    >
                        <Clock size={16} /> Check In
                    </button>
                    <button
                        className="secondary"
                        onClick={handleCheckOut}
                        disabled={!todayRecord?.checkIn || todayRecord?.checkOut}
                        style={{ opacity: (!todayRecord?.checkIn || todayRecord?.checkOut) ? 0.5 : 1 }}
                    >
                        <Clock size={16} /> Check Out
                    </button>
                </div>
                {todayRecord && (
                    <div style={{ marginTop: '1rem', padding: '1rem', backgroundColor: 'var(--background-dark)', borderRadius: 'var(--radius)' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
                            <div>
                                <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Check In</p>
                                <p style={{ fontWeight: 600 }}>{todayRecord.checkIn ? new Date(todayRecord.checkIn).toLocaleTimeString() : '-'}</p>
                            </div>
                            <div>
                                <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Check Out</p>
                                <p style={{ fontWeight: 600 }}>{todayRecord.checkOut ? new Date(todayRecord.checkOut).toLocaleTimeString() : '-'}</p>
                            </div>
                            <div>
                                <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Status</p>
                                <span style={{ 
                                    padding: '0.25rem 0.75rem', 
                                    borderRadius: '9999px', 
                                    fontSize: '0.75rem',
                                    fontWeight: 600,
                                    backgroundColor: todayRecord.status === 'Present' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                                    color: todayRecord.status === 'Present' ? '#10b981' : '#ef4444'
                                }}>
                                    {todayRecord.status}
                                </span>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Quick Actions */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem' }}>
                {/* Recent Tasks */}
                <div className="card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                        <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <CheckSquare size={20} /> My Tasks
                        </h3>
                        <button onClick={() => setActiveTab('tasks')} style={{ background: 'none', border: 'none', color: 'var(--primary-color)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                            View All <ChevronRight size={16} />
                        </button>
                    </div>
                    {tasks.slice(0, 3).map(task => (
                        <div key={task.id} style={{ padding: '0.75rem', backgroundColor: 'var(--background-dark)', borderRadius: 'var(--radius)', marginBottom: '0.5rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span style={{ fontWeight: 500 }}>{task.title}</span>
                                <span style={{ 
                                    padding: '0.25rem 0.5rem', 
                                    borderRadius: '4px', 
                                    fontSize: '0.75rem',
                                    backgroundColor: task.status === 'Completed' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(245, 158, 11, 0.1)',
                                    color: task.status === 'Completed' ? '#10b981' : '#f59e0b'
                                }}>
                                    {task.status}
                                </span>
                            </div>
                            {task.dueDate && (
                                <p style={{ color: 'var(--text-secondary)', fontSize: '0.75rem', marginTop: '0.25rem' }}>
                                    Due: {new Date(task.dueDate).toLocaleDateString()}
                                </p>
                            )}
                        </div>
                    ))}
                    {tasks.length === 0 && (
                        <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '1rem' }}>No tasks assigned</p>
                    )}
                </div>

                {/* Notifications */}
                <div className="card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                        <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <Bell size={20} /> Notifications
                        </h3>
                    </div>
                    {notifications.length > 0 ? notifications.map(notif => (
                        <div key={notif.id} style={{ padding: '0.75rem', backgroundColor: 'var(--background-dark)', borderRadius: 'var(--radius)', marginBottom: '0.5rem' }}>
                            <p style={{ fontWeight: 500 }}>{notif.message}</p>
                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.75rem', marginTop: '0.25rem' }}>{notif.time}</p>
                        </div>
                    )) : (
                        <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '1rem' }}>No new notifications</p>
                    )}
                </div>
            </div>
        </>
    );

    const renderProfile = () => (
        <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <User size={20} /> My Profile
                </h3>
                <button className="secondary" onClick={() => setShowProfileModal(true)}>
                    <Edit2 size={16} /> Edit Profile
                </button>
            </div>
            {profile ? (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem' }}>
                    <div>
                        <h4 style={{ color: 'var(--text-secondary)', marginBottom: '1rem', fontSize: '0.875rem', textTransform: 'uppercase' }}>Personal Information</h4>
                        <div style={{ display: 'grid', gap: '0.75rem' }}>
                            <div><span style={{ color: 'var(--text-secondary)' }}>Name:</span> <strong>{profile.firstName} {profile.lastName}</strong></div>
                            <div><span style={{ color: 'var(--text-secondary)' }}>Email:</span> <strong>{profile.email}</strong></div>
                            <div><span style={{ color: 'var(--text-secondary)' }}>Phone:</span> <strong>{profile.phone || 'Not set'}</strong></div>
                            <div><span style={{ color: 'var(--text-secondary)' }}>Address:</span> <strong>{profile.address || 'Not set'}</strong></div>
                        </div>
                    </div>
                    <div>
                        <h4 style={{ color: 'var(--text-secondary)', marginBottom: '1rem', fontSize: '0.875rem', textTransform: 'uppercase' }}>Employment Details</h4>
                        <div style={{ display: 'grid', gap: '0.75rem' }}>
                            <div><span style={{ color: 'var(--text-secondary)' }}>Position:</span> <strong>{profile.position}</strong></div>
                            <div><span style={{ color: 'var(--text-secondary)' }}>Department:</span> <strong>{profile.department || profile.Department?.name}</strong></div>
                            <div><span style={{ color: 'var(--text-secondary)' }}>Join Date:</span> <strong>{profile.dateOfJoining ? new Date(profile.dateOfJoining).toLocaleDateString() : 'Not set'}</strong></div>
                            <div><span style={{ color: 'var(--text-secondary)' }}>Status:</span> <strong>{profile.status || 'Active'}</strong></div>
                        </div>
                    </div>
                </div>
            ) : (
                <p style={{ color: 'var(--text-secondary)' }}>Profile not found. Please contact HR.</p>
            )}
        </div>
    );

    const renderAttendance = () => (
        <>
            {/* Today's Attendance Card */}
            <div className="card" style={{ marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <h3>Today's Attendance</h3>
                    <span style={{ color: 'var(--text-secondary)' }}>{new Date().toDateString()}</span>
                </div>
                <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                    <button className="primary" onClick={handleCheckIn} disabled={todayRecord?.checkIn}>
                        <Clock size={16} /> Check In
                    </button>
                    <button className="secondary" onClick={handleCheckOut} disabled={!todayRecord?.checkIn || todayRecord?.checkOut}>
                        <Clock size={16} /> Check Out
                    </button>
                </div>
            </div>

            {/* Attendance History */}
            <div className="card">
                <h3 style={{ marginBottom: '1rem' }}>Attendance History</h3>
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                                <th style={{ padding: '0.75rem', textAlign: 'left' }}>Date</th>
                                <th style={{ padding: '0.75rem', textAlign: 'left' }}>Check In</th>
                                <th style={{ padding: '0.75rem', textAlign: 'left' }}>Check Out</th>
                                <th style={{ padding: '0.75rem', textAlign: 'left' }}>Hours</th>
                                <th style={{ padding: '0.75rem', textAlign: 'left' }}>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {attendance.slice(0, 10).map(rec => {
                                const hours = rec.checkIn && rec.checkOut 
                                    ? ((new Date(rec.checkOut) - new Date(rec.checkIn)) / (1000 * 60 * 60)).toFixed(1)
                                    : '-';
                                return (
                                    <tr key={rec.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                        <td style={{ padding: '0.75rem' }}>{new Date(rec.date).toLocaleDateString()}</td>
                                        <td style={{ padding: '0.75rem' }}>{rec.checkIn ? new Date(rec.checkIn).toLocaleTimeString() : '-'}</td>
                                        <td style={{ padding: '0.75rem' }}>{rec.checkOut ? new Date(rec.checkOut).toLocaleTimeString() : '-'}</td>
                                        <td style={{ padding: '0.75rem' }}>{hours !== '-' ? `${hours}h` : '-'}</td>
                                        <td style={{ padding: '0.75rem' }}>
                                            <span style={{ 
                                                padding: '0.25rem 0.75rem', 
                                                borderRadius: '9999px', 
                                                fontSize: '0.75rem',
                                                backgroundColor: rec.status === 'Present' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                                                color: rec.status === 'Present' ? '#10b981' : '#ef4444'
                                            }}>
                                                {rec.status}
                                            </span>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </>
    );

    const renderLeaves = () => (
        <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h3>Leave Management</h3>
                <button className="primary" onClick={() => setShowLeaveModal(true)}>
                    <Plus size={16} /> Request Leave
                </button>
            </div>

            {/* Leave Balance */}
            <div className="card" style={{ marginBottom: '1.5rem' }}>
                <h4 style={{ marginBottom: '1rem' }}>Leave Balance</h4>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1rem' }}>
                    <div style={{ padding: '1rem', backgroundColor: 'var(--background-dark)', borderRadius: 'var(--radius)', textAlign: 'center' }}>
                        <p style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--primary-color)' }}>20</p>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Total Annual</p>
                    </div>
                    <div style={{ padding: '1rem', backgroundColor: 'var(--background-dark)', borderRadius: 'var(--radius)', textAlign: 'center' }}>
                        <p style={{ fontSize: '1.5rem', fontWeight: 700, color: '#10b981' }}>{leaveRequests.filter(r => r.status === 'Approved').length}</p>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Used</p>
                    </div>
                    <div style={{ padding: '1rem', backgroundColor: 'var(--background-dark)', borderRadius: 'var(--radius)', textAlign: 'center' }}>
                        <p style={{ fontSize: '1.5rem', fontWeight: 700, color: '#f59e0b' }}>{20 - leaveRequests.filter(r => r.status === 'Approved').length}</p>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Remaining</p>
                    </div>
                </div>
            </div>

            {/* Leave Requests */}
            <div className="card">
                <h4 style={{ marginBottom: '1rem' }}>My Leave Requests</h4>
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                                <th style={{ padding: '0.75rem', textAlign: 'left' }}>Type</th>
                                <th style={{ padding: '0.75rem', textAlign: 'left' }}>From</th>
                                <th style={{ padding: '0.75rem', textAlign: 'left' }}>To</th>
                                <th style={{ padding: '0.75rem', textAlign: 'left' }}>Reason</th>
                                <th style={{ padding: '0.75rem', textAlign: 'left' }}>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {leaveRequests.map(req => (
                                <tr key={req.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                    <td style={{ padding: '0.75rem' }}>{req.LeaveType?.name || 'N/A'}</td>
                                    <td style={{ padding: '0.75rem' }}>{new Date(req.startDate).toLocaleDateString()}</td>
                                    <td style={{ padding: '0.75rem' }}>{new Date(req.endDate).toLocaleDateString()}</td>
                                    <td style={{ padding: '0.75rem' }}>{req.reason}</td>
                                    <td style={{ padding: '0.75rem' }}>
                                        <span style={{ 
                                            padding: '0.25rem 0.75rem', 
                                            borderRadius: '9999px', 
                                            fontSize: '0.75rem',
                                            backgroundColor: req.status === 'Approved' ? 'rgba(16, 185, 129, 0.1)' : req.status === 'Rejected' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(245, 158, 11, 0.1)',
                                            color: req.status === 'Approved' ? '#10b981' : req.status === 'Rejected' ? '#ef4444' : '#f59e0b'
                                        }}>
                                            {req.status || 'Pending'}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {leaveRequests.length === 0 && (
                        <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '2rem' }}>No leave requests found</p>
                    )}
                </div>
            </div>
        </>
    );

    const renderPayroll = () => (
        <div className="card">
            <h3 style={{ marginBottom: '1.5rem' }}>Payslips & Compensation</h3>
            {profile && (
                <div style={{ marginBottom: '1.5rem', padding: '1rem', backgroundColor: 'var(--background-dark)', borderRadius: 'var(--radius)' }}>
                    <h4 style={{ marginBottom: '0.5rem' }}>Current Salary</h4>
                    <p style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--primary-color)' }}>
                        ${profile.salary?.toLocaleString() || '0'} <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', fontWeight: 400 }}>/ year</span>
                    </p>
                </div>
            )}
            <h4 style={{ marginBottom: '1rem' }}>Payslip History</h4>
            <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                        <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                            <th style={{ padding: '0.75rem', textAlign: 'left' }}>Period</th>
                            <th style={{ padding: '0.75rem', textAlign: 'left' }}>Gross</th>
                            <th style={{ padding: '0.75rem', textAlign: 'left' }}>Deductions</th>
                            <th style={{ padding: '0.75rem', textAlign: 'left' }}>Net</th>
                            <th style={{ padding: '0.75rem', textAlign: 'left' }}>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {payslips.map(slip => (
                            <tr key={slip.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                <td style={{ padding: '0.75rem' }}>
                                    {new Date(slip.payPeriodStart).toLocaleDateString()} - {new Date(slip.payPeriodEnd).toLocaleDateString()}
                                </td>
                                <td style={{ padding: '0.75rem' }}>${slip.grossSalary?.toLocaleString()}</td>
                                <td style={{ padding: '0.75rem' }}>${slip.deductions?.toLocaleString()}</td>
                                <td style={{ padding: '0.75rem', fontWeight: 600 }}>${slip.netSalary?.toLocaleString()}</td>
                                <td style={{ padding: '0.75rem' }}>
                                    <span style={{ 
                                        padding: '0.25rem 0.75rem', 
                                        borderRadius: '9999px', 
                                        fontSize: '0.75rem',
                                        backgroundColor: slip.status === 'Paid' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(245, 158, 11, 0.1)',
                                        color: slip.status === 'Paid' ? '#10b981' : '#f59e0b'
                                    }}>
                                        {slip.status || 'Pending'}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {payslips.length === 0 && (
                    <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '2rem' }}>No payslips found</p>
                )}
            </div>
        </div>
    );

    const renderTasks = () => (
        <div className="card">
            <h3 style={{ marginBottom: '1.5rem' }}>My Tasks & Projects</h3>
            <div style={{ display: 'grid', gap: '1rem' }}>
                {tasks.map(task => (
                    <div key={task.id} style={{ padding: '1rem', backgroundColor: 'var(--background-dark)', borderRadius: 'var(--radius)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                            <div>
                                <h4 style={{ marginBottom: '0.25rem' }}>{task.title}</h4>
                                <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>{task.Project?.name || 'No Project'}</p>
                            </div>
                            <select
                                value={task.status}
                                onChange={(e) => handleTaskUpdate(task.id, e.target.value)}
                                style={{ padding: '0.5rem', borderRadius: 'var(--radius)', border: '1px solid var(--border-color)', backgroundColor: 'var(--surface-dark)' }}
                            >
                                <option value="Pending">Pending</option>
                                <option value="In Progress">In Progress</option>
                                <option value="Completed">Completed</option>
                            </select>
                        </div>
                        {task.description && <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '0.5rem' }}>{task.description}</p>}
                        <div style={{ display: 'flex', gap: '1rem', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                            {task.dueDate && <span>Due: {new Date(task.dueDate).toLocaleDateString()}</span>}
                            {task.priority && <span>Priority: {task.priority}</span>}
                        </div>
                    </div>
                ))}
                {tasks.length === 0 && (
                    <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '2rem' }}>No tasks assigned</p>
                )}
            </div>
        </div>
    );

    const renderPerformance = () => (
        <>
            {/* Goals */}
            <div className="card" style={{ marginBottom: '1.5rem' }}>
                <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Target size={20} /> My Goals
                </h3>
                <div style={{ display: 'grid', gap: '1rem' }}>
                    {goals.map(goal => (
                        <div key={goal.id} style={{ padding: '1rem', backgroundColor: 'var(--background-dark)', borderRadius: 'var(--radius)' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                                <h4>{goal.title}</h4>
                                <span style={{ fontWeight: 600, color: 'var(--primary-color)' }}>{goal.progress || 0}%</span>
                            </div>
                            <div style={{ height: '8px', backgroundColor: 'var(--border-color)', borderRadius: '4px', overflow: 'hidden' }}>
                                <div style={{ height: '100%', width: `${goal.progress || 0}%`, backgroundColor: 'var(--primary-color)', transition: 'width 0.3s' }}></div>
                            </div>
                            {goal.targetDate && (
                                <p style={{ color: 'var(--text-secondary)', fontSize: '0.75rem', marginTop: '0.5rem' }}>
                                    Target: {new Date(goal.targetDate).toLocaleDateString()}
                                </p>
                            )}
                        </div>
                    ))}
                    {goals.length === 0 && (
                        <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '2rem' }}>No goals set</p>
                    )}
                </div>
            </div>

            {/* Performance Reviews */}
            <div className="card">
                <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Award size={20} /> Performance Reviews
                </h3>
                <div style={{ display: 'grid', gap: '1rem' }}>
                    {reviews.map(review => (
                        <div key={review.id} style={{ padding: '1rem', backgroundColor: 'var(--background-dark)', borderRadius: 'var(--radius)' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                                <h4>{review.reviewPeriod || 'Performance Review'}</h4>
                                <span style={{ 
                                    padding: '0.25rem 0.75rem', 
                                    borderRadius: '9999px', 
                                    fontSize: '0.75rem',
                                    backgroundColor: 'rgba(99, 102, 241, 0.1)',
                                    color: '#6366f1'
                                }}>
                                    Rating: {review.rating || 'N/A'}
                                </span>
                            </div>
                            {review.feedback && <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>{review.feedback}</p>}
                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.75rem', marginTop: '0.5rem' }}>
                                Reviewed on: {new Date(review.createdAt).toLocaleDateString()}
                            </p>
                        </div>
                    ))}
                    {reviews.length === 0 && (
                        <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '2rem' }}>No performance reviews yet</p>
                    )}
                </div>
            </div>
        </>
    );

    return (
        <div>
            {/* Header */}
            <div style={{ marginBottom: '2rem' }}>
                <h1 style={{ marginBottom: '0.5rem' }}>Welcome back, {username}!</h1>
                <p style={{ color: 'var(--text-secondary)' }}>Here's what's happening with your work today.</p>
            </div>

            {/* Alerts */}
            {error && (
                <div style={{ padding: '1rem', backgroundColor: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', borderRadius: 'var(--radius)', marginBottom: '1rem' }}>
                    {error}
                </div>
            )}
            {success && (
                <div style={{ padding: '1rem', backgroundColor: 'rgba(16, 185, 129, 0.1)', color: '#10b981', borderRadius: 'var(--radius)', marginBottom: '1rem' }}>
                    {success}
                </div>
            )}

            {/* Tab Navigation */}
            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', flexWrap: 'wrap', padding: '0.5rem', backgroundColor: 'var(--background-dark)', borderRadius: 'var(--radius)' }}>
                <TabButton id="overview" icon={TrendingUp} label="Overview" />
                <TabButton id="profile" icon={User} label="Profile" />
                <TabButton id="attendance" icon={Clock} label="Attendance" />
                <TabButton id="leaves" icon={Calendar} label="Leaves" />
                <TabButton id="payroll" icon={DollarSign} label="Payroll" />
                <TabButton id="tasks" icon={CheckSquare} label="Tasks" />
                <TabButton id="performance" icon={Target} label="Performance" />
            </div>

            {/* Tab Content */}
            {activeTab === 'overview' && renderOverview()}
            {activeTab === 'profile' && renderProfile()}
            {activeTab === 'attendance' && renderAttendance()}
            {activeTab === 'leaves' && renderLeaves()}
            {activeTab === 'payroll' && renderPayroll()}
            {activeTab === 'tasks' && renderTasks()}
            {activeTab === 'performance' && renderPerformance()}

            {/* Leave Request Modal */}
            {showLeaveModal && (
                <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
                    <div className="card" style={{ width: '100%', maxWidth: '500px', margin: '1rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                            <h3>Request Leave</h3>
                            <button onClick={() => setShowLeaveModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                                <X size={20} />
                            </button>
                        </div>
                        <form onSubmit={handleLeaveSubmit}>
                            <div style={{ marginBottom: '1rem' }}>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Leave Type</label>
                                <select
                                    value={leaveForm.leaveTypeId}
                                    onChange={(e) => setLeaveForm({ ...leaveForm, leaveTypeId: e.target.value })}
                                    required
                                    style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius)', border: '1px solid var(--border-color)', backgroundColor: 'var(--background-dark)' }}
                                >
                                    <option value="">Select type</option>
                                    {leaveTypes.map(type => (
                                        <option key={type.id} value={type.id}>{type.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Start Date</label>
                                    <input
                                        type="date"
                                        value={leaveForm.startDate}
                                        onChange={(e) => setLeaveForm({ ...leaveForm, startDate: e.target.value })}
                                        required
                                        style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius)', border: '1px solid var(--border-color)', backgroundColor: 'var(--background-dark)' }}
                                    />
                                </div>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>End Date</label>
                                    <input
                                        type="date"
                                        value={leaveForm.endDate}
                                        onChange={(e) => setLeaveForm({ ...leaveForm, endDate: e.target.value })}
                                        required
                                        style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius)', border: '1px solid var(--border-color)', backgroundColor: 'var(--background-dark)' }}
                                    />
                                </div>
                            </div>
                            <div style={{ marginBottom: '1.5rem' }}>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Reason</label>
                                <textarea
                                    value={leaveForm.reason}
                                    onChange={(e) => setLeaveForm({ ...leaveForm, reason: e.target.value })}
                                    required
                                    rows={3}
                                    style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius)', border: '1px solid var(--border-color)', backgroundColor: 'var(--background-dark)', resize: 'vertical' }}
                                />
                            </div>
                            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                                <button type="button" className="secondary" onClick={() => setShowLeaveModal(false)}>Cancel</button>
                                <button type="submit" className="primary">Submit Request</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <style>{`
                @keyframes spin {
                    to { transform: rotate(360deg); }
                }
            `}</style>
        </div>
    );
};

export default ClientDashboard;
