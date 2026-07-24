import { useEffect, useState } from 'react';
import Layout from '../../components/Layout';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/dashboard').then(r => setStats(r.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <Layout title="Admin Dashboard"><div className="loading-full"><div className="spinner" /></div></Layout>;

  return (
    <Layout title="Admin Dashboard" subtitle="Complete system overview and management">
      <div className="stats-grid">
        {[
          { label: 'Total Students', value: stats?.totalStudents, icon: '‍', color: 'blue' },
          { label: 'Total Doctors', value: stats?.totalDoctors, icon: '‍️', color: 'green' },
          { label: 'Total Appointments', value: stats?.totalAppointments, icon: '', color: 'purple' },
          { label: 'Pending Appointments', value: stats?.pendingAppointments, icon: '', color: 'yellow' },
          { label: 'Open Requests', value: stats?.openRequests, icon: '', color: 'red' },
          { label: 'Resolved Requests', value: stats?.resolvedRequests, icon: '', color: 'green' },
        ].map(s => (
          <div key={s.label} className={`stat-card ${s.color}`}>
            <div className={`stat-icon ${s.color}`}>{s.icon}</div>
            <div><div className="stat-value">{s.value ?? 0}</div><div className="stat-label">{s.label}</div></div>
          </div>
        ))}
      </div>

      <div className="grid-2">
        {/* Appointment Status Breakdown */}
        <div className="card">
          <h3 style={{ fontWeight: 700, marginBottom: 20 }}>Appointment Status Breakdown</h3>
          {stats?.statusBreakdown?.map(s => {
            const total = stats.totalAppointments || 1;
            const pct = Math.round((s.count / total) * 100);
            const colors = { pending: 'var(--yellow)', approved: 'var(--green)', rejected: 'var(--red)', completed: 'var(--accent)', cancelled: '#6b7280' };
            return (
              <div key={s._id} style={{ marginBottom: 14 }}>
                <div className="flex items-center justify-between mb-1">
                  <span style={{ fontSize: '0.82rem', fontWeight: 600, textTransform: 'capitalize' }}>{s._id}</span>
                  <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{s.count} ({pct}%)</span>
                </div>
                <div style={{ height: 6, borderRadius: 6, background: 'var(--border)' }}>
                  <div style={{ height: '100%', borderRadius: 6, background: colors[s._id] || 'var(--accent)', width: `${pct}%`, transition: 'width 1s ease' }} />
                </div>
              </div>
            );
          })}
        </div>

        {/* Recent Activity */}
        <div className="card">
          <h3 style={{ fontWeight: 700, marginBottom: 16 }}>Recent Appointments</h3>
          {stats?.recentAppointments?.length === 0 ? (
            <div className="empty-state"><span></span><h3>No recent activity</h3></div>
          ) : (
            <div className="flex flex-col gap-3">
              {stats?.recentAppointments?.map(a => (
                <div key={a._id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 12px', background: 'var(--bg-hover)', borderRadius: 10 }}>
                  <div style={{ width: 36, height: 36, borderRadius: 9, background: 'var(--accent-dim)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem', flexShrink: 0 }}>‍</div>
                  <div style={{ flex: 1 }}>
                    <p style={{ fontWeight: 600, fontSize: '0.85rem' }}>{a.student?.name}</p>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>→ {a.doctor?.name}</p>
                  </div>
                  <span className={`badge badge-${a.status}`}>{a.status}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
