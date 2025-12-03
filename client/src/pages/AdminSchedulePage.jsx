import React, { useState, useEffect } from 'react';

const AdminSchedulePage = () => {
    const [shifts, setShifts] = useState([]);
    const [schedules, setSchedules] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showShiftForm, setShowShiftForm] = useState(false);
    const [showScheduleForm, setShowScheduleForm] = useState(false);
    const [newShift, setNewShift] = useState({ name: '', startTime: '', endTime: '' });
    const [newSchedule, setNewSchedule] = useState({ employeeId: '', shiftId: '', date: '' });

    const token = localStorage.getItem('token');

    useEffect(() => {
        fetchScheduleData();
        fetchEmployees();
    }, []);

    const fetchScheduleData = async () => {
        try {
            const [shiftsRes, schedulesRes] = await Promise.all([
                fetch('http://localhost:5001/api/shifts', { headers: { 'Authorization': `Bearer ${token}` } }),
                fetch('http://localhost:5001/api/schedules', { headers: { 'Authorization': `Bearer ${token}` } })
            ]);
            const shiftsData = await shiftsRes.json();
            const schedulesData = await schedulesRes.json();
            setShifts(shiftsData);
            setSchedules(schedulesData);
        } catch (error) {
            console.error('Error fetching schedule data:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchEmployees = async () => {
        try {
            const response = await fetch('http://localhost:5001/api/employees', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await response.json();
            setEmployees(data);
        } catch (error) {
            console.error('Error fetching employees:', error);
        }
    };

    const handleInputChange = (e, setter) => {
        const { name, value } = e.target;
        setter(prev => ({ ...prev, [name]: value }));
    };

    const handleCreateShift = async (e) => {
        e.preventDefault();
        try {
            await fetch('http://localhost:5001/api/shifts', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify(newShift)
            });
            setShowShiftForm(false);
            fetchScheduleData();
        } catch (error) {
            console.error('Error creating shift:', error);
        }
    };

    const handleCreateSchedule = async (e) => {
        e.preventDefault();
        try {
            await fetch('http://localhost:5001/api/schedules', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify(newSchedule)
            });
            setShowScheduleForm(false);
            fetchScheduleData();
        } catch (error) {
            console.error('Error creating schedule:', error);
        }
    };

    if (loading) {
        return <div>Loading...</div>;
    }

    return (
        <div>
            <div className="header"><h1>Shift & Schedule Management</h1></div>

            {/* Shifts Section */}
            <div className="card" style={{ marginBottom: '2rem' }}>
                <div className="flex justify-between">
                    <h2>Shifts</h2>
                    <button className="primary" onClick={() => setShowShiftForm(!showShiftForm)}>{showShiftForm ? 'Cancel' : '+ Add Shift'}</button>
                </div>
                {showShiftForm && (
                    <form onSubmit={handleCreateShift} style={{ marginTop: '1rem' }}>
                        <div className="form-group">
                            <label>Name</label>
                            <input type="text" name="name" value={newShift.name} onChange={(e) => handleInputChange(e, setNewShift)} required />
                        </div>
                        <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <div className="form-group">
                                <label>Start Time</label>
                                <input type="time" name="startTime" value={newShift.startTime} onChange={(e) => handleInputChange(e, setNewShift)} required />
                            </div>
                            <div className="form-group">
                                <label>End Time</label>
                                <input type="time" name="endTime" value={newShift.endTime} onChange={(e) => handleInputChange(e, setNewShift)} required />
                            </div>
                        </div>
                        <button type="submit" className="primary">Save Shift</button>
                    </form>
                )}
                <ul style={{ marginTop: '1rem' }}>
                    {shifts.map(shift => <li key={shift.id}>{shift.name} ({shift.startTime} - {shift.endTime})</li>)}
                </ul>
            </div>

            {/* Schedules Section */}
            <div className="card">
                <div className="flex justify-between">
                    <h2>Schedules</h2>
                    <button className="primary" onClick={() => setShowScheduleForm(!showScheduleForm)}>{showScheduleForm ? 'Cancel' : '+ Assign Shift'}</button>
                </div>
                {showScheduleForm && (
                    <form onSubmit={handleCreateSchedule} style={{ marginTop: '1rem' }}>
                        <div className="form-group">
                            <label>Employee</label>
                            <select name="employeeId" value={newSchedule.employeeId} onChange={(e) => handleInputChange(e, setNewSchedule)} required>
                                <option value="">Select Employee</option>
                                {employees.map(emp => <option key={emp.id} value={emp.id}>{emp.firstName} {emp.lastName}</option>)}
                            </select>
                        </div>
                        <div className="form-group">
                            <label>Shift</label>
                            <select name="shiftId" value={newSchedule.shiftId} onChange={(e) => handleInputChange(e, setNewSchedule)} required>
                                <option value="">Select Shift</option>
                                {shifts.map(shift => <option key={shift.id} value={shift.id}>{shift.name}</option>)}
                            </select>
                        </div>
                        <div className="form-group">
                            <label>Date</label>
                            <input type="date" name="date" value={newSchedule.date} onChange={(e) => handleInputChange(e, setNewSchedule)} required />
                        </div>
                        <button type="submit" className="primary">Assign Shift</button>
                    </form>
                )}
                <div className="table-container" style={{ marginTop: '1rem' }}>
                    <table>
                        <thead><tr><th>Employee</th><th>Date</th><th>Shift</th></tr></thead>
                        <tbody>
                            {schedules.map(schedule => (
                                <tr key={schedule.id}>
                                    <td>{schedule.Employee.firstName} {schedule.Employee.lastName}</td>
                                    <td>{new Date(schedule.date).toLocaleDateString()}</td>
                                    <td>{schedule.Shift.name}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AdminSchedulePage;
