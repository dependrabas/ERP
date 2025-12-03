import React, { useState, useEffect } from 'react';
import { DollarSign, Users, FileText, Download, Plus, CheckCircle, Clock, XCircle, Calculator } from 'lucide-react';

const API_URL = 'http://localhost:5001';

const AdminPayrollPage = () => {
    const [payrolls, setPayrolls] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [showBulkModal, setShowBulkModal] = useState(false);
    const [success, setSuccess] = useState('');
    const [error, setError] = useState('');
    const [newPayroll, setNewPayroll] = useState({
        employeeId: '',
        payPeriodStart: '',
        payPeriodEnd: '',
        deductions: 0,
        bonus: 0
    });
    const [bulkPayroll, setBulkPayroll] = useState({
        payPeriodStart: '',
        payPeriodEnd: '',
        defaultDeductions: 0
    });

    const token = localStorage.getItem('token');

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [payrollRes, empRes] = await Promise.all([
                fetch(`${API_URL}/api/payroll`, { headers: { 'Authorization': `Bearer ${token}` } }),
                fetch(`${API_URL}/api/employees`, { headers: { 'Authorization': `Bearer ${token}` } })
            ]);
            
            if (payrollRes.ok) {
                const payrollData = await payrollRes.json();
                setPayrolls(payrollData);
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

    const handleCreatePayroll = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch(`${API_URL}/api/payroll`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(newPayroll)
            });
            if (res.ok) {
                setSuccess('Payroll generated successfully!');
                setShowCreateForm(false);
                setNewPayroll({ employeeId: '', payPeriodStart: '', payPeriodEnd: '', deductions: 0, bonus: 0 });
                fetchData();
                setTimeout(() => setSuccess(''), 3000);
            } else {
                const err = await res.json();
                setError(err.error || 'Failed to generate payroll');
            }
        } catch (error) {
            setError('Error creating payroll');
            console.error('Error creating payroll:', error);
        }
    };

    const handleBulkPayroll = async (e) => {
        e.preventDefault();
        try {
            // Generate payroll for all employees
            const promises = employees.map(emp => 
                fetch(`${API_URL}/api/payroll`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        employeeId: emp.id,
                        payPeriodStart: bulkPayroll.payPeriodStart,
                        payPeriodEnd: bulkPayroll.payPeriodEnd,
                        deductions: bulkPayroll.defaultDeductions
                    })
                })
            );
            await Promise.all(promises);
            setSuccess(`Payroll generated for ${employees.length} employees!`);
            setShowBulkModal(false);
            setBulkPayroll({ payPeriodStart: '', payPeriodEnd: '', defaultDeductions: 0 });
            fetchData();
            setTimeout(() => setSuccess(''), 3000);
        } catch (error) {
            setError('Error generating bulk payroll');
            console.error('Error:', error);
        }
    };

    const handleUpdatePayroll = async (id, status) => {
        try {
            const res = await fetch(`${API_URL}/api/payroll/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ status })
            });
            if (res.ok) {
                setSuccess(`Payroll marked as ${status}!`);
                fetchData();
                setTimeout(() => setSuccess(''), 3000);
            }
        } catch (error) {
            setError('Error updating payroll');
            console.error('Error updating payroll:', error);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setNewPayroll(prev => ({ ...prev, [name]: name === 'deductions' || name === 'bonus' ? parseFloat(value) || 0 : value }));
    };

    // Calculate stats
    const stats = {
        totalPayroll: payrolls.reduce((sum, p) => sum + (p.netSalary || 0), 0),
        pending: payrolls.filter(p => !p.status || p.status === 'Pending').length,
        paid: payrolls.filter(p => p.status === 'Paid').length,
        avgSalary: employees.length > 0 ? Math.round(employees.reduce((sum, e) => sum + (e.salary || 0), 0) / employees.length) : 0
    };

    if (loading) {
        return (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
                <div style={{ textAlign: 'center' }}>
                    <div style={{ width: 40, height: 40, border: '3px solid var(--border-color)', borderTopColor: 'var(--primary-color)', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
                    <p style={{ marginTop: '1rem', color: 'var(--text-secondary)' }}>Loading payroll data...</p>
                </div>
            </div>
        );
    }

    return (
        <div>
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                    <h1 style={{ marginBottom: '0.5rem' }}>Payroll Management</h1>
                    <p style={{ color: 'var(--text-secondary)' }}>Generate and manage employee payroll</p>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button className="secondary" onClick={() => setShowBulkModal(true)}>
                        <Calculator size={18} /> Bulk Generate
                    </button>
                    <button className="primary" onClick={() => setShowCreateForm(!showCreateForm)}>
                        <Plus size={18} /> {showCreateForm ? 'Cancel' : 'Generate Payroll'}
                    </button>
                </div>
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
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
                <div className="card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '0.5rem' }}>Total Payroll</p>
                            <h2 style={{ fontSize: '1.5rem' }}>${stats.totalPayroll.toLocaleString()}</h2>
                        </div>
                        <div style={{ padding: '0.75rem', backgroundColor: 'rgba(16, 185, 129, 0.1)', borderRadius: 'var(--radius)' }}>
                            <DollarSign size={24} style={{ color: '#10b981' }} />
                        </div>
                    </div>
                </div>
                <div className="card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '0.5rem' }}>Pending Payments</p>
                            <h2 style={{ fontSize: '1.5rem' }}>{stats.pending}</h2>
                        </div>
                        <div style={{ padding: '0.75rem', backgroundColor: 'rgba(245, 158, 11, 0.1)', borderRadius: 'var(--radius)' }}>
                            <Clock size={24} style={{ color: '#f59e0b' }} />
                        </div>
                    </div>
                </div>
                <div className="card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '0.5rem' }}>Paid This Period</p>
                            <h2 style={{ fontSize: '1.5rem' }}>{stats.paid}</h2>
                        </div>
                        <div style={{ padding: '0.75rem', backgroundColor: 'rgba(99, 102, 241, 0.1)', borderRadius: 'var(--radius)' }}>
                            <CheckCircle size={24} style={{ color: '#6366f1' }} />
                        </div>
                    </div>
                </div>
                <div className="card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '0.5rem' }}>Avg. Salary</p>
                            <h2 style={{ fontSize: '1.5rem' }}>${stats.avgSalary.toLocaleString()}</h2>
                        </div>
                        <div style={{ padding: '0.75rem', backgroundColor: 'rgba(236, 72, 153, 0.1)', borderRadius: 'var(--radius)' }}>
                            <Users size={24} style={{ color: '#ec4899' }} />
                        </div>
                    </div>
                </div>
            </div>

            {/* Create Payroll Form */}
            {showCreateForm && (
                <div className="card" style={{ marginBottom: '2rem' }}>
                    <h3 style={{ marginBottom: '1rem' }}>Generate Individual Payroll</h3>
                    <form onSubmit={handleCreatePayroll}>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Employee</label>
                                <select 
                                    name="employeeId" 
                                    value={newPayroll.employeeId} 
                                    onChange={handleInputChange} 
                                    required
                                    style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius)', border: '1px solid var(--border-color)', backgroundColor: 'var(--background-dark)' }}
                                >
                                    <option value="">Select Employee</option>
                                    {employees.map(emp => (
                                        <option key={emp.id} value={emp.id}>
                                            {emp.firstName} {emp.lastName} - ${emp.salary?.toLocaleString()}/yr
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Pay Period Start</label>
                                <input 
                                    type="date" 
                                    name="payPeriodStart" 
                                    value={newPayroll.payPeriodStart} 
                                    onChange={handleInputChange} 
                                    required 
                                    style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius)', border: '1px solid var(--border-color)', backgroundColor: 'var(--background-dark)' }}
                                />
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Pay Period End</label>
                                <input 
                                    type="date" 
                                    name="payPeriodEnd" 
                                    value={newPayroll.payPeriodEnd} 
                                    onChange={handleInputChange} 
                                    required 
                                    style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius)', border: '1px solid var(--border-color)', backgroundColor: 'var(--background-dark)' }}
                                />
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Deductions ($)</label>
                                <input 
                                    type="number" 
                                    name="deductions" 
                                    value={newPayroll.deductions} 
                                    onChange={handleInputChange} 
                                    min="0"
                                    style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius)', border: '1px solid var(--border-color)', backgroundColor: 'var(--background-dark)' }}
                                />
                            </div>
                        </div>
                        <button type="submit" className="primary">
                            <Calculator size={16} /> Generate Payroll
                        </button>
                    </form>
                </div>
            )}

            {/* Payroll Table */}
            <div className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <h3>Payroll Records</h3>
                    <button className="secondary">
                        <Download size={16} /> Export
                    </button>
                </div>
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                                <th style={{ padding: '0.75rem', textAlign: 'left' }}>Employee</th>
                                <th style={{ padding: '0.75rem', textAlign: 'left' }}>Pay Period</th>
                                <th style={{ padding: '0.75rem', textAlign: 'right' }}>Gross</th>
                                <th style={{ padding: '0.75rem', textAlign: 'right' }}>Deductions</th>
                                <th style={{ padding: '0.75rem', textAlign: 'right' }}>Net</th>
                                <th style={{ padding: '0.75rem', textAlign: 'left' }}>Status</th>
                                <th style={{ padding: '0.75rem', textAlign: 'left' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {payrolls.map(p => {
                                const status = p.status || 'Pending';
                                return (
                                    <tr key={p.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                        <td style={{ padding: '0.75rem' }}>
                                            <div>
                                                <p style={{ fontWeight: 500 }}>{p.Employee?.firstName} {p.Employee?.lastName}</p>
                                                <p style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>{p.Employee?.position}</p>
                                            </div>
                                        </td>
                                        <td style={{ padding: '0.75rem' }}>
                                            {new Date(p.payPeriodStart).toLocaleDateString()} - {new Date(p.payPeriodEnd).toLocaleDateString()}
                                        </td>
                                        <td style={{ padding: '0.75rem', textAlign: 'right' }}>${p.grossSalary?.toLocaleString()}</td>
                                        <td style={{ padding: '0.75rem', textAlign: 'right', color: '#ef4444' }}>-${p.deductions?.toLocaleString()}</td>
                                        <td style={{ padding: '0.75rem', textAlign: 'right', fontWeight: 600 }}>${p.netSalary?.toLocaleString()}</td>
                                        <td style={{ padding: '0.75rem' }}>
                                            <span style={{ 
                                                padding: '0.25rem 0.75rem', 
                                                borderRadius: '9999px', 
                                                fontSize: '0.75rem',
                                                fontWeight: 600,
                                                backgroundColor: status === 'Paid' ? 'rgba(16, 185, 129, 0.1)' : status === 'Cancelled' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(245, 158, 11, 0.1)',
                                                color: status === 'Paid' ? '#10b981' : status === 'Cancelled' ? '#ef4444' : '#f59e0b'
                                            }}>
                                                {status}
                                            </span>
                                        </td>
                                        <td style={{ padding: '0.75rem' }}>
                                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                {status !== 'Paid' && (
                                                    <button 
                                                        onClick={() => handleUpdatePayroll(p.id, 'Paid')}
                                                        style={{ padding: '0.5rem 0.75rem', backgroundColor: 'rgba(16, 185, 129, 0.1)', color: '#10b981', border: 'none', borderRadius: 'var(--radius)', cursor: 'pointer', fontSize: '0.75rem' }}
                                                    >
                                                        Mark Paid
                                                    </button>
                                                )}
                                                <button 
                                                    style={{ padding: '0.5rem', backgroundColor: 'rgba(99, 102, 241, 0.1)', color: '#6366f1', border: 'none', borderRadius: 'var(--radius)', cursor: 'pointer' }}
                                                    title="Download Payslip"
                                                >
                                                    <FileText size={14} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                    {payrolls.length === 0 && (
                        <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '2rem' }}>No payroll records found. Generate payroll to get started.</p>
                    )}
                </div>
            </div>

            {/* Bulk Generate Modal */}
            {showBulkModal && (
                <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
                    <div className="card" style={{ width: '100%', maxWidth: '450px', margin: '1rem' }}>
                        <h3 style={{ marginBottom: '1rem' }}>Bulk Generate Payroll</h3>
                        <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
                            Generate payroll for all {employees.length} employees at once.
                        </p>
                        <form onSubmit={handleBulkPayroll}>
                            <div style={{ display: 'grid', gap: '1rem', marginBottom: '1.5rem' }}>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Pay Period Start</label>
                                    <input 
                                        type="date" 
                                        value={bulkPayroll.payPeriodStart} 
                                        onChange={(e) => setBulkPayroll({ ...bulkPayroll, payPeriodStart: e.target.value })}
                                        required 
                                        style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius)', border: '1px solid var(--border-color)', backgroundColor: 'var(--background-dark)' }}
                                    />
                                </div>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Pay Period End</label>
                                    <input 
                                        type="date" 
                                        value={bulkPayroll.payPeriodEnd} 
                                        onChange={(e) => setBulkPayroll({ ...bulkPayroll, payPeriodEnd: e.target.value })}
                                        required 
                                        style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius)', border: '1px solid var(--border-color)', backgroundColor: 'var(--background-dark)' }}
                                    />
                                </div>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Default Deductions ($)</label>
                                    <input 
                                        type="number" 
                                        value={bulkPayroll.defaultDeductions} 
                                        onChange={(e) => setBulkPayroll({ ...bulkPayroll, defaultDeductions: parseFloat(e.target.value) || 0 })}
                                        min="0"
                                        style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius)', border: '1px solid var(--border-color)', backgroundColor: 'var(--background-dark)' }}
                                    />
                                </div>
                            </div>
                            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                                <button type="button" className="secondary" onClick={() => setShowBulkModal(false)}>Cancel</button>
                                <button type="submit" className="primary">Generate for All</button>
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

export default AdminPayrollPage;
