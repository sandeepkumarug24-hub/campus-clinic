import { useEffect, useState } from 'react';
import Layout from '../../components/Layout';
import api from '../../api/axios';

export default function AdminLabReports() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [editForm, setEditForm] = useState({ status: '', results: '' });

  useEffect(() => {
    api.get('/lab').then(r => setReports(r.data)).finally(() => setLoading(false));
  }, []);

  const openEdit = (r) => {
    setEditing(r._id);
    setEditForm({ status: r.status, results: r.results || '' });
  };

  const saveEdit = async () => {
    await api.patch(`/lab/${editing}`, editForm);
    setReports(reports.map(r => r._id === editing ? { ...r, ...editForm } : r));
    setEditing(null);
  };

  return (
    <Layout title="Lab Report Management" subtitle="Review and update patient laboratory test results">
      <div className="stats-grid" style={{ marginBottom: 28 }}>
        <div className="stat-card blue"><div className="stat-icon blue"></div><div><div className="stat-value">{reports.length}</div><div className="stat-label">Total Tests</div></div></div>
        <div className="stat-card yellow"><div className="stat-icon yellow"></div><div><div className="stat-value">{reports.filter(r => r.status !== 'completed').length}</div><div className="stat-label">Pending</div></div></div>
        <div className="stat-card green"><div className="stat-icon green"></div><div><div className="stat-value">{reports.filter(r => r.status === 'completed').length}</div><div className="stat-label">Completed</div></div></div>
      </div>

      <div className="card">
        <h3 style={{ fontWeight: 700, marginBottom: 20 }}>All Lab Reports</h3>
        {loading ? <div className="loading-full"><div className="spinner" /></div> :
          reports.length === 0 ? <div className="empty-state"><span></span><h3>No lab reports</h3><p>Reports will appear when students request tests</p></div> : (
            <div className="table-wrapper">
              <table className="table">
                <thead><tr><th>Patient</th><th>Test Name</th><th>Requested</th><th>Status</th><th>Results</th><th>Action</th></tr></thead>
                <tbody>
                  {reports.map(r => (
                    <tr key={r._id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div style={{ width: 32, height: 32, borderRadius: 8, background: 'var(--accent-dim)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>‍</div>
                          <p style={{ fontWeight: 600 }}>{r.student?.name}</p>
                        </div>
                      </td>
                      <td><span style={{ fontWeight: 600 }}> {r.testName}</span></td>
                      <td style={{ color: 'var(--text-secondary)' }}>{new Date(r.createdAt).toLocaleDateString()}</td>
                      <td>
                        {editing === r._id ? (
                          <select className="form-select" style={{ padding: '4px 10px', fontSize: '0.82rem' }} value={editForm.status} onChange={e => setEditForm({ ...editForm, status: e.target.value })}>
                            <option value="requested">Requested</option>
                            <option value="processing">Processing</option>
                            <option value="completed">Completed</option>
                          </select>
                        ) : <span className={`badge badge-${r.status}`}>{r.status}</span>}
                      </td>
                      <td style={{ maxWidth: 180 }}>
                        {editing === r._id ? (
                          <input className="form-input" style={{ padding: '6px 10px', fontSize: '0.82rem' }} placeholder="Enter results..." value={editForm.results} onChange={e => setEditForm({ ...editForm, results: e.target.value })} />
                        ) : <span style={{ color: 'var(--text-secondary)', fontSize: '0.82rem' }}>{r.results || '—'}</span>}
                      </td>
                      <td>
                        {editing === r._id ? (
                          <div className="flex gap-2">
                            <button className="btn btn-sm btn-green" onClick={saveEdit}>Save</button>
                            <button className="btn btn-sm btn-ghost" onClick={() => setEditing(null)}></button>
                          </div>
                        ) : (
                          <button className="btn btn-sm btn-ghost" onClick={() => openEdit(r)}>️ Update</button>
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
