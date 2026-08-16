const fs = require('fs');
const path = require('path');

const srcDir = '/Users/sandeepkumar/.gemini/antigravity/scratch/campus-clinic/client/src';

const files = {
  'index.css': `
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap');

:root {
  --bg-primary: #080c18;
  --bg-secondary: #0d1226;
  --bg-card: rgba(255,255,255,0.04);
  --bg-card-hover: rgba(255,255,255,0.07);
  --border: rgba(255,255,255,0.08);
  --border-hover: rgba(0,212,255,0.3);
  --accent-blue: #00d4ff;
  --accent-purple: #7c3aed;
  --accent-pink: #ec4899;
  --accent-green: #22c55e;
  --accent-yellow: #f59e0b;
  --accent-red: #ef4444;
  --text-primary: #f0f4ff;
  --text-secondary: #8892b0;
  --text-muted: #4a5568;
  --gradient-hero: linear-gradient(135deg, #080c18 0%, #0d1226 50%, #130a2a 100%);
  --gradient-blue: linear-gradient(135deg, #00d4ff, #0096ff);
  --gradient-purple: linear-gradient(135deg, #7c3aed, #a855f7);
  --shadow-card: 0 8px 32px rgba(0,0,0,0.4);
  --shadow-glow-blue: 0 0 20px rgba(0,212,255,0.15);
  --radius-md: 12px;
  --radius-lg: 16px;
  --radius-xl: 24px;
  --transition: all 0.25s ease;
}

* { margin:0; padding:0; box-sizing:border-box; }
body {
  font-family: 'Inter', sans-serif;
  background: var(--bg-primary);
  color: var(--text-primary);
  min-height: 100vh;
}

.app-layout { display: flex; min-height: 100vh; background: var(--gradient-hero); }
.main-content { flex: 1; padding: 40px; }

.page-header { margin-bottom: 32px; }
.page-header h1 { font-size: 2.2rem; font-weight: 800; background: linear-gradient(135deg, #f0f4ff, #00d4ff); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
.page-header p { color: var(--text-secondary); margin-top: 8px; }

.card {
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  padding: 24px;
  backdrop-filter: blur(12px);
  transition: var(--transition);
  box-shadow: var(--shadow-card);
  margin-bottom: 24px;
}
.card:hover { border-color: var(--border-hover); box-shadow: var(--shadow-glow-blue); transform: translateY(-2px); }

.glass-panel {
  background: rgba(13,18,38,0.7);
  border: 1px solid var(--border);
  backdrop-filter: blur(20px);
  border-radius: var(--radius-xl);
}

.btn {
  display: inline-flex; align-items: center; justify-content: center;
  padding: 12px 24px; border-radius: 8px; font-weight: 600; cursor: pointer;
  border: none; transition: var(--transition); font-family: 'Inter', sans-serif;
}
.btn-primary { background: var(--gradient-blue); color: #000; box-shadow: 0 4px 15px rgba(0,212,255,0.25); }
.btn-primary:hover { transform: translateY(-2px); box-shadow: 0 8px 25px rgba(0,212,255,0.4); }

.btn-purple { background: var(--gradient-purple); color: #fff; box-shadow: 0 4px 15px rgba(124,58,237,0.3); }
.btn-purple:hover { transform: translateY(-2px); box-shadow: 0 8px 25px rgba(124,58,237,0.5); }

.form-input {
  width: 100%; padding: 14px 16px; background: rgba(255,255,255,0.05);
  border: 1px solid var(--border); border-radius: 8px; color: #fff;
  transition: var(--transition); outline: none; margin-bottom: 16px; font-family: 'Inter', sans-serif;
}
.form-input:focus { border-color: var(--accent-blue); box-shadow: 0 0 0 3px rgba(0,212,255,0.1); }

.auth-container { display: flex; align-items: center; justify-content: center; height: 100vh; background: var(--gradient-hero); }
.auth-box { width: 450px; padding: 48px; text-align: center; }

.navbar { display: flex; justify-content: space-between; align-items: center; padding: 20px 40px; background: rgba(13,18,38,0.9); border-bottom: 1px solid var(--border); backdrop-filter: blur(20px); }
.nav-logo { font-size: 1.5rem; font-weight: 800; color: #fff; text-decoration: none; display: flex; align-items: center; gap: 10px; }
.nav-links a { color: var(--text-secondary); text-decoration: none; margin-left: 24px; font-weight: 500; transition: var(--transition); }
.nav-links a:hover { color: var(--accent-blue); }
.nav-links a.active { color: var(--accent-blue); }

.stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 24px; margin-bottom: 32px; }
.stat-card { display: flex; align-items: center; gap: 20px; }
.stat-icon { width: 60px; height: 60px; border-radius: 16px; display: flex; align-items: center; justify-content: center; font-size: 1.8rem; background: rgba(255,255,255,0.05); }
.stat-info h3 { font-size: 2rem; font-weight: 800; margin: 0; }
.stat-info p { color: var(--text-secondary); font-size: 0.9rem; margin: 0; text-transform: uppercase; letter-spacing: 1px; }

.badge { padding: 4px 10px; border-radius: 20px; font-size: 0.75rem; font-weight: 700; text-transform: uppercase; }
.badge-pending { background: rgba(245,158,11,0.15); color: #f59e0b; border: 1px solid rgba(245,158,11,0.3); }
.badge-approved { background: rgba(34,197,94,0.15); color: #22c55e; border: 1px solid rgba(34,197,94,0.3); }

.table { width: 100%; border-collapse: collapse; margin-top: 20px; }
.table th, .table td { padding: 16px; text-align: left; border-bottom: 1px solid var(--border); }
.table th { color: var(--text-secondary); font-size: 0.8rem; text-transform: uppercase; letter-spacing: 1px; }
.table tr:hover { background: rgba(255,255,255,0.02); }
`,
  'App.jsx': `
import { Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/auth/Login';
import StudentDashboard from './pages/student/Dashboard';
import DoctorDashboard from './pages/doctor/Dashboard';
import AdminDashboard from './pages/admin/Dashboard';
import Navbar from './components/Navbar';
import { useAuth } from './context/AuthContext';

const ProtectedRoute = ({ children, role }) => {
  const { user, loading } = useAuth();
  if (loading) return <div style={{padding:50}}>Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  if (role && user.role !== role) return <Navigate to="/" />;
  
  return (
    <div>
      <Navbar />
      <div className="app-layout">
        <main className="main-content">
          {children}
        </main>
      </div>
    </div>
  );
};

export default function App() {
  const { user } = useAuth();
  return (
    <Routes>
      <Route path="/" element={
        user ? <Navigate to={\`/\${user.role}/dashboard\`} /> : <Navigate to="/login" />
      } />
      <Route path="/login" element={<Login />} />
      <Route path="/student/dashboard" element={<ProtectedRoute role="student"><StudentDashboard /></ProtectedRoute>} />
      <Route path="/doctor/dashboard" element={<ProtectedRoute role="doctor"><DoctorDashboard /></ProtectedRoute>} />
      <Route path="/admin/dashboard" element={<ProtectedRoute role="admin"><AdminDashboard /></ProtectedRoute>} />
    </Routes>
  );
}
`,
  'components/Navbar.jsx': `
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  
  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <Link to="/" className="nav-logo">
        <span style={{fontSize:'2rem'}}>🏥</span> 
        <div>
          <div style={{background: 'linear-gradient(135deg, #00d4ff, #fff)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent'}}>Campus Clinic</div>
          <div style={{fontSize:'0.8rem', color:'#8892b0', fontWeight:500}}>24/7 Support</div>
        </div>
      </Link>
      
      <div className="nav-links">
        {user?.role === 'student' && (
          <>
            <Link to="/student/dashboard">Dashboard</Link>
            <Link to="/student/dashboard">Book Appointment</Link>
          </>
        )}
        {user?.role === 'doctor' && (
          <Link to="/doctor/dashboard">Dashboard</Link>
        )}
        {user?.role === 'admin' && (
          <Link to="/admin/dashboard">Dashboard</Link>
        )}
        
        <span style={{margin:'0 24px', color:'#4a5568'}}>|</span>
        <span style={{color: '#fff', fontWeight: 600}}>{user?.name}</span>
        <span className="badge badge-approved" style={{marginLeft: 10}}>{user?.role}</span>
        <button onClick={handleLogout} className="btn" style={{background:'transparent', color:'#ef4444', border:'1px solid #ef4444', marginLeft: 20, padding: '8px 16px'}}>Logout</button>
      </div>
    </nav>
  );
}
`,
  'pages/auth/Login.jsx': `
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';

export default function Login() {
  const [email, setEmail] = useState('student@campus-clinic.com');
  const [password, setPassword] = useState('student123');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/auth/login', { email, password });
      login(res.data.token, res.data.user);
      navigate(\`/\${res.data.user.role}/dashboard\`);
    } catch(err) {
      alert('Login failed');
    }
  };

  return (
    <div className="auth-container">
      <div className="glass-panel auth-box">
        <div style={{fontSize: '4rem', marginBottom: 20}}>🏥</div>
        <h1 style={{fontSize: '2rem', fontWeight: 800, marginBottom: 10, color: '#fff'}}>Welcome Back</h1>
        <p style={{color: '#8892b0', marginBottom: 40}}>Sign in to access the Campus Clinic</p>
        
        <form onSubmit={handleLogin}>
          <input className="form-input" value={email} onChange={e=>setEmail(e.target.value)} placeholder="Email Address" type="email" />
          <input className="form-input" type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Password" />
          <button type="submit" className="btn btn-primary" style={{width:'100%', marginTop: 10}}>Sign In</button>
        </form>
        
        <div style={{marginTop: 40, textAlign: 'left', background: 'rgba(255,255,255,0.03)', padding: 15, borderRadius: 10, border: '1px solid rgba(255,255,255,0.1)'}}>
          <p style={{fontSize:'0.8rem', color:'#8892b0', marginBottom: 5}}>Test Accounts:</p>
          <div style={{fontSize:'0.8rem', color:'#fff', display:'flex', justifyContent:'space-between'}}>
            <span onClick={()=>setEmail('student@campus-clinic.com')} style={{cursor:'pointer', color:'#00d4ff'}}>Student</span>
            <span onClick={()=>setEmail('doctor@campus-clinic.com')} style={{cursor:'pointer', color:'#00d4ff'}}>Doctor</span>
            <span onClick={()=>setEmail('admin@campus-clinic.com')} style={{cursor:'pointer', color:'#00d4ff'}}>Admin</span>
          </div>
        </div>
      </div>
    </div>
  );
}
`,
  'pages/student/Dashboard.jsx': `
import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';

export default function StudentDashboard() {
  const { user } = useAuth();
  const [appts, setAppts] = useState([]);

  useEffect(() => {
    api.get('/appointments').then(res => setAppts(res.data)).catch(console.error);
  }, []);

  return (
    <div className="page-enter">
      <div className="page-header">
        <h1>Hello, {user?.name}! 👋</h1>
        <p>Book an appointment or request assistance.</p>
      </div>
      
      <div className="stats-grid">
        <div className="card stat-card" style={{borderColor: 'rgba(0,212,255,0.3)'}}>
          <div className="stat-icon" style={{color: '#00d4ff', background: 'rgba(0,212,255,0.1)'}}>📅</div>
          <div className="stat-info">
            <h3>{appts.length}</h3>
            <p>Appointments</p>
          </div>
        </div>
        <div className="card stat-card">
          <div className="stat-icon" style={{color: '#f59e0b', background: 'rgba(245,158,11,0.1)'}}>⏳</div>
          <div className="stat-info">
            <h3>{appts.filter(a => a.status === 'pending').length}</h3>
            <p>Pending</p>
          </div>
        </div>
        <div className="card stat-card">
          <div className="stat-icon" style={{color: '#7c3aed', background: 'rgba(124,58,237,0.1)'}}>💬</div>
          <div className="stat-info">
            <h3>0</h3>
            <p>Open Requests</p>
          </div>
        </div>
      </div>
      
      <div className="card">
        <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom: 20}}>
          <h2 style={{fontSize:'1.2rem', fontWeight:700}}>My Appointments</h2>
          <button className="btn btn-primary">Book New Appointment</button>
        </div>
        
        {appts.length === 0 ? (
          <div style={{padding: 40, textAlign: 'center', color: '#8892b0'}}>No appointments found.</div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Doctor</th>
                <th>Date</th>
                <th>Time</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {appts.map(a => (
                <tr key={a._id}>
                  <td style={{fontWeight:500}}>{a.doctor?.name}</td>
                  <td>{new Date(a.date).toLocaleDateString()}</td>
                  <td>{a.timeSlot}</td>
                  <td><span className={\`badge badge-\${a.status}\`}>{a.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
`,
  'pages/doctor/Dashboard.jsx': `
import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';

export default function DoctorDashboard() {
  const { user } = useAuth();
  const [appts, setAppts] = useState([]);

  useEffect(() => {
    api.get('/appointments').then(res => setAppts(res.data)).catch(console.error);
  }, []);

  return (
    <div className="page-enter">
      <div className="page-header">
        <h1>Dr. {user?.name.split(' ')[user.name.split(' ').length-1]}'s Dashboard</h1>
        <p>Manage your schedule and patients.</p>
      </div>
      
      <div className="stats-grid">
        <div className="card stat-card">
          <div className="stat-icon" style={{color: '#7c3aed', background: 'rgba(124,58,237,0.1)'}}>📋</div>
          <div className="stat-info">
            <h3>{appts.length}</h3>
            <p>Total Patients</p>
          </div>
        </div>
      </div>
      
      <div className="card">
        <h2 style={{fontSize:'1.2rem', fontWeight:700, marginBottom: 20}}>Assigned Appointments</h2>
        <table className="table">
          <thead>
            <tr>
              <th>Patient</th>
              <th>Date</th>
              <th>Time</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {appts.map(a => (
              <tr key={a._id}>
                <td style={{fontWeight:500}}>{a.student?.name}</td>
                <td>{new Date(a.date).toLocaleDateString()}</td>
                <td>{a.timeSlot}</td>
                <td><span className={\`badge badge-\${a.status}\`}>{a.status}</span></td>
                <td>
                  {a.status === 'pending' && (
                    <div style={{display:'flex', gap:10}}>
                      <button className="btn" style={{background:'#22c55e', color:'#fff', padding:'6px 12px', fontSize:'0.8rem'}}>Approve</button>
                      <button className="btn" style={{background:'#ef4444', color:'#fff', padding:'6px 12px', fontSize:'0.8rem'}}>Reject</button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
`,
  'pages/admin/Dashboard.jsx': `
import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';

export default function AdminDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api.get('/admin/dashboard').then(res => setStats(res.data)).catch(console.error);
  }, []);

  if (!stats) return <div style={{padding:50}}>Loading...</div>;

  return (
    <div className="page-enter">
      <div className="page-header">
        <h1>Admin Overview</h1>
        <p>System analytics and management.</p>
      </div>
      
      <div className="stats-grid">
        <div className="card stat-card" style={{background: 'linear-gradient(135deg, rgba(0,212,255,0.1), rgba(124,58,237,0.1))'}}>
          <div className="stat-icon" style={{color: '#fff'}}>👨‍🎓</div>
          <div className="stat-info">
            <h3>{stats.totalStudents}</h3>
            <p>Students</p>
          </div>
        </div>
        <div className="card stat-card">
          <div className="stat-icon">👨‍⚕️</div>
          <div className="stat-info">
            <h3>{stats.totalDoctors}</h3>
            <p>Doctors</p>
          </div>
        </div>
        <div className="card stat-card">
          <div className="stat-icon">📅</div>
          <div className="stat-info">
            <h3>{stats.totalAppointments}</h3>
            <p>Appointments</p>
          </div>
        </div>
      </div>
      
      <div className="card">
        <h2 style={{fontSize:'1.2rem', fontWeight:700, marginBottom: 20}}>Recent Activity</h2>
        <table className="table">
          <thead>
            <tr>
              <th>Patient</th>
              <th>Doctor</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {stats.recentAppointments.map(a => (
              <tr key={a._id}>
                <td style={{fontWeight:500}}>{a.student?.name}</td>
                <td>{a.doctor?.name}</td>
                <td><span className={\`badge badge-\${a.status}\`}>{a.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
`
};

for (const [file, content] of Object.entries(files)) {
  fs.writeFileSync(path.join(srcDir, file), content);
}
console.log('UI files created successfully.');
