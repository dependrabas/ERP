import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link, useNavigate } from 'react-router-dom';
import Login from './pages/Login';
import ClientDashboard from './pages/ClientDashboard';
import AttendancePage from './pages/AttendancePage';
import AdminDashboard from './pages/AdminDashboard';
import AdminAttendancePage from './pages/AdminAttendancePage';
import AdminLeavePage from './pages/AdminLeavePage';
import AdminPayrollPage from './pages/AdminPayrollPage';
import AdminPerformancePage from './pages/AdminPerformancePage';
import AdminProjectPage from './pages/AdminProjectPage';
import AdminSchedulePage from './pages/AdminSchedulePage';
import AdminTrainingPage from './pages/AdminTrainingPage';

// Simple Auth Context to centralize auth state and RBAC
const AuthContext = createContext(null);
const useAuth = () => useContext(AuthContext);

function AuthProvider({ children }) {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [role, setRole] = useState(localStorage.getItem('role'));
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem('username');
    return raw ? { name: raw } : null;
  });
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'indigo');
  const [themeOpen, setThemeOpen] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    const onStorage = () => {
      setToken(localStorage.getItem('token'));
      setRole(localStorage.getItem('role'));
      const raw = localStorage.getItem('username');
      setUser(raw ? { name: raw } : null);
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const login = (nextRole) => {
    setToken(localStorage.getItem('token'));
    setRole(nextRole);
    const raw = localStorage.getItem('username');
    setUser(raw ? { name: raw } : null);
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    localStorage.removeItem('username');
    setToken(null);
    setRole(null);
    setUser(null);
  };

  const value = useMemo(() => ({ token, role, user, login, logout, theme, setTheme, themeOpen, setThemeOpen }), [token, role, user, theme, themeOpen]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

function ProtectedRoute({ children, roles, redirectTo }) {
  const { token, role } = useAuth();
  if (!token) return <Navigate to="/" replace />;
  // Map hr role to admin for access control
  const effectiveRole = role === 'hr' ? 'admin' : role;
  if (roles && roles.length && !roles.includes(effectiveRole)) {
    const defaultRedirect = (effectiveRole === 'admin' || effectiveRole === 'manager') ? '/admin' : '/client';
    return <Navigate to={redirectTo || defaultRedirect} replace />;
  }
  return children;
}

// Wrapper to handle login redirect
function LoginWrapper() {
  const { token, role, login } = useAuth();
  const navigate = useNavigate();
  
  useEffect(() => {
    if (token && role) {
      const effectiveRole = role === 'hr' ? 'admin' : role;
      if (effectiveRole === 'admin' || effectiveRole === 'manager') {
        navigate('/admin', { replace: true });
      } else {
        navigate('/client', { replace: true });
      }
    }
  }, [token, role, navigate]);

  const handleLogin = (newRole) => {
    login(newRole);
    const effectiveRole = newRole === 'hr' ? 'admin' : newRole;
    if (effectiveRole === 'admin' || effectiveRole === 'manager') {
      navigate('/admin', { replace: true });
    } else {
      navigate('/client', { replace: true });
    }
  };

  if (token && role) return null;

  return <Login onLogin={handleLogin} />;
}

// Admin-only layout shell
function AdminShell({ children }) {
  const { user, logout, theme, setTheme, themeOpen, setThemeOpen } = useAuth();
  const ref = useRef(null);
  useEffect(() => {
    const onClick = (e) => { if (ref.current && !ref.current.contains(e.target)) setThemeOpen(false); };
    window.addEventListener('click', onClick);
    return () => window.removeEventListener('click', onClick);
  }, [setThemeOpen]);

  const NavLink = ({ to, label }) => (
    <Link to={to} style={{ padding: '0.5rem 0.75rem', display: 'block', color: 'var(--text-color)' }}>{label}</Link>
  );

  return (
    <div className="app-shell" style={{ display: 'grid', gridTemplateColumns: '240px 1fr', minHeight: '100vh' }}>
      <aside style={{ borderRight: '1px solid var(--border-color)', padding: '1rem' }}>
        <div style={{ fontWeight: 700, marginBottom: '1rem' }}>EMS Admin</div>
        <nav>
          <NavLink to="/admin" label="Dashboard" />
          <NavLink to="/admin/attendance" label="Attendance" />
          <NavLink to="/admin/leaves" label="Leaves" />
          <NavLink to="/admin/payroll" label="Payroll" />
          <NavLink to="/admin/performance" label="Performance" />
          <NavLink to="/admin/projects" label="Projects" />
          <NavLink to="/admin/schedule" label="Schedule" />
          <NavLink to="/admin/training" label="Training" />
        </nav>
      </aside>
      <main>
        <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem 1rem', borderBottom: '1px solid var(--border-color)' }}>
          <div />
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <div ref={ref} style={{ position: 'relative' }}>
              <button className="secondary" onClick={(e) => { e.stopPropagation(); setThemeOpen(v => !v); }} aria-haspopup="menu" aria-expanded={themeOpen}>Theme: {theme}</button>
              {themeOpen && (
                <div role="menu" className="card" style={{ position: 'absolute', right: 0, marginTop: '0.5rem', padding: '0.5rem', minWidth: '160px' }}>
                  {['indigo', 'forest', 'amber'].map((opt) => (
                    <button key={opt} className="secondary" style={{ width: '100%', justifyContent: 'flex-start', marginBottom: '0.5rem', padding: '0.5rem 0.75rem', borderColor: theme === opt ? 'var(--primary-color)' : 'var(--border-color)' }} onClick={() => { setTheme(opt); setThemeOpen(false); }} role="menuitem" aria-pressed={theme === opt}>
                      {opt}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div style={{ borderLeft: '1px solid var(--border-color)', height: '24px' }} />
            <span>{user?.name || 'Admin'}</span>
            <button onClick={logout}>Logout</button>
          </div>
        </header>
        <section style={{ padding: '1rem' }}>{children}</section>
      </main>
    </div>
  );
}

// Employee-only layout shell
function EmployeeShell({ children }) {
  const { user, logout, theme, setTheme, themeOpen, setThemeOpen } = useAuth();
  const ref = useRef(null);
  useEffect(() => {
    const onClick = (e) => { if (ref.current && !ref.current.contains(e.target)) setThemeOpen(false); };
    window.addEventListener('click', onClick);
    return () => window.removeEventListener('click', onClick);
  }, [setThemeOpen]);

  const NavLink = ({ to, label, icon }) => (
    <Link to={to} style={{ padding: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-color)', textDecoration: 'none', borderRadius: 'var(--radius)', marginBottom: '0.25rem' }}>
      {icon}
      {label}
    </Link>
  );

  return (
    <div className="app-shell" style={{ display: 'grid', gridTemplateColumns: '240px 1fr', minHeight: '100vh' }}>
      <aside style={{ borderRight: '1px solid var(--border-color)', padding: '1rem', backgroundColor: 'var(--surface-dark)' }}>
        <div style={{ fontWeight: 700, marginBottom: '1.5rem', fontSize: '1.25rem', color: 'var(--primary-color)' }}>My EMS</div>
        <nav>
          <NavLink to="/client" label="Dashboard" />
        </nav>
        <div style={{ marginTop: '2rem', padding: '1rem', backgroundColor: 'var(--background-dark)', borderRadius: 'var(--radius)', fontSize: '0.875rem' }}>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>Need help?</p>
          <p style={{ color: 'var(--primary-color)', cursor: 'pointer' }}>Contact HR Support</p>
        </div>
      </aside>
      <main>
        <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem 1rem', borderBottom: '1px solid var(--border-color)' }}>
          <div />
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <div ref={ref} style={{ position: 'relative' }}>
              <button className="secondary" onClick={(e) => { e.stopPropagation(); setThemeOpen(v => !v); }} aria-haspopup="menu" aria-expanded={themeOpen}>Theme: {theme}</button>
              {themeOpen && (
                <div role="menu" className="card" style={{ position: 'absolute', right: 0, marginTop: '0.5rem', padding: '0.5rem', minWidth: '160px' }}>
                  {['indigo', 'forest', 'amber'].map((opt) => (
                    <button key={opt} className="secondary" style={{ width: '100%', justifyContent: 'flex-start', marginBottom: '0.5rem', padding: '0.5rem 0.75rem', borderColor: theme === opt ? 'var(--primary-color)' : 'var(--border-color)' }} onClick={() => { setTheme(opt); setThemeOpen(false); }} role="menuitem" aria-pressed={theme === opt}>
                      {opt}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div style={{ borderLeft: '1px solid var(--border-color)', height: '24px' }} />
            <span>{user?.name || 'Employee'}</span>
            <button onClick={logout}>Logout</button>
          </div>
        </header>
        <section style={{ padding: '1rem' }}>{children}</section>
      </main>
    </div>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          <Route
            path="/"
            element={<LoginWrapper />}
          />

          {/* Employee self-service */}
          <Route
            path="/client"
            element={
              <ProtectedRoute roles={["employee"]} redirectTo="/admin">
                <EmployeeShell>
                  <ClientDashboard />
                </EmployeeShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/attendance"
            element={
              <ProtectedRoute roles={["employee"]} redirectTo="/admin">
                <EmployeeShell>
                  <AttendancePage />
                </EmployeeShell>
              </ProtectedRoute>
            }
          />

          {/* Admin area */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute roles={["admin", "manager"]} redirectTo="/client">
                <AdminShell>
                  <AdminDashboard />
                </AdminShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/attendance"
            element={
              <ProtectedRoute roles={["admin", "manager"]} redirectTo="/client">
                <AdminShell>
                  <AdminAttendancePage />
                </AdminShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/leaves"
            element={
              <ProtectedRoute roles={["admin", "manager"]} redirectTo="/client">
                <AdminShell>
                  <AdminLeavePage />
                </AdminShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/payroll"
            element={
              <ProtectedRoute roles={["admin", "manager"]} redirectTo="/client">
                <AdminShell>
                  <AdminPayrollPage />
                </AdminShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/performance"
            element={
              <ProtectedRoute roles={["admin", "manager"]} redirectTo="/client">
                <AdminShell>
                  <AdminPerformancePage />
                </AdminShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/projects"
            element={
              <ProtectedRoute roles={["admin", "manager"]} redirectTo="/client">
                <AdminShell>
                  <AdminProjectPage />
                </AdminShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/schedule"
            element={
              <ProtectedRoute roles={["admin", "manager"]} redirectTo="/client">
                <AdminShell>
                  <AdminSchedulePage />
                </AdminShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/training"
            element={
              <ProtectedRoute roles={["admin", "manager"]} redirectTo="/client">
                <AdminShell>
                  <AdminTrainingPage />
                </AdminShell>
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;
