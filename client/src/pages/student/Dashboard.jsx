import { useEffect, useState } from 'react';
import Layout from '../../components/Layout';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';
import { Link } from 'react-router-dom';

export default function StudentDashboard() {
  const { user } = useAuth();
  const [appts, setAppts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/appointments').then(r => setAppts(r.data)).catch(console.error).finally(() => setLoading(false));
  }, []);

  const pending = appts.filter(a => a.status === 'pending').length;
  const approved = appts.filter(a => a.status === 'approved').length;
  const completed = appts.filter(a => a.status === 'completed').length;

  return (
    <Layout title={`Hello, ${user?.name?.split(' ')[0]}! `} subtitle="Here's your health overview for today">
      <div className="stats-grid">
        <div className="stat-card blue">
          <div className="stat-icon blue"></div>
          <div>
            <div className="stat-value">{appts.length}</div>
            <div className="stat-label">Total Appointments</div>
          </div>
        </div>
        <div className="stat-card yellow">
          <div className="stat-icon yellow"></div>
          <div>
            <div className="stat-value">{pending}</div>
            <div className="stat-label">Pending Review</div>
          </div>
        </div>
        <div className="stat-card green">
          <div className="stat-icon green"></div>
          <div>
            <div className="stat-value">{approved}</div>
            <div className="stat-label">Approved</div>
          </div>
        </div>
        <div className="stat-card purple">
          <div className="stat-icon purple"></div>
          <div>
            <div className="stat-value">{completed}</div>
            <div className="stat-label">Completed</div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card mb-6" style={{ background: 'linear-gradient(135deg, rgba(0,212,255,0.06), rgba(124,58,237,0.06))', border: '1px solid rgba(0,212,255,0.15)' }}>
        <div className="flex items-center justify-between mb-4">
          <h3 style={{ fontWeight: 700, fontSize: '1rem' }}>Quick Actions</h3>
        </div>
        <div className="flex gap-3" style={{ flexWrap: 'wrap' }}>
          <Link to="/student/book" className="btn btn-primary"> Book Appointment</Link>
          <Link to="/student/laboratory" className="btn btn-purple"> Request Lab Test</Link>
          <Link to="/student/assistance" className="btn btn-ghost"> Get Assistance</Link>
          <Link to="/telemedicine" className="btn btn-ghost"> Chat with Doctor</Link>
        </div>
      </div>

      <div className="grid-2">
        {/* Recent Appointments */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 style={{ fontWeight: 700 }}>Recent Appointments</h3>
            <Link to="/student/appointments" style={{ color: 'var(--accent)', fontSize: '0.82rem', textDecoration: 'none' }}>View all →</Link>
          </div>
          {loading ? <div className="loading-full"><div className="spinner" /></div> :
            appts.length === 0 ? (
              <div className="empty-state">
                <span></span>
                <h3>No appointments yet</h3>
                <p>Book your first appointment to get started</p>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {appts.slice(0, 4).map(a => (
                  <div key={a._id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px', background: 'var(--bg-hover)', borderRadius: 10 }}>
                    <div style={{ width: 40, height: 40, borderRadius: 10, background: 'var(--purple-dim)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', flexShrink: 0 }}>‍️</div>
                    <div style={{ flex: 1 }}>
                      <p style={{ fontWeight: 600, fontSize: '0.88rem' }}>Dr. {a.doctor?.name}</p>
                      <p style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>{new Date(a.date).toLocaleDateString()} at {a.timeSlot}</p>
                    </div>
                    <span className={`badge badge-${a.status}`}>{a.status}</span>
                  </div>
                ))}
              </div>
            )
          }
        </div>

        {/* Health Tips */}
        <div className="card">
          <h3 style={{ fontWeight: 700, marginBottom: 16 }}>Health Reminders</h3>
          <div className="flex flex-col gap-3">
            {[
              { icon: '', title: 'Stay Hydrated', desc: 'Drink 8 glasses of water daily', color: 'var(--accent-dim)' },
              { icon: '', title: 'Sleep Well', desc: '7-9 hours of quality sleep recommended', color: 'var(--purple-dim)' },
              { icon: '', title: 'Stay Active', desc: '30 mins of exercise daily', color: 'var(--green-dim)' },
              { icon: '', title: 'Eat Healthy', desc: 'Balanced diet with fruits & vegetables', color: 'var(--yellow-dim)' },
            ].map(tip => (
              <div key={tip.title} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 12px', background: tip.color, borderRadius: 10 }}>
                <span style={{ fontSize: '1.3rem' }}>{tip.icon}</span>
                <div>
                  <p style={{ fontWeight: 600, fontSize: '0.85rem' }}>{tip.title}</p>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>{tip.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
}
