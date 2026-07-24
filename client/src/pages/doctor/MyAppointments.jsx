import { useEffect, useState } from 'react';
import Layout from '../../components/Layout';
import api from '../../api/axios';

export default function DoctorAppointments() {
  const [appts, setAppts] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/appointments').then(r => setAppts(r.data)).finally(() => setLoading(false));
  }, []);

  const filtered = filter === 'all' ? appts : appts.filter(a => a.status === filter);

  return (
    <Layout title="Appointments" subtitle="View and manage all your scheduled appointments">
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
              <p>Try changing the filter</p>
            </div>
          ) : (
            <div className="table-wrapper">
              <table className="table">
                <thead>
                  <tr>
                    <th>Patient</th>
                    <th>Date</th>
                    <th>Time Slot</th>
                    <th>Symptoms</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(a => (
                    <tr key={a._id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div style={{ width: 34, height: 34, borderRadius: 9, background: 'var(--accent-dim)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>‍</div>
                          <div>
                            <span style={{ fontWeight: 600, display: 'block' }}>{a.student?.name}</span>
                            <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>{a.student?.email}</span>
                          </div>
                        </div>
                      </td>
                      <td>{new Date(a.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</td>
                      <td><span style={{ fontWeight: 600, color: 'var(--accent)' }}>{a.timeSlot}</span></td>
                      <td style={{ maxWidth: 180, color: 'var(--text-secondary)', fontSize: '0.82rem' }}>
                        {a.symptoms ? (a.symptoms.length > 60 ? a.symptoms.slice(0, 60) + '...' : a.symptoms) : '—'}
                      </td>
                      <td><span className={`badge badge-${a.status}`}>{a.status}</span></td>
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
