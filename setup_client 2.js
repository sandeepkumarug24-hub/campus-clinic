const fs = require('fs');
const path = require('path');

const clientDir = '/Users/sandeepkumar/.gemini/antigravity/scratch/campus-clinic/client';

const dirs = [
  clientDir,
  path.join(clientDir, 'src', 'components'),
  path.join(clientDir, 'src', 'pages', 'auth'),
  path.join(clientDir, 'src', 'pages', 'student'),
  path.join(clientDir, 'src', 'pages', 'doctor'),
  path.join(clientDir, 'src', 'pages', 'admin'),
  path.join(clientDir, 'src', 'context'),
  path.join(clientDir, 'src', 'api')
];

dirs.forEach(d => {
  if (!fs.existsSync(d)) fs.mkdirSync(d, { recursive: true });
});

const clientFiles = {
  'package.json': `{
  "name": "campus-clinic-client",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "axios": "^1.6.2",
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.20.1",
    "socket.io-client": "^4.6.1"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^4.2.1",
    "vite": "^5.0.8"
  }
}`,
  'vite.config.js': `import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({
  plugins: [react()],
  server: { port: 5173, proxy: { '/api': 'http://localhost:5000', '/socket.io': { target: 'http://localhost:5000', ws: true } } }
});`,
  'index.html': `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>24/7 Campus Clinic</title>
    <meta name="description" content="Campus Clinic — Book appointments, raise assistance requests, 24/7 support" />
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>`,
  'src/index.css': `
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap');

:root {
  --bg-primary: #080c18;
  --bg-secondary: #0d1226;
  --bg-card: rgba(255,255,255,0.04);
  --border: rgba(255,255,255,0.08);
  --accent-blue: #00d4ff;
  --text-primary: #f0f4ff;
  --text-secondary: #8892b0;
  --gradient-blue: linear-gradient(135deg, #00d4ff, #0096ff);
}
* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: 'Inter', sans-serif; background: var(--bg-primary); color: var(--text-primary); }
.app-layout { display: flex; min-height: 100vh; }
.main-content { flex: 1; padding: 32px; }
.btn { padding: 10px 20px; cursor: pointer; border-radius: 8px; font-weight: 600; }
.btn-primary { background: var(--gradient-blue); color: #000; border: none; }
.card { background: var(--bg-card); padding: 24px; border-radius: 12px; border: 1px solid var(--border); }
`,
  'src/main.jsx': `import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { AuthProvider } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <AuthProvider>
      <SocketProvider>
        <App />
      </SocketProvider>
    </AuthProvider>
  </BrowserRouter>
);`,
  'src/App.jsx': `import { Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/auth/Login';
import Dashboard from './pages/student/Dashboard';
import { useAuth } from './context/AuthContext';

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div>Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  return <div className="app-layout"><main className="main-content">{children}</main></div>;
};

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" />} />
      <Route path="/login" element={<Login />} />
      <Route path="/student/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
    </Routes>
  );
}`,
  'src/api/axios.js': `import axios from 'axios';
const api = axios.create({ baseURL: '/api' });
api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = \`Bearer \${token}\`;
  return config;
});
export default api;`,
  'src/context/AuthContext.jsx': `import { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/axios';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      api.get('/auth/me').then(res => setUser(res.data.user)).catch(() => localStorage.removeItem('token')).finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = (token, userData) => {
    localStorage.setItem('token', token);
    setUser(userData);
  };
  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };
  return <AuthContext.Provider value={{ user, login, logout, loading }}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);`,
  'src/context/SocketContext.jsx': `import { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext();

export function SocketProvider({ children }) {
  const { user } = useAuth();
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    if (user) {
      const newSocket = io('http://localhost:5000');
      newSocket.emit('join', user.id || user._id);
      setSocket(newSocket);
      return () => newSocket.close();
    }
  }, [user]);
  
  return <SocketContext.Provider value={socket}>{children}</SocketContext.Provider>;
}
export const useSocket = () => useContext(SocketContext);`,
  'src/pages/auth/Login.jsx': `import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/auth/login', { email, password });
      login(res.data.token, res.data.user);
      navigate('/student/dashboard');
    } catch(err) {
      alert('Login failed');
    }
  };

  return (
    <div style={{display:'flex',justifyContent:'center',alignItems:'center',height:'100vh'}}>
      <form onSubmit={handleLogin} className="card" style={{width: 400}}>
        <h2>Login</h2>
        <input style={{width:'100%', padding:8, margin:'10px 0'}} value={email} onChange={e=>setEmail(e.target.value)} placeholder="Email" />
        <input style={{width:'100%', padding:8, margin:'10px 0'}} type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Password" />
        <button type="submit" className="btn btn-primary" style={{width:'100%'}}>Login</button>
      </form>
    </div>
  );
}`,
  'src/pages/student/Dashboard.jsx': `import { useAuth } from '../../context/AuthContext';
export default function Dashboard() {
  const { user, logout } = useAuth();
  return (
    <div className="card">
      <h1>Student Dashboard</h1>
      <p>Welcome, {user?.name}</p>
      <button onClick={logout} className="btn btn-primary">Logout</button>
    </div>
  );
}`
};

for (const [file, content] of Object.entries(clientFiles)) {
  fs.writeFileSync(path.join(clientDir, file), content);
}
console.log('Client files created successfully.');
