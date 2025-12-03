import React, { useState, useEffect } from 'react';
import { Clock, Users, CheckCircle, XCircle, AlertCircle, Download, Calendar, Filter, Search } from 'lucide-react';

const API_URL = 'http://localhost:5001';

const AdminAttendancePage = () => {
    const [attendance, setAttendance] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');
    const [dateFilter, setDateFilter] = useState(new Date().toISOString().slice(0, 10));
    const [searchTerm, setSearchTerm] = useState('');
    const [success, setSuccess] = useState('');

    const token = localStorage.getItem('token');

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [attendanceRes, empRes] = await Promise.all([
                fetch(`${API_URL}/api/attendance`, { headers: { 'Authorization': `Bearer ${token}` } }),
                fetch(`${API_URL}/api/employees`, { headers: { 'Authorization': `Bearer ${token}` } })
            ]);
            
            if (attendanceRes.ok) {
                const data = await attendanceRes.json();
                setAttendance(data);
            }
            if (empRes.ok) {
                const empData = await empRes.json();
                setEmployees(empData);
            }
        } catch (error) {
            console.error('Error fetching data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleUpdate = async (id, newStatus) => {
        try {
            const res = await fetch(`${API_URL}/api/attendance/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ status: newStatus })
            });
            if (res.ok) {
                setSuccess('Attendance updated successfully!');
                fetchData();
                setTimeout(() => setSuccess(''), 3000);
            }
        } catch (error) {
            console.error('Error updating attendance:', error);
        }
    };

    // Filter attendance records
    const filteredAttendance = attendance.filter(rec => {
        const matchesStatus = filter === 'all' || (rec.status || 'Present').toLowerCase() === filter;
        const matchesDate = !dateFilter || rec.date === dateFilter;
        const matchesSearch = !searchTerm || 
            `${rec.Employee?.firstName} ${rec.Employee?.lastName}`.toLowerCase().includes(searchTerm.toLowerCase());
        return matchesStatus && matchesDate && matchesSearch;
    });

    // Calculate stats for today
    const todayRecords = attendance.filter(r => r.date === new Date().toISOString().slice(0, 10));
    const stats = {
        total: employees.length,
        present: todayRecords.filter(r => r.status === 'Present' || !r.status).length,
        late: todayRecords.filter(r => r.status === 'Late').length,
        absent: employees.length - todayRecords.length,
        avgHours: todayRecords.length > 0 
            ? (todayRecords.reduce((sum, r) => {
                if (r.checkIn && r.checkOut) {
                    return sum + (new Date(r.checkOut) - new Date(r.checkIn)) / (1000 * 60 * 60);
                }
                return sum;
            }, 0) / todayRecords.filter(r => r.checkIn && r.checkOut).length || 0).toFixed(1)
            : 0
    };

    if (loading) {
        return (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
                <div style={{ textAlign: 'center' }}>
                    <div style={{ width: 40, height: 40, border: '3px solid var(--border-color)', borderTopColor: 'var(--primary-color)', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
                    <p style={{ marginTop: '1rem', color: 'var(--text-secondary)' }}>Loading attendance data...</p>
                </div>
            </div>
        );
    }

    return (
        <div>
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                    <h1 style={{ marginBottom: '0.5rem' }}>Attendance Management</h1>
                    <p style={{ color: 'var(--text-secondary)' }}>Track and manage employee attendance</p>
                </div>
                <button className="secondary">
                    <Download size={18} /> Export Report
                </button>
            </div>

            {/* Alert */}
            {success && (
                <div style={{ padding: '1rem', backgroundColor: 'rgba(16, 185, 129, 0.1)', color: '#10b981', borderRadius: 'var(--radius)', marginBottom: '1rem' }}>
                    {success}
                </div>
            )}

            {/* Stats */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
                <div className="card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '0.5rem' }}>Total Employees</p>
                            <h2 style={{ fontSize: '1.5rem' }}>{stats.total}</h2>
                        </div>
                        <div style={{ padding: '0.75rem', backgroundColor: 'rgba(99, 102, 241, 0.1)', borderRadius: 'var(--radius)' }}>
                            <Users size={24} style={{ color: '#6366f1' }} />
                        </div>
                    </div>
                </div>
                <div className="card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '0.5rem' }}>Present Today</p>
                            <h2 style={{ fontSize: '1.5rem' }}>{stats.present}</h2>
                        </div>
                        <div style={{ padding: '0.75rem', backgroundColor: 'rgba(16, 185, 129, 0.1)', borderRadius: 'var(--radius)' }}>
                            <CheckCircle size={24} style={{ color: '#10b981' }} />
                        </div>
                    </div>
                </div>
                <div className="card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '0.5rem' }}>Late Today</p>
                            <h2 style={{ fontSize: '1.5rem' }}>{stats.late}</h2>
                        </div>
                        <div style={{ padding: '0.75rem', backgroundColor: 'rgba(245, 158, 11, 0.1)', borderRadius: 'var(--radius)' }}>
                            <AlertCircle size={24} style={{ color: '#f59e0b' }} />
                        </div>
                    </div>
                </div>
                <div className="card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '0.5rem' }}>Avg. Hours</p>
                            <h2 style={{ fontSize: '1.5rem' }}>{stats.avgHours}h</h2>
                        </div>
                        <div style={{ padding: '0.75rem', backgroundColor: 'rgba(236, 72, 153, 0.1)', borderRadius: 'var(--radius)' }}>
                            <Clock size={24} style={{ color: '#ec4899' }} />
                        </div>
                    </div>
                </div>
            </div>

            {/* Filters */}
            <div className="card" style={{ marginBottom: '1rem' }}>
                <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                        {['all', 'present', 'late', 'absent', 'half-day'].map(f => (
                            <button 
                                key={f}
                                className={filter === f ? 'primary' : 'secondary'} 
                                onClick={() => setFilter(f)}
                                style={{ textTransform: 'capitalize' }}
                            >
                                {f}
                            </button>
                        ))}
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem', marginLeft: 'auto', alignItems: 'center' }}>
                        <div style={{ position: 'relative' }}>
                            <Search size={18} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
                            <input
                                type="text"
                                placeholder="Search employee..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                style={{ paddingLeft: '2.5rem', width: '200px' }}
                            />
                        </div>
                        <input
                            type="date"
                            value={dateFilter}
                            onChange={(e) => setDateFilter(e.target.value)}
                            style={{ padding: '0.5rem', borderRadius: 'var(--radius)', border: '1px solid var(--border-color)', backgroundColor: 'var(--background-dark)' }}
                        />
                    </div>
                </div>
            </div>

            {/* Attendance Table */}
            <div className="card">
                <h3 style={{ marginBottom: '1rem' }}>Attendance Records</h3>
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                                <th style={{ padding: '0.75rem', textAlign: 'left' }}>Employee</th>
                                <th style={{ padding: '0.75rem', textAlign: 'left' }}>Date</th>
                                <th style={{ padding: '0.75rem', textAlign: 'left' }}>Check In</th>
                                <th style={{ padding: '0.75rem', textAlign: 'left' }}>Check Out</th>
                                <th style={{ padding: '0.75rem', textAlign: 'left' }}>Hours</th>
                                <th style={{ padding: '0.75rem', textAlign: 'left' }}>Status</th>
                                <th style={{ padding: '0.75rem', textAlign: 'left' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredAttendance.map(rec => {
                                const hours = rec.checkIn && rec.checkOut 
                                    ? ((new Date(rec.checkOut) - new Date(rec.checkIn)) / (1000 * 60 * 60)).toFixed(1)
                                    : '-';
                                const status = rec.status || 'Present';
                                return (
                                    <tr key={rec.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                        <td style={{ padding: '0.75rem' }}>
                                            <div>
                                                <p style={{ fontWeight: 500 }}>{rec.Employee?.firstName} {rec.Employee?.lastName}</p>
                                                <p style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>{rec.Employee?.position}</p>
                                            </div>
                                        </td>
                                        <td style={{ padding: '0.75rem' }}>{new Date(rec.date).toLocaleDateString()}</td>
                                        <td style={{ padding: '0.75rem' }}>{rec.checkIn ? new Date(rec.checkIn).toLocaleTimeString() : '-'}</td>
                                        <td style={{ padding: '0.75rem' }}>{rec.checkOut ? new Date(rec.checkOut).toLocaleTimeString() : '-'}</td>
                                        <td style={{ padding: '0.75rem' }}>{hours !== '-' ? `${hours}h` : '-'}</td>
                                        <td style={{ padding: '0.75rem' }}>
                                            <span style={{ 
                                                padding: '0.25rem 0.75rem', 
                                                borderRadius: '9999px', 
                                                fontSize: '0.75rem',
                                                fontWeight: 600,
                                                backgroundColor: status === 'Present' ? 'rgba(16, 185, 129, 0.1)' : status === 'Late' ? 'rgba(245, 158, 11, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                                                color: status === 'Present' ? '#10b981' : status === 'Late' ? '#f59e0b' : '#ef4444'
                                            }}>
                                                {status}
                                            </span>
                                        </td>
                                        <td style={{ padding: '0.75rem' }}>
                                            <select 
                                                value={status}
                                                onChange={(e) => handleUpdate(rec.id, e.target.value)}
                                                style={{ padding: '0.5rem', borderRadius: 'var(--radius)', border: '1px solid var(--border-color)', backgroundColor: 'var(--background-dark)', fontSize: '0.875rem' }}
                                            >
                                                <option value="Present">Present</option>
                                                <option value="Late">Late</option>
                                                <option value="Absent">Absent</option>
                                                <option value="Half-day">Half-day</option>
                                            </select>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                    {filteredAttendance.length === 0 && (
                        <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '2rem' }}>No attendance records found for the selected filters.</p>
                    )}
                </div>
            </div>

            <style>{`
                @keyframes spin {
                    to { transform: rotate(360deg); }
                }
            `}</style>
        </div>
    );
};

export default AdminAttendancePage;
