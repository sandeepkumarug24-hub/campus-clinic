import { useEffect, useState } from 'react';
import Layout from '../../components/Layout';
import api from '../../api/axios';

export default function AdminAppointments() {
  const [appts, setAppts] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  const fetchAppts = () => api.get('/appointments').then(r => setAppts(r.data)).finally(() => setLoading(false));
  useEffect(() => { fetchAppts(); }, []);

  const filtered = filter === 'all' ? appts : appts.filter(a => a.status === filter);

  return (
    <Layout title="All Appointments" subtitle="System-wide appointment tracking and management">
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
                    <th>Doctor</th>
                    <th>Date & Time</th>
                    <th>Symptoms</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(a => (
                    <tr key={a._id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div style={{ width: 32, height: 32, borderRadius: 8, background: 'var(--accent-dim)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>‍</div>
                          <span style={{ fontWeight: 600 }}>{a.student?.name}</span>
                        </div>
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div style={{ width: 32, height: 32, borderRadius: 8, background: 'var(--purple-dim)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>‍️</div>
                          <span style={{ fontWeight: 600 }}>{a.doctor?.name}</span>
                        </div>
                      </td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{new Date(a.date).toLocaleDateString()}</div>
                        <div style={{ color: 'var(--accent)', fontSize: '0.8rem', fontWeight: 600 }}>{a.timeSlot}</div>
                      </td>
                      <td style={{ maxWidth: 180, color: 'var(--text-secondary)', fontSize: '0.82rem' }}>
                        {a.symptoms ? (a.symptoms.length > 50 ? a.symptoms.slice(0, 50) + '...' : a.symptoms) : '—'}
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
