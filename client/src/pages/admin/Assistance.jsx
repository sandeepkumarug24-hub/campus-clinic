import { useEffect, useState } from 'react';
import Layout from '../../components/Layout';
import api from '../../api/axios';

export default function AdminAssistance() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [editForm, setEditForm] = useState({ status: '', response: '' });

  useEffect(() => {
    api.get('/assistance').then(r => setRequests(r.data)).finally(() => setLoading(false));
  }, []);

  const openEdit = (r) => {
    setEditing(r._id);
    setEditForm({ status: r.status, response: r.response || '' });
  };

  const save = async () => {
    await api.patch(`/assistance/${editing}`, editForm);
    setRequests(requests.map(r => r._id === editing ? { ...r, ...editForm } : r));
    setEditing(null);
  };

  return (
    <Layout title="Assistance Requests" subtitle="Manage student assistance and support requests">
      <div className="stats-grid mb-6">
        <div className="stat-card red"><div className="stat-icon red"></div><div><div className="stat-value">{requests.filter(r => r.status === 'open').length}</div><div className="stat-label">Open</div></div></div>
        <div className="stat-card purple"><div className="stat-icon purple">️</div><div><div className="stat-value">{requests.filter(r => r.status === 'in-progress').length}</div><div className="stat-label">In Progress</div></div></div>
        <div className="stat-card green"><div className="stat-icon green"></div><div><div className="stat-value">{requests.filter(r => r.status === 'resolved').length}</div><div className="stat-label">Resolved</div></div></div>
      </div>

      <div className="card">
        <h3 style={{ fontWeight: 700, marginBottom: 20 }}>All Requests</h3>
        {loading ? <div className="loading-full"><div className="spinner" /></div> :
          requests.length === 0 ? <div className="empty-state"><span></span><h3>No requests</h3></div> : (
            <div className="flex flex-col gap-4">
              {requests.map(r => (
                <div key={r._id} style={{ padding: '18px 20px', background: 'var(--bg-hover)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)' }}>
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <h4 style={{ fontWeight: 700, marginBottom: 4 }}>{r.subject}</h4>
                      <div className="flex gap-2">
                        <span className={`badge badge-${r.priority}`}>{r.priority}</span>
                        <span className={`badge badge-${r.status}`}>{r.status}</span>
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <p style={{ fontWeight: 600, fontSize: '0.85rem' }}>{r.student?.name}</p>
                      <p style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>{new Date(r.createdAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', lineHeight: 1.6, marginBottom: 12 }}>{r.description}</p>
                  {editing === r._id ? (
                    <div>
                      <div className="form-group">
                        <label className="form-label">Update Status</label>
                        <select className="form-select" value={editForm.status} onChange={e => setEditForm({ ...editForm, status: e.target.value })}>
                          <option value="open">Open</option>
                          <option value="in-progress">In Progress</option>
                          <option value="resolved">Resolved</option>
                          <option value="closed">Closed</option>
                        </select>
                      </div>
                      <div className="form-group">
                        <label className="form-label">Response to Student</label>
                        <textarea className="form-textarea" style={{ minHeight: 80 }} placeholder="Write your response..." value={editForm.response} onChange={e => setEditForm({ ...editForm, response: e.target.value })} />
                      </div>
                      <div className="flex gap-3">
                        <button className="btn btn-ghost btn-sm" onClick={() => setEditing(null)}>Cancel</button>
                        <button className="btn btn-primary btn-sm" onClick={save}>Save Response</button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between">
                      {r.response && (
                        <div style={{ flex: 1, padding: '8px 12px', background: 'var(--green-dim)', borderRadius: 8, borderLeft: '3px solid var(--green)', marginRight: 12, fontSize: '0.82rem' }}>
                          <strong style={{ color: 'var(--green)' }}>Response: </strong>{r.response}
                        </div>
                      )}
                      <button className="btn btn-sm btn-ghost" onClick={() => openEdit(r)}>️ Respond</button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )
        }
      </div>
    </Layout>
  );
}
