import React, { useState, useEffect } from 'react';

const AdminPerformancePage = () => {
    const [kpis, setKpis] = useState([]);
    const [goals, setGoals] = useState([]);
    const [reviews, setReviews] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showKpiForm, setShowKpiForm] = useState(false);
    const [showGoalForm, setShowGoalForm] = useState(false);
    const [showReviewForm, setShowReviewForm] = useState(false);
    const [newKpi, setNewKpi] = useState({ title: '', description: '' });
    const [newGoal, setNewGoal] = useState({ employeeId: '', title: '', description: '', startDate: '', endDate: '' });
    const [newReview, setNewReview] = useState({ employeeId: '', reviewDate: '', rating: 3, comments: '' });

    const token = localStorage.getItem('token');

    useEffect(() => {
        fetchPerformanceData();
        fetchEmployees();
    }, []);

    const fetchPerformanceData = async () => {
        try {
            const [kpisRes, goalsRes, reviewsRes] = await Promise.all([
                fetch('http://localhost:5001/api/kpis', { headers: { 'Authorization': `Bearer ${token}` } }),
                fetch('http://localhost:5001/api/goals', { headers: { 'Authorization': `Bearer ${token}` } }),
                fetch('http://localhost:5001/api/reviews', { headers: { 'Authorization': `Bearer ${token}` } })
            ]);
            const kpisData = await kpisRes.json();
            const goalsData = await goalsRes.json();
            const reviewsData = await reviewsRes.json();
            setKpis(kpisData);
            setGoals(goalsData);
            setReviews(reviewsData);
        } catch (error) {
            console.error('Error fetching performance data:', error);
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

    const handleCreateKpi = async (e) => {
        e.preventDefault();
        try {
            await fetch('http://localhost:5001/api/kpis', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify(newKpi)
            });
            setShowKpiForm(false);
            fetchPerformanceData();
        } catch (error) {
            console.error('Error creating KPI:', error);
        }
    };

    const handleCreateGoal = async (e) => {
        e.preventDefault();
        try {
            await fetch('http://localhost:5001/api/goals', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify(newGoal)
            });
            setShowGoalForm(false);
            fetchPerformanceData();
        } catch (error) {
            console.error('Error creating goal:', error);
        }
    };

    const handleCreateReview = async (e) => {
        e.preventDefault();
        try {
            await fetch('http://localhost:5001/api/reviews', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify(newReview)
            });
            setShowReviewForm(false);
            fetchPerformanceData();
        } catch (error) {
            console.error('Error creating review:', error);
        }
    };

    if (loading) {
        return <div>Loading...</div>;
    }

    return (
        <div>
            <div className="header"><h1>Performance Management</h1></div>

            {/* KPIs Section */}
            <div className="card" style={{ marginBottom: '2rem' }}>
                <div className="flex justify-between">
                    <h2>Key Performance Indicators (KPIs)</h2>
                    <button className="primary" onClick={() => setShowKpiForm(!showKpiForm)}>{showKpiForm ? 'Cancel' : '+ Add KPI'}</button>
                </div>
                {showKpiForm && (
                    <form onSubmit={handleCreateKpi} style={{ marginTop: '1rem' }}>
                        <div className="form-group">
                            <label>Title</label>
                            <input type="text" name="title" value={newKpi.title} onChange={(e) => handleInputChange(e, setNewKpi)} required />
                        </div>
                        <div className="form-group">
                            <label>Description</label>
                            <textarea name="description" value={newKpi.description} onChange={(e) => handleInputChange(e, setNewKpi)}></textarea>
                        </div>
                        <button type="submit" className="primary">Save KPI</button>
                    </form>
                )}
                <ul style={{ marginTop: '1rem' }}>
                    {kpis.map(kpi => <li key={kpi.id}>{kpi.title}</li>)}
                </ul>
            </div>

            {/* Goals Section */}
            <div className="card" style={{ marginBottom: '2rem' }}>
                <div className="flex justify-between">
                    <h2>Employee Goals</h2>
                    <button className="primary" onClick={() => setShowGoalForm(!showGoalForm)}>{showGoalForm ? 'Cancel' : '+ Set Goal'}</button>
                </div>
                {showGoalForm && (
                    <form onSubmit={handleCreateGoal} style={{ marginTop: '1rem' }}>
                        <div className="form-group">
                            <label>Employee</label>
                            <select name="employeeId" value={newGoal.employeeId} onChange={(e) => handleInputChange(e, setNewGoal)} required>
                                <option value="">Select Employee</option>
                                {employees.map(emp => <option key={emp.id} value={emp.id}>{emp.firstName} {emp.lastName}</option>)}
                            </select>
                        </div>
                        <div className="form-group">
                            <label>Title</label>
                            <input type="text" name="title" value={newGoal.title} onChange={(e) => handleInputChange(e, setNewGoal)} required />
                        </div>
                        <div className="form-group">
                            <label>Description</label>
                            <textarea name="description" value={newGoal.description} onChange={(e) => handleInputChange(e, setNewGoal)}></textarea>
                        </div>
                        <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <div className="form-group">
                                <label>Start Date</label>
                                <input type="date" name="startDate" value={newGoal.startDate} onChange={(e) => handleInputChange(e, setNewGoal)} required />
                            </div>
                            <div className="form-group">
                                <label>End Date</label>
                                <input type="date" name="endDate" value={newGoal.endDate} onChange={(e) => handleInputChange(e, setNewGoal)} required />
                            </div>
                        </div>
                        <button type="submit" className="primary">Set Goal</button>
                    </form>
                )}
                <div className="table-container" style={{ marginTop: '1rem' }}>
                    <table>
                        <thead><tr><th>Employee</th><th>Goal</th><th>End Date</th><th>Status</th></tr></thead>
                        <tbody>
                            {goals.map(goal => (
                                <tr key={goal.id}>
                                    <td>{goal.Employee.firstName} {goal.Employee.lastName}</td>
                                    <td>{goal.title}</td>
                                    <td>{new Date(goal.endDate).toLocaleDateString()}</td>
                                    <td><span className={`badge ${goal.status.toLowerCase().replace(' ', '-')}`}>{goal.status}</span></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Performance Reviews Section */}
            <div className="card">
                <div className="flex justify-between">
                    <h2>Performance Reviews</h2>
                    <button className="primary" onClick={() => setShowReviewForm(!showReviewForm)}>{showReviewForm ? 'Cancel' : '+ Add Review'}</button>
                </div>
                {showReviewForm && (
                    <form onSubmit={handleCreateReview} style={{ marginTop: '1rem' }}>
                        <div className="form-group">
                            <label>Employee</label>
                            <select name="employeeId" value={newReview.employeeId} onChange={(e) => handleInputChange(e, setNewReview)} required>
                                <option value="">Select Employee</option>
                                {employees.map(emp => <option key={emp.id} value={emp.id}>{emp.firstName} {emp.lastName}</option>)}
                            </select>
                        </div>
                        <div className="form-group">
                            <label>Review Date</label>
                            <input type="date" name="reviewDate" value={newReview.reviewDate} onChange={(e) => handleInputChange(e, setNewReview)} required />
                        </div>
                        <div className="form-group">
                            <label>Rating (1-5)</label>
                            <input type="number" name="rating" min="1" max="5" value={newReview.rating} onChange={(e) => handleInputChange(e, setNewReview)} required />
                        </div>
                        <div className="form-group">
                            <label>Comments</label>
                            <textarea name="comments" value={newReview.comments} onChange={(e) => handleInputChange(e, setNewReview)}></textarea>
                        </div>
                        <button type="submit" className="primary">Save Review</button>
                    </form>
                )}
                <div className="table-container" style={{ marginTop: '1rem' }}>
                    <table>
                        <thead><tr><th>Employee</th><th>Review Date</th><th>Rating</th><th>Comments</th></tr></thead>
                        <tbody>
                            {reviews.map(review => (
                                <tr key={review.id}>
                                    <td>{review.Employee.firstName} {review.Employee.lastName}</td>
                                    <td>{new Date(review.reviewDate).toLocaleDateString()}</td>
                                    <td>{review.rating}/5</td>
                                    <td>{review.comments}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AdminPerformancePage;
