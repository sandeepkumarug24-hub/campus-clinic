import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const quickFill = (role) => {
    const creds = {
      student: { email: 'student@campus-clinic.com', password: 'student123' },
      doctor: { email: 'doctor@campus-clinic.com', password: 'doctor123' },
      admin: { email: 'admin@campus-clinic.com', password: 'admin123' },
    };
    setEmail(creds[role].email);
    setPassword(creds[role].password);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/auth/login', { email, password });
      login(res.data.token, res.data.user);
      navigate(`/${res.data.user.role}/dashboard`);
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      {/* Left side removed as requested */}

      <div className="auth-right">
        <div className="auth-form-box">
          <div className="auth-heading">
            <h2>Welcome back </h2>
            <p>Sign in to continue to Campus Clinic</p>
          </div>

          <div className="quick-login">
            <button type="button" className="quick-btn" onClick={() => { setEmail('student@campus-clinic.com'); setPassword('student123'); }}>
              <p>Student</p><small>student123</small>
            </button>
            <button type="button" className="quick-btn" onClick={() => { setEmail('doctor@campus-clinic.com'); setPassword('doctor123'); }}>
              <p>Doctor</p><small>doctor123</small>
            </button>
            <button type="button" className="quick-btn" onClick={() => { setEmail('admin@campus-clinic.com'); setPassword('admin123'); }}>
              <p>Admin</p><small>admin123</small>
            </button>
            <button type="button" className="quick-btn" style={{ gridColumn: '1 / -1' }} onClick={() => { setEmail('lab@campus-clinic.com'); setPassword('lab123'); }}>
              <p>Lab Worker</p><small>lab123</small>
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input type="email" className="form-input" placeholder="you@campus-clinic.com" value={email} onChange={e => setEmail(e.target.value)} required />
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <input type="password" className="form-input" placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} required />
            </div>

            {error && (
              <div style={{ background: 'var(--red-dim)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 'var(--radius)', padding: '10px 14px', marginBottom: 16, fontSize: '0.85rem', color: 'var(--red)' }}>
                ️ {error}
              </div>
            )}

            <button type="submit" className="btn btn-primary w-full btn-lg" disabled={loading}>
              {loading ? ' Signing in...' : '→ Sign In'}
            </button>
          </form>

          <div className="divider" />
          <p style={{ textAlign: 'center', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            Don't have an account?{' '}
            <Link to="/register" style={{ color: 'var(--accent)', fontWeight: 600, textDecoration: 'none' }}>Create Account</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
