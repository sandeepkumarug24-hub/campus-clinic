import { useEffect, useState } from 'react';
import Layout from '../../components/Layout';
import api from '../../api/axios';

export default function DoctorDashboard() {
  const [appts, setAppts] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAppts = () => api.get('/appointments').then(r => setAppts(r.data)).finally(() => setLoading(false));
  useEffect(() => { fetchAppts(); }, []);

  const updateStatus = async (id, status, extra = {}) => {
    await api.patch(`/appointments/${id}/status`, { status, ...extra });
    fetchAppts();
  };

  const pending = appts.filter(a => a.status === 'pending');
  const today = appts.filter(a => {
    const apptDate = new Date(a.date).toDateString();
    return apptDate === new Date().toDateString() && a.status === 'approved';
  });

  return (
    <Layout title="Doctor Dashboard" subtitle="Manage your patient appointments and schedule">
      <div className="stats-grid">
        <div className="stat-card purple">
          <div className="stat-icon purple"></div>
          <div><div className="stat-value">{appts.length}</div><div className="stat-label">Total Patients</div></div>
        </div>
        <div className="stat-card yellow">
          <div className="stat-icon yellow"></div>
          <div><div className="stat-value">{pending.length}</div><div className="stat-label">Pending Review</div></div>
        </div>
        <div className="stat-card blue">
          <div className="stat-icon blue"></div>
          <div><div className="stat-value">{today.length}</div><div className="stat-label">Today's Schedule</div></div>
        </div>
        <div className="stat-card green">
          <div className="stat-icon green"></div>
          <div><div className="stat-value">{appts.filter(a => a.status === 'completed').length}</div><div className="stat-label">Completed</div></div>
        </div>
      </div>

      {pending.length > 0 && (
        <div className="card mb-6" style={{ borderColor: 'rgba(245,158,11,0.3)', background: 'rgba(245,158,11,0.03)' }}>
          <h3 style={{ fontWeight: 700, marginBottom: 16, color: 'var(--yellow)' }}> Pending Approval ({pending.length})</h3>
          <div className="flex flex-col gap-3">
            {pending.map(a => (
              <div key={a._id} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 16px', background: 'var(--bg-hover)', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}>
                <div style={{ width: 42, height: 42, borderRadius: 12, background: 'var(--accent-dim)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.3rem', flexShrink: 0 }}>‍</div>
                <div style={{ flex: 1 }}>
                  <p style={{ fontWeight: 700 }}>{a.student?.name}</p>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>
                    {new Date(a.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })} at {a.timeSlot}
                  </p>
                  {a.symptoms && <p style={{ color: 'var(--text-muted)', fontSize: '0.78rem', marginTop: 2 }}>"{a.symptoms.slice(0, 80)}"</p>}
                </div>
                <div className="flex gap-2">
                  <button className="btn btn-sm btn-green" onClick={() => updateStatus(a._id, 'approved')}> Approve</button>
                  <button className="btn btn-sm btn-red" onClick={() => { const reason = prompt('Rejection reason:'); if (reason) updateStatus(a._id, 'rejected', { rejectionReason: reason }); }}> Reject</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h3 style={{ fontWeight: 700 }}>All Appointments</h3>
        </div>
        {loading ? <div className="loading-full"><div className="spinner" /></div> :
          appts.length === 0 ? <div className="empty-state"><span></span><h3>No appointments yet</h3></div> : (
            <div className="table-wrapper">
              <table className="table">
                <thead>
                  <tr><th>Patient</th><th>Date</th><th>Time</th><th>Symptoms</th><th>Status</th><th>Action</th></tr>
                </thead>
                <tbody>
                  {appts.map(a => (
                    <tr key={a._id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div style={{ width: 32, height: 32, borderRadius: 8, background: 'var(--accent-dim)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.9rem' }}>‍</div>
                          <div>
                            <p style={{ fontWeight: 600 }}>{a.student?.name}</p>
                            <p style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>{a.student?.email}</p>
                          </div>
                        </div>
                      </td>
                      <td>{new Date(a.date).toLocaleDateString()}</td>
                      <td style={{ color: 'var(--accent)', fontWeight: 600 }}>{a.timeSlot}</td>
                      <td style={{ color: 'var(--text-secondary)', fontSize: '0.82rem', maxWidth: 160 }}>{a.symptoms?.slice(0, 60) || '—'}</td>
                      <td><span className={`badge badge-${a.status}`}>{a.status}</span></td>
                      <td>
                        {a.status === 'approved' && (
                          <button className="btn btn-sm btn-green" onClick={() => updateStatus(a._id, 'completed')}>Mark Done</button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        }
      </div>
    </Layout>
  );
}
