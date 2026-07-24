import { useEffect, useState } from 'react';
import Layout from '../../components/Layout';
import api from '../../api/axios';

export default function LabDashboard() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [editForm, setEditForm] = useState({ status: '', results: '' });

  const fetchRequests = () => {
    api.get('/lab').then(r => setRequests(r.data)).finally(() => setLoading(false));
  };
  useEffect(() => { fetchRequests(); }, []);

  const openEdit = (r) => {
    setEditing(r._id);
    setEditForm({ status: r.status, results: r.results || '' });
  };

  const saveEdit = async () => {
    try {
      await api.patch(`/lab/${editing}`, editForm);
      fetchRequests();
      setEditing(null);
    } catch (e) { alert('Failed to update lab report'); }
  };

  return (
    <Layout title="Lab Worker Dashboard" subtitle="Manage incoming lab test requests and upload results">
      <div className="stats-grid mb-6">
        <div className="stat-card blue"><div className="stat-icon blue"><svg fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{width:24, height:24}}><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"></path></svg></div><div><div className="stat-value">{requests.length}</div><div className="stat-label">Total Requests</div></div></div>
        <div className="stat-card yellow"><div className="stat-icon yellow"><svg fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{width:24, height:24}}><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg></div><div><div className="stat-value">{requests.filter(r => r.status === 'requested').length}</div><div className="stat-label">New Requests</div></div></div>
        <div className="stat-card green"><div className="stat-icon green"><svg fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{width:24, height:24}}><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg></div><div><div className="stat-value">{requests.filter(r => r.status === 'completed').length}</div><div className="stat-label">Completed Tests</div></div></div>
      </div>

      <div className="card">
        <h3 style={{ fontWeight: 700, marginBottom: 20 }}>Lab Requests</h3>
        {loading ? <div className="loading-full"><div className="spinner" /></div> :
          requests.length === 0 ? <div className="empty-state"><h3>No lab requests</h3></div> : (
            <div className="table-wrapper">
              <table className="table">
                <thead><tr><th>Patient Details</th><th>Test & Schedule</th><th>Address</th><th>Payment</th><th>Status</th><th>Results</th><th>Action</th></tr></thead>
                <tbody>
                  {requests.map(r => (
                    <tr key={r._id}>
                      <td>
                        <p style={{ fontWeight: 600 }}>{r.student?.name}</p>
                        <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{r.student?.email}</p>
                      </td>
                      <td>
                        <span style={{ fontWeight: 600, display: 'block' }}>{r.testName}</span>
                        <span style={{ color: 'var(--accent)', fontSize: '0.8rem', fontWeight: 600 }}>On: {new Date(r.scheduledDate).toLocaleDateString()}</span>
                      </td>
                      <td style={{ color: 'var(--text-secondary)', fontSize: '0.82rem', maxWidth: 160 }}>{r.address}</td>
                      <td>
                        <span style={{ fontWeight: 700 }}>₹{r.paymentAmount}</span>
                        <div style={{ marginTop: 2 }}>
                          <span className={`badge badge-${r.paymentStatus === 'paid' ? 'completed' : 'pending'}`} style={{ fontSize: '0.65rem', padding: '2px 6px' }}>{r.paymentStatus}</span>
                        </div>
                      </td>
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
                          <input className="form-input" style={{ padding: '6px 10px', fontSize: '0.82rem' }} placeholder="Enter results summary..." value={editForm.results} onChange={e => setEditForm({ ...editForm, results: e.target.value })} />
                        ) : <span style={{ color: 'var(--text-secondary)', fontSize: '0.82rem' }}>{r.results || '—'}</span>}
                      </td>
                      <td>
                        {editing === r._id ? (
                          <div className="flex gap-2">
                            <button className="btn btn-sm btn-green" onClick={saveEdit}>Save</button>
                            <button className="btn btn-sm btn-ghost" onClick={() => setEditing(null)}>Cancel</button>
                          </div>
                        ) : (
                          <button className="btn btn-sm btn-outline" onClick={() => openEdit(r)}>Update</button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
      </div>
    </Layout>
  );
}
