import React, { useState, useEffect } from 'react';
import { Calendar, Clock } from 'lucide-react';

const AttendancePage = () => {
    const [attendance, setAttendance] = useState([]);
    const [todayRecord, setTodayRecord] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const token = localStorage.getItem('token');
    const userId = localStorage.getItem('userId');

    useEffect(() => {
        fetchAttendance();
    }, []);

    const fetchAttendance = async () => {
        try {
            const response = await fetch(`http://localhost:5001/api/attendance/${userId}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await response.json();
            setAttendance(data);

            const today = new Date().toISOString().slice(0, 10);
            const todayRec = data.find(rec => rec.date === today);
            setTodayRecord(todayRec);
        } catch (error) {
            console.error('Error fetching attendance:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCheckIn = async () => {
        try {
            const response = await fetch('http://localhost:5001/api/attendance/check-in', {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!response.ok) {
                const err = await response.json();
                throw new Error(err.error);
            }
            fetchAttendance();
        } catch (err) {
            setError(err.message);
        }
    };

    const handleCheckOut = async () => {
        try {
            const response = await fetch('http://localhost:5001/api/attendance/check-out', {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!response.ok) {
                const err = await response.json();
                throw new Error(err.error);
            }
            fetchAttendance();
        } catch (err) {
            setError(err.message);
        }
    };

    if (loading) {
        return <div>Loading...</div>;
    }

    return (
        <div>
            <div className="header">
                <h1>My Attendance</h1>
            </div>

            <div className="card" style={{ marginBottom: '2rem' }}>
                <div className="flex justify-between items-center">
                    <div>
                        <h3>Today's Attendance</h3>
                        <p style={{ color: 'var(--text-secondary)' }}>{new Date().toDateString()}</p>
                    </div>
                    <div className="flex gap-2">
                        <button 
                            className="primary" 
                            onClick={handleCheckIn} 
                            disabled={todayRecord && todayRecord.checkIn}
                        >
                            <Clock size={16} /> Check In
                        </button>
                        <button 
                            className="secondary" 
                            onClick={handleCheckOut} 
                            disabled={!todayRecord || !todayRecord.checkIn || todayRecord.checkOut}
                        >
                            <Clock size={16} /> Check Out
                        </button>
                    </div>
                </div>
                {error && <p style={{ color: 'var(--danger-color)', marginTop: '1rem' }}>{error}</p>}
                {todayRecord && (
                    <div style={{ marginTop: '1rem' }}>
                        <p><strong>Check In:</strong> {new Date(todayRecord.checkIn).toLocaleTimeString()}</p>
                        <p><strong>Check Out:</strong> {todayRecord.checkOut ? new Date(todayRecord.checkOut).toLocaleTimeString() : '-'}</p>
                        <p><strong>Status:</strong> <span className={`badge ${todayRecord.status.toLowerCase()}`}>{todayRecord.status}</span></p>
                    </div>
                )}
            </div>

            <div className="card table-container">
                <h3>Attendance History</h3>
                <table>
                    <thead>
                        <tr>
                            <th>Date</th>
                            <th>Check In</th>
                            <th>Check Out</th>
                            <th>Status</th>
                            <th>Notes</th>
                        </tr>
                    </thead>
                    <tbody>
                        {attendance.map(rec => (
                            <tr key={rec.id}>
                                <td>{new Date(rec.date).toLocaleDateString()}</td>
                                <td>{rec.checkIn ? new Date(rec.checkIn).toLocaleTimeString() : '-'}</td>
                                <td>{rec.checkOut ? new Date(rec.checkOut).toLocaleTimeString() : '-'}</td>
                                <td><span className={`badge ${rec.status.toLowerCase()}`}>{rec.status}</span></td>
                                <td>{rec.notes || '-'}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default AttendancePage;
