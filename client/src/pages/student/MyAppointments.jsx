import { useEffect, useState } from 'react';
import Layout from '../../components/Layout';
import api from '../../api/axios';

export default function MyAppointments() {
  const [appts, setAppts] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/appointments').then(r => setAppts(r.data)).finally(() => setLoading(false));
  }, []);

  const filtered = filter === 'all' ? appts : appts.filter(a => a.status === filter);

  const cancel = async (id) => {
    if (!window.confirm('Cancel this appointment?')) return;
    await api.patch(`/appointments/${id}/cancel`);
    setAppts(appts.map(a => a._id === id ? { ...a, status: 'cancelled' } : a));
  };

  return (
    <Layout title="My Appointments" subtitle="Manage all your medical appointments">
      <div className="flex gap-2 mb-6" style={{ flexWrap: 'wrap' }}>
        {['all', 'pending', 'approved', 'completed', 'cancelled', 'rejected'].map(s => (
          <button key={s} className={`btn btn-sm ${filter === s ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setFilter(s)} style={{ textTransform: 'capitalize' }}>
            {s === 'all' ? 'All' : s}
          </button>
        ))}
      </div>

      <div className="card">
        {loading ? <div className="loading-full"><div className="spinner" /></div> :
          filtered.length === 0 ? (
            <div className="empty-state">
              <span></span>
              <h3>No appointments found</h3>
              <p>Try changing the filter or book a new appointment</p>
            </div>
          ) : (
            <div className="table-wrapper">
              <table className="table">
                <thead>
                  <tr>
                    <th>Doctor</th>
                    <th>Department</th>
                    <th>Date</th>
                    <th>Time Slot</th>
                    <th>Symptoms</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(a => (
                    <tr key={a._id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div style={{ width: 34, height: 34, borderRadius: 9, background: 'var(--purple-dim)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>‍️</div>
                          <span style={{ fontWeight: 600 }}>{a.doctor?.name}</span>
                        </div>
                      </td>
                      <td style={{ color: 'var(--text-secondary)' }}>{a.doctor?.department || '—'}</td>
                      <td>{new Date(a.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</td>
                      <td><span style={{ fontWeight: 600, color: 'var(--accent)' }}>{a.timeSlot}</span></td>
                      <td style={{ maxWidth: 180, color: 'var(--text-secondary)', fontSize: '0.82rem' }}>
                        {a.symptoms ? (a.symptoms.length > 60 ? a.symptoms.slice(0, 60) + '...' : a.symptoms) : '—'}
                      </td>
                      <td><span className={`badge badge-${a.status}`}>{a.status}</span></td>
                      <td>
                        {['pending', 'approved'].includes(a.status) && (
                          <button className="btn btn-sm btn-red" onClick={() => cancel(a._id)}>Cancel</button>
                        )}
                        {a.rejectionReason && (
                          <span title={a.rejectionReason} style={{ color: 'var(--red)', fontSize: '0.78rem', cursor: 'help' }}>ℹ️ Rejected</span>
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
