import React, { useState, useEffect } from 'react';
import { Calendar, CheckCircle, XCircle, Clock, Plus, Filter, Download, Users } from 'lucide-react';

const API_URL = 'http://localhost:5001';

const AdminLeavePage = () => {
    const [leaveRequests, setLeaveRequests] = useState([]);
    const [leaveTypes, setLeaveTypes] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');
    const [showTypeModal, setShowTypeModal] = useState(false);
    const [newLeaveType, setNewLeaveType] = useState({ name: '', maxDays: 20, description: '' });
    const [success, setSuccess] = useState('');
    const [error, setError] = useState('');

    const token = localStorage.getItem('token');

    useEffect(() => {
        fetchLeaveData();
    }, []);

    const fetchLeaveData = async () => {
        try {
            const [requestsRes, typesRes, empRes] = await Promise.all([
                fetch(`${API_URL}/api/leave-requests`, { headers: { 'Authorization': `Bearer ${token}` } }),
                fetch(`${API_URL}/api/leave-types`, { headers: { 'Authorization': `Bearer ${token}` } }),
                fetch(`${API_URL}/api/employees`, { headers: { 'Authorization': `Bearer ${token}` } })
            ]);
            
            if (requestsRes.ok) {
                const requestsData = await requestsRes.json();
                setLeaveRequests(requestsData);
            }
            if (typesRes.ok) {
                const typesData = await typesRes.json();
                setLeaveTypes(typesData);
            }
            if (empRes.ok) {
                const empData = await empRes.json();
                setEmployees(empData);
            }
        } catch (error) {
            console.error('Error fetching leave data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateRequest = async (id, status) => {
        try {
            const res = await fetch(`${API_URL}/api/leave-requests/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ status })
            });
            if (res.ok) {
                setSuccess(`Leave request ${status.toLowerCase()} successfully!`);
                fetchLeaveData();
                setTimeout(() => setSuccess(''), 3000);
            }
        } catch (error) {
            setError('Error updating leave request');
            console.error('Error updating leave request:', error);
        }
    };

    const handleAddLeaveType = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch(`${API_URL}/api/leave-types`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(newLeaveType)
            });
            if (res.ok) {
                setSuccess('Leave type added successfully!');
                setShowTypeModal(false);
                setNewLeaveType({ name: '', maxDays: 20, description: '' });
                fetchLeaveData();
                setTimeout(() => setSuccess(''), 3000);
            }
        } catch (error) {
            setError('Error adding leave type');
            console.error('Error adding leave type:', error);
        }
    };

    const filteredRequests = leaveRequests.filter(req => {
        if (filter === 'all') return true;
        return (req.status || 'Pending').toLowerCase() === filter;
    });

    const stats = {
        total: leaveRequests.length,
        pending: leaveRequests.filter(r => !r.status || r.status === 'Pending').length,
        approved: leaveRequests.filter(r => r.status === 'Approved').length,
        rejected: leaveRequests.filter(r => r.status === 'Rejected').length
    };

    if (loading) {
        return (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
                <div style={{ textAlign: 'center' }}>
                    <div style={{ width: 40, height: 40, border: '3px solid var(--border-color)', borderTopColor: 'var(--primary-color)', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
                    <p style={{ marginTop: '1rem', color: 'var(--text-secondary)' }}>Loading leave data...</p>
                </div>
            </div>
        );
    }

    return (
        <div>
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                    <h1 style={{ marginBottom: '0.5rem' }}>Leave Management</h1>
                    <p style={{ color: 'var(--text-secondary)' }}>Manage employee leave requests and leave types</p>
                </div>
                <button className="primary" onClick={() => setShowTypeModal(true)}>
                    <Plus size={18} /> Add Leave Type
                </button>
            </div>

            {/* Alerts */}
            {success && (
                <div style={{ padding: '1rem', backgroundColor: 'rgba(16, 185, 129, 0.1)', color: '#10b981', borderRadius: 'var(--radius)', marginBottom: '1rem' }}>
                    {success}
                </div>
            )}
            {error && (
                <div style={{ padding: '1rem', backgroundColor: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', borderRadius: 'var(--radius)', marginBottom: '1rem' }}>
                    {error}
                </div>
            )}

            {/* Stats */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
                <div className="card" style={{ textAlign: 'center' }}>
                    <Calendar size={24} style={{ color: 'var(--primary-color)', marginBottom: '0.5rem' }} />
                    <h2>{stats.total}</h2>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Total Requests</p>
                </div>
                <div className="card" style={{ textAlign: 'center' }}>
                    <Clock size={24} style={{ color: '#f59e0b', marginBottom: '0.5rem' }} />
                    <h2>{stats.pending}</h2>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Pending</p>
                </div>
                <div className="card" style={{ textAlign: 'center' }}>
                    <CheckCircle size={24} style={{ color: '#10b981', marginBottom: '0.5rem' }} />
                    <h2>{stats.approved}</h2>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Approved</p>
                </div>
                <div className="card" style={{ textAlign: 'center' }}>
                    <XCircle size={24} style={{ color: '#ef4444', marginBottom: '0.5rem' }} />
                    <h2>{stats.rejected}</h2>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Rejected</p>
                </div>
            </div>

            {/* Leave Types */}
            <div className="card" style={{ marginBottom: '2rem' }}>
                <h3 style={{ marginBottom: '1rem' }}>Leave Types</h3>
                <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                    {leaveTypes.map(type => (
                        <div key={type.id} style={{ padding: '1rem', backgroundColor: 'var(--background-dark)', borderRadius: 'var(--radius)', minWidth: '150px' }}>
                            <h4 style={{ marginBottom: '0.25rem' }}>{type.name}</h4>
                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>{type.maxDays || 20} days/year</p>
                        </div>
                    ))}
                    {leaveTypes.length === 0 && (
                        <p style={{ color: 'var(--text-secondary)' }}>No leave types configured. Add one to get started.</p>
                    )}
                </div>
            </div>

            {/* Filter Tabs */}
            <div className="card" style={{ marginBottom: '1rem' }}>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    {['all', 'pending', 'approved', 'rejected'].map(f => (
                        <button 
                            key={f}
                            className={filter === f ? 'primary' : 'secondary'} 
                            onClick={() => setFilter(f)}
                            style={{ textTransform: 'capitalize' }}
                        >
                            {f} {f !== 'all' && `(${stats[f]})`}
                        </button>
                    ))}
                </div>
            </div>

            {/* Leave Requests Table */}
            <div className="card">
                <h3 style={{ marginBottom: '1rem' }}>Leave Requests</h3>
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                                <th style={{ padding: '0.75rem', textAlign: 'left' }}>Employee</th>
                                <th style={{ padding: '0.75rem', textAlign: 'left' }}>Leave Type</th>
                                <th style={{ padding: '0.75rem', textAlign: 'left' }}>Duration</th>
                                <th style={{ padding: '0.75rem', textAlign: 'left' }}>Days</th>
                                <th style={{ padding: '0.75rem', textAlign: 'left' }}>Reason</th>
                                <th style={{ padding: '0.75rem', textAlign: 'left' }}>Status</th>
                                <th style={{ padding: '0.75rem', textAlign: 'left' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredRequests.map(req => {
                                const days = Math.ceil((new Date(req.endDate) - new Date(req.startDate)) / (1000 * 60 * 60 * 24)) + 1;
                                const status = req.status || 'Pending';
                                return (
                                    <tr key={req.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                        <td style={{ padding: '0.75rem' }}>
                                            <div>
                                                <p style={{ fontWeight: 500 }}>{req.Employee?.firstName} {req.Employee?.lastName}</p>
                                                <p style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>{req.Employee?.position}</p>
                                            </div>
                                        </td>
                                        <td style={{ padding: '0.75rem' }}>{req.LeaveType?.name || 'N/A'}</td>
                                        <td style={{ padding: '0.75rem' }}>
                                            {new Date(req.startDate).toLocaleDateString()} - {new Date(req.endDate).toLocaleDateString()}
                                        </td>
                                        <td style={{ padding: '0.75rem' }}>{days}</td>
                                        <td style={{ padding: '0.75rem', maxWidth: '200px' }}>
                                            <p style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{req.reason}</p>
                                        </td>
                                        <td style={{ padding: '0.75rem' }}>
                                            <span style={{ 
                                                padding: '0.25rem 0.75rem', 
                                                borderRadius: '9999px', 
                                                fontSize: '0.75rem',
                                                fontWeight: 600,
                                                backgroundColor: status === 'Approved' ? 'rgba(16, 185, 129, 0.1)' : status === 'Rejected' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(245, 158, 11, 0.1)',
                                                color: status === 'Approved' ? '#10b981' : status === 'Rejected' ? '#ef4444' : '#f59e0b'
                                            }}>
                                                {status}
                                            </span>
                                        </td>
                                        <td style={{ padding: '0.75rem' }}>
                                            {status === 'Pending' ? (
                                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                    <button 
                                                        onClick={() => handleUpdateRequest(req.id, 'Approved')}
                                                        style={{ padding: '0.5rem', backgroundColor: 'rgba(16, 185, 129, 0.1)', color: '#10b981', border: 'none', borderRadius: 'var(--radius)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.25rem' }}
                                                    >
                                                        <CheckCircle size={14} /> Approve
                                                    </button>
                                                    <button 
                                                        onClick={() => handleUpdateRequest(req.id, 'Rejected')}
                                                        style={{ padding: '0.5rem', backgroundColor: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', border: 'none', borderRadius: 'var(--radius)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.25rem' }}
                                                    >
                                                        <XCircle size={14} /> Reject
                                                    </button>
                                                </div>
                                            ) : (
                                                <select 
                                                    value={status}
                                                    onChange={(e) => handleUpdateRequest(req.id, e.target.value)}
                                                    style={{ padding: '0.5rem', borderRadius: 'var(--radius)', border: '1px solid var(--border-color)', backgroundColor: 'var(--background-dark)' }}
                                                >
                                                    <option value="Pending">Pending</option>
                                                    <option value="Approved">Approved</option>
                                                    <option value="Rejected">Rejected</option>
                                                </select>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                    {filteredRequests.length === 0 && (
                        <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '2rem' }}>No leave requests found</p>
                    )}
                </div>
            </div>

            {/* Add Leave Type Modal */}
            {showTypeModal && (
                <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
                    <div className="card" style={{ width: '100%', maxWidth: '400px', margin: '1rem' }}>
                        <h3 style={{ marginBottom: '1.5rem' }}>Add Leave Type</h3>
                        <form onSubmit={handleAddLeaveType}>
                            <div style={{ marginBottom: '1rem' }}>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Name</label>
                                <input
                                    type="text"
                                    value={newLeaveType.name}
                                    onChange={(e) => setNewLeaveType({ ...newLeaveType, name: e.target.value })}
                                    required
                                    placeholder="e.g., Annual Leave"
                                    style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius)', border: '1px solid var(--border-color)', backgroundColor: 'var(--background-dark)' }}
                                />
                            </div>
                            <div style={{ marginBottom: '1rem' }}>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Max Days Per Year</label>
                                <input
                                    type="number"
                                    value={newLeaveType.maxDays}
                                    onChange={(e) => setNewLeaveType({ ...newLeaveType, maxDays: parseInt(e.target.value) })}
                                    required
                                    min="1"
                                    style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius)', border: '1px solid var(--border-color)', backgroundColor: 'var(--background-dark)' }}
                                />
                            </div>
                            <div style={{ marginBottom: '1.5rem' }}>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Description</label>
                                <textarea
                                    value={newLeaveType.description}
                                    onChange={(e) => setNewLeaveType({ ...newLeaveType, description: e.target.value })}
                                    rows={2}
                                    placeholder="Optional description"
                                    style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius)', border: '1px solid var(--border-color)', backgroundColor: 'var(--background-dark)', resize: 'vertical' }}
                                />
                            </div>
                            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                                <button type="button" className="secondary" onClick={() => setShowTypeModal(false)}>Cancel</button>
                                <button type="submit" className="primary">Add Leave Type</button>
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

export default AdminLeavePage;
