import React, { useState, useEffect } from 'react';

const AdminTrainingPage = () => {
    const [courses, setCourses] = useState([]);
    const [employeeCourses, setEmployeeCourses] = useState([]);
    const [certifications, setCertifications] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showCourseForm, setShowCourseForm] = useState(false);
    const [showEnrollForm, setShowEnrollForm] = useState(false);
    const [showCertForm, setShowCertForm] = useState(false);
    const [newCourse, setNewCourse] = useState({ title: '', description: '', provider: '', duration: '' });
    const [newEnrollment, setNewEnrollment] = useState({ employeeId: '', trainingCourseId: '', enrollmentDate: '' });
    const [newCertification, setNewCertification] = useState({ employeeId: '', name: '', issuingOrganization: '', issueDate: '' });

    const token = localStorage.getItem('token');

    useEffect(() => {
        fetchTrainingData();
        fetchEmployees();
    }, []);

    const fetchTrainingData = async () => {
        try {
            const [coursesRes, employeeCoursesRes, certsRes] = await Promise.all([
                fetch('http://localhost:5001/api/courses', { headers: { 'Authorization': `Bearer ${token}` } }),
                fetch('http://localhost:5001/api/employee-courses', { headers: { 'Authorization': `Bearer ${token}` } }),
                fetch('http://localhost:5001/api/certifications', { headers: { 'Authorization': `Bearer ${token}` } })
            ]);
            const coursesData = await coursesRes.json();
            const employeeCoursesData = await employeeCoursesRes.json();
            const certsData = await certsRes.json();
            setCourses(coursesData);
            setEmployeeCourses(employeeCoursesData);
            setCertifications(certsData);
        } catch (error) {
            console.error('Error fetching training data:', error);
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

    const handleCreateCourse = async (e) => {
        e.preventDefault();
        try {
            await fetch('http://localhost:5001/api/courses', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify(newCourse)
            });
            setShowCourseForm(false);
            fetchTrainingData();
        } catch (error) {
            console.error('Error creating course:', error);
        }
    };

    const handleEnrollEmployee = async (e) => {
        e.preventDefault();
        try {
            await fetch('http://localhost:5001/api/employee-courses', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify(newEnrollment)
            });
            setShowEnrollForm(false);
            fetchTrainingData();
        } catch (error) {
            console.error('Error enrolling employee:', error);
        }
    };

    const handleCreateCertification = async (e) => {
        e.preventDefault();
        try {
            await fetch('http://localhost:5001/api/certifications', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify(newCertification)
            });
            setShowCertForm(false);
            fetchTrainingData();
        } catch (error) {
            console.error('Error creating certification:', error);
        }
    };

    if (loading) {
        return <div>Loading...</div>;
    }

    return (
        <div>
            <div className="header"><h1>Training & Development</h1></div>

            {/* Training Courses Section */}
            <div className="card" style={{ marginBottom: '2rem' }}>
                <div className="flex justify-between">
                    <h2>Training Courses</h2>
                    <button className="primary" onClick={() => setShowCourseForm(!showCourseForm)}>{showCourseForm ? 'Cancel' : '+ Add Course'}</button>
                </div>
                {showCourseForm && (
                    <form onSubmit={handleCreateCourse} style={{ marginTop: '1rem' }}>
                        <div className="form-group">
                            <label>Title</label>
                            <input type="text" name="title" value={newCourse.title} onChange={(e) => handleInputChange(e, setNewCourse)} required />
                        </div>
                        <div className="form-group">
                            <label>Description</label>
                            <textarea name="description" value={newCourse.description} onChange={(e) => handleInputChange(e, setNewCourse)}></textarea>
                        </div>
                        <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <div className="form-group">
                                <label>Provider</label>
                                <input type="text" name="provider" value={newCourse.provider} onChange={(e) => handleInputChange(e, setNewCourse)} />
                            </div>
                            <div className="form-group">
                                <label>Duration (hours)</label>
                                <input type="number" name="duration" value={newCourse.duration} onChange={(e) => handleInputChange(e, setNewCourse)} />
                            </div>
                        </div>
                        <button type="submit" className="primary">Save Course</button>
                    </form>
                )}
                <ul style={{ marginTop: '1rem' }}>
                    {courses.map(course => <li key={course.id}>{course.title}</li>)}
                </ul>
            </div>

            {/* Employee Enrollment Section */}
            <div className="card" style={{ marginBottom: '2rem' }}>
                <div className="flex justify-between">
                    <h2>Employee Enrollment</h2>
                    <button className="primary" onClick={() => setShowEnrollForm(!showEnrollForm)}>{showEnrollForm ? 'Cancel' : '+ Enroll Employee'}</button>
                </div>
                {showEnrollForm && (
                    <form onSubmit={handleEnrollEmployee} style={{ marginTop: '1rem' }}>
                        <div className="form-group">
                            <label>Employee</label>
                            <select name="employeeId" value={newEnrollment.employeeId} onChange={(e) => handleInputChange(e, setNewEnrollment)} required>
                                <option value="">Select Employee</option>
                                {employees.map(emp => <option key={emp.id} value={emp.id}>{emp.firstName} {emp.lastName}</option>)}
                            </select>
                        </div>
                        <div className="form-group">
                            <label>Course</label>
                            <select name="trainingCourseId" value={newEnrollment.trainingCourseId} onChange={(e) => handleInputChange(e, setNewEnrollment)} required>
                                <option value="">Select Course</option>
                                {courses.map(course => <option key={course.id} value={course.id}>{course.title}</option>)}
                            </select>
                        </div>
                        <div className="form-group">
                            <label>Enrollment Date</label>
                            <input type="date" name="enrollmentDate" value={newEnrollment.enrollmentDate} onChange={(e) => handleInputChange(e, setNewEnrollment)} required />
                        </div>
                        <button type="submit" className="primary">Enroll</button>
                    </form>
                )}
                <div className="table-container" style={{ marginTop: '1rem' }}>
                    <table>
                        <thead><tr><th>Employee</th><th>Course</th><th>Enrollment Date</th><th>Status</th></tr></thead>
                        <tbody>
                            {employeeCourses.map(ec => (
                                <tr key={ec.id}>
                                    <td>{ec.Employee.firstName} {ec.Employee.lastName}</td>
                                    <td>{ec.TrainingCourse.title}</td>
                                    <td>{new Date(ec.enrollmentDate).toLocaleDateString()}</td>
                                    <td><span className={`badge ${ec.status.toLowerCase().replace(' ', '-')}`}>{ec.status}</span></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Certifications Section */}
            <div className="card">
                <div className="flex justify-between">
                    <h2>Certifications</h2>
                    <button className="primary" onClick={() => setShowCertForm(!showCertForm)}>{showCertForm ? 'Cancel' : '+ Add Certification'}</button>
                </div>
                {showCertForm && (
                    <form onSubmit={handleCreateCertification} style={{ marginTop: '1rem' }}>
                        <div className="form-group">
                            <label>Employee</label>
                            <select name="employeeId" value={newCertification.employeeId} onChange={(e) => handleInputChange(e, setNewCertification)} required>
                                <option value="">Select Employee</option>
                                {employees.map(emp => <option key={emp.id} value={emp.id}>{emp.firstName} {emp.lastName}</option>)}
                            </select>
                        </div>
                        <div className="form-group">
                            <label>Certification Name</label>
                            <input type="text" name="name" value={newCertification.name} onChange={(e) => handleInputChange(e, setNewCertification)} required />
                        </div>
                        <div className="form-group">
                            <label>Issuing Organization</label>
                            <input type="text" name="issuingOrganization" value={newCertification.issuingOrganization} onChange={(e) => handleInputChange(e, setNewCertification)} required />
                        </div>
                        <div className="form-group">
                            <label>Issue Date</label>
                            <input type="date" name="issueDate" value={newCertification.issueDate} onChange={(e) => handleInputChange(e, setNewCertification)} required />
                        </div>
                        <button type="submit" className="primary">Save Certification</button>
                    </form>
                )}
                <div className="table-container" style={{ marginTop: '1rem' }}>
                    <table>
                        <thead><tr><th>Employee</th><th>Certification</th><th>Organization</th><th>Issue Date</th></tr></thead>
                        <tbody>
                            {certifications.map(cert => (
                                <tr key={cert.id}>
                                    <td>{cert.Employee.firstName} {cert.Employee.lastName}</td>
                                    <td>{cert.name}</td>
                                    <td>{cert.issuingOrganization}</td>
                                    <td>{new Date(cert.issueDate).toLocaleDateString()}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AdminTrainingPage;
