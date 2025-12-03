import React, { useState, useEffect } from 'react';

const AdminProjectPage = () => {
    const [projects, setProjects] = useState([]);
    const [tasks, setTasks] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showProjectForm, setShowProjectForm] = useState(false);
    const [showTaskForm, setShowTaskForm] = useState(false);
    const [newProject, setNewProject] = useState({ name: '', description: '', startDate: '', endDate: '' });
    const [newTask, setNewTask] = useState({ projectId: '', employeeId: '', title: '', description: '', dueDate: '' });

    const token = localStorage.getItem('token');

    useEffect(() => {
        fetchProjectData();
        fetchEmployees();
    }, []);

    const fetchProjectData = async () => {
        try {
            const [projectsRes, tasksRes] = await Promise.all([
                fetch('http://localhost:5001/api/projects', { headers: { 'Authorization': `Bearer ${token}` } }),
                fetch('http://localhost:5001/api/tasks', { headers: { 'Authorization': `Bearer ${token}` } })
            ]);
            const projectsData = await projectsRes.json();
            const tasksData = await tasksRes.json();
            setProjects(projectsData);
            setTasks(tasksData);
        } catch (error) {
            console.error('Error fetching project data:', error);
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

    const handleCreateProject = async (e) => {
        e.preventDefault();
        try {
            await fetch('http://localhost:5001/api/projects', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify(newProject)
            });
            setShowProjectForm(false);
            fetchProjectData();
        } catch (error) {
            console.error('Error creating project:', error);
        }
    };

    const handleCreateTask = async (e) => {
        e.preventDefault();
        try {
            await fetch('http://localhost:5001/api/tasks', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify(newTask)
            });
            setShowTaskForm(false);
            fetchProjectData();
        } catch (error) {
            console.error('Error creating task:', error);
        }
    };

    const handleUpdateTask = async (id, status) => {
        try {
            await fetch(`http://localhost:5001/api/tasks/${id}`,
                {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify({ status })
                });
            fetchProjectData();
        } catch (error) {
            console.error('Error updating task:', error);
        }
    };

    if (loading) {
        return <div>Loading...</div>;
    }

    return (
        <div>
            <div className="header"><h1>Task & Project Management</h1></div>

            {/* Projects Section */}
            <div className="card" style={{ marginBottom: '2rem' }}>
                <div className="flex justify-between">
                    <h2>Projects</h2>
                    <button className="primary" onClick={() => setShowProjectForm(!showProjectForm)}>{showProjectForm ? 'Cancel' : '+ Add Project'}</button>
                </div>
                {showProjectForm && (
                    <form onSubmit={handleCreateProject} style={{ marginTop: '1rem' }}>
                        <div className="form-group">
                            <label>Name</label>
                            <input type="text" name="name" value={newProject.name} onChange={(e) => handleInputChange(e, setNewProject)} required />
                        </div>
                        <div className="form-group">
                            <label>Description</label>
                            <textarea name="description" value={newProject.description} onChange={(e) => handleInputChange(e, setNewProject)}></textarea>
                        </div>
                        <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <div className="form-group">
                                <label>Start Date</label>
                                <input type="date" name="startDate" value={newProject.startDate} onChange={(e) => handleInputChange(e, setNewProject)} required />
                            </div>
                            <div className="form-group">
                                <label>End Date</label>
                                <input type="date" name="endDate" value={newProject.endDate} onChange={(e) => handleInputChange(e, setNewProject)} required />
                            </div>
                        </div>
                        <button type="submit" className="primary">Save Project</button>
                    </form>
                )}
                <ul style={{ marginTop: '1rem' }}>
                    {projects.map(project => <li key={project.id}>{project.name}</li>)}
                </ul>
            </div>

            {/* Tasks Section */}
            <div className="card">
                <div className="flex justify-between">
                    <h2>Tasks</h2>
                    <button className="primary" onClick={() => setShowTaskForm(!showTaskForm)}>{showTaskForm ? 'Cancel' : '+ Add Task'}</button>
                </div>
                {showTaskForm && (
                    <form onSubmit={handleCreateTask} style={{ marginTop: '1rem' }}>
                        <div className="form-group">
                            <label>Project</label>
                            <select name="projectId" value={newTask.projectId} onChange={(e) => handleInputChange(e, setNewTask)} required>
                                <option value="">Select Project</option>
                                {projects.map(proj => <option key={proj.id} value={proj.id}>{proj.name}</option>)}
                            </select>
                        </div>
                        <div className="form-group">
                            <label>Employee</label>
                            <select name="employeeId" value={newTask.employeeId} onChange={(e) => handleInputChange(e, setNewTask)} required>
                                <option value="">Select Employee</option>
                                {employees.map(emp => <option key={emp.id} value={emp.id}>{emp.firstName} {emp.lastName}</option>)}
                            </select>
                        </div>
                        <div className="form-group">
                            <label>Title</label>
                            <input type="text" name="title" value={newTask.title} onChange={(e) => handleInputChange(e, setNewTask)} required />
                        </div>
                        <div className="form-group">
                            <label>Due Date</label>
                            <input type="date" name="dueDate" value={newTask.dueDate} onChange={(e) => handleInputChange(e, setNewTask)} required />
                        </div>
                        <button type="submit" className="primary">Save Task</button>
                    </form>
                )}
                <div className="table-container" style={{ marginTop: '1rem' }}>
                    <table>
                        <thead><tr><th>Task</th><th>Project</th><th>Assigned To</th><th>Due Date</th><th>Status</th><th>Actions</th></tr></thead>
                        <tbody>
                            {tasks.map(task => (
                                <tr key={task.id}>
                                    <td>{task.title}</td>
                                    <td>{task.Project.name}</td>
                                    <td>{task.Employee.firstName} {task.Employee.lastName}</td>
                                    <td>{new Date(task.dueDate).toLocaleDateString()}</td>
                                    <td><span className={`badge ${task.status.toLowerCase().replace(' ', '-')}`}>{task.status}</span></td>
                                    <td>
                                        <select value={task.status} onChange={(e) => handleUpdateTask(task.id, e.target.value)}>
                                            <option value="To Do">To Do</option>
                                            <option value="In Progress">In Progress</option>
                                            <option value="Done">Done</option>
                                            <option value="Blocked">Blocked</option>
                                        </select>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AdminProjectPage;
