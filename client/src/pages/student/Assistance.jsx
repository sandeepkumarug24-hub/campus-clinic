import { useEffect, useState } from 'react';
import Layout from '../../components/Layout';
import api from '../../api/axios';

export default function StudentAssistance() {
  const [requests, setRequests] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ subject: '', description: '', priority: 'medium' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => { api.get('/assistance').then(r => setRequests(r.data)); }, []);

  const submit = async () => {
    setSubmitting(true);
    try {
      const res = await api.post('/assistance', form);
      setRequests([res.data, ...requests]);
      setShowForm(false);
      setForm({ subject: '', description: '', priority: 'medium' });
    } catch { alert('Failed to submit'); } finally { setSubmitting(false); }
  };

  return (
    <Layout title="Assistance Requests" subtitle="Get help from our medical support team">
      <div className="flex justify-between items-center mb-6">
        <div />
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>+ New Request</button>
      </div>

      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3> New Assistance Request</h3>
              <button className="modal-close" onClick={() => setShowForm(false)}></button>
            </div>
            <div className="form-group">
              <label className="form-label">Subject</label>
              <input className="form-input" placeholder="Brief description of your issue" value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Priority</label>
              <select className="form-select" value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea className="form-textarea" placeholder="Provide more details about your issue..." value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
            </div>
            <div className="flex gap-3">
              <button className="btn btn-ghost w-full" onClick={() => setShowForm(false)}>Cancel</button>
              <button className="btn btn-primary w-full" disabled={!form.subject || !form.description || submitting} onClick={submit}>
                {submitting ? 'Submitting...' : 'Submit Request'}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="card">
        {requests.length === 0 ? (
          <div className="empty-state"><span></span><h3>No assistance requests</h3><p>Submit a request if you need medical support</p></div>
        ) : (
          <div className="flex flex-col gap-3">
            {requests.map(r => (
              <div key={r._id} style={{ padding: '16px 18px', background: 'var(--bg-hover)', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}>
                <div className="flex items-center justify-between mb-2">
                  <h4 style={{ fontWeight: 700 }}>{r.subject}</h4>
                  <div className="flex gap-2">
                    <span className={`badge badge-${r.priority}`}>{r.priority}</span>
                    <span className={`badge badge-${r.status.replace('-', '-')}`}>{r.status}</span>
                  </div>
                </div>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: 8 }}>{r.description}</p>
                {r.response && (
                  <div style={{ padding: '10px 14px', background: 'var(--green-dim)', borderRadius: 8, borderLeft: '3px solid var(--green)' }}>
                    <p style={{ fontSize: '0.75rem', color: 'var(--green)', fontWeight: 700, marginBottom: 4 }}>Admin Response:</p>
                    <p style={{ fontSize: '0.85rem' }}>{r.response}</p>
                  </div>
                )}
                <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 8 }}>{new Date(r.createdAt).toLocaleString()}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
