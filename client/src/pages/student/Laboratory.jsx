import { useEffect, useState } from 'react';
import Layout from '../../components/Layout';
import api from '../../api/axios';

const AVAILABLE_TESTS = [
  { id: 'cbc', name: 'Complete Blood Count (CBC)', price: 450, icon: 'M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z' },
  { id: 'sugar', name: 'Fasting Blood Sugar', price: 200, icon: 'M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z' },
  { id: 'lipid', name: 'Lipid Profile', price: 800, icon: 'M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z' },
  { id: 'urine', name: 'Urine Routine', price: 150, icon: 'M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z' },
];

export default function Laboratory() {
  const [reports, setReports] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ testName: '', scheduledDate: '', address: '', paymentAmount: 0 });
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/lab').then(r => setReports(r.data)).finally(() => setLoading(false));
  }, []);

  const selectTest = (test) => {
    setForm({ ...form, testName: test.name, paymentAmount: test.price });
  };

  const submitRequest = async () => {
    if (!form.testName || !form.scheduledDate || !form.address) return alert('Fill all required fields');
    
    // Simulate payment logic
    const confirmPayment = window.confirm(`Confirm payment of ₹${form.paymentAmount} for ${form.testName}?`);
    if (!confirmPayment) return;

    setSubmitting(true);
    try {
      const payload = { ...form, paymentStatus: 'paid' };
      const res = await api.post('/lab', payload);
      setReports([res.data, ...reports]);
      setShowForm(false);
      setForm({ testName: '', scheduledDate: '', address: '', paymentAmount: 0 });
    } catch (e) {
      alert('Failed to request test');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Layout title="Laboratory Services" subtitle="Request lab tests, schedule home collection, and view results">
      <div className="flex justify-between items-center mb-6">
        <div />
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{width: 18, height: 18}}><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"></path></svg>
          New Lab Request
        </button>
      </div>

      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 650 }}>
            <div className="modal-header">
              <h3>New Lab Request</h3>
              <button className="modal-close" onClick={() => setShowForm(false)}>✕</button>
            </div>
            
            <div className="form-group">
              <label className="form-label">1. Select Test</label>
              <div className="lab-tests-grid mt-2">
                {AVAILABLE_TESTS.map(t => (
                  <div key={t.id} className={`lab-test-card ${form.testName === t.name ? 'selected' : ''}`} onClick={() => selectTest(t)}>
                    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{width: 32, height: 32, margin: '0 auto 8px', color: form.testName === t.name ? 'white' : 'var(--accent)'}}><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d={t.icon}></path></svg>
                    <p style={{ color: form.testName === t.name ? 'white' : 'inherit' }}>{t.name}</p>
                    <span style={{ fontSize: '0.8rem', fontWeight: 700, color: form.testName === t.name ? 'rgba(255,255,255,0.8)' : 'var(--text-secondary)' }}>₹{t.price}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">2. Scheduled Date (Home Collection)</label>
                <input type="date" className="form-input" min={new Date().toISOString().split('T')[0]} value={form.scheduledDate} onChange={e => setForm({ ...form, scheduledDate: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">3. Payment Amount</label>
                <div style={{ padding: '10px 14px', background: 'var(--bg-hover)', borderRadius: 'var(--radius)', border: '1px solid var(--border)', fontWeight: 700, color: 'var(--accent)' }}>
                  ₹ {form.paymentAmount.toFixed(2)}
                </div>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">4. Collection Address</label>
              <textarea className="form-textarea" style={{ minHeight: 80 }} placeholder="Enter your full hostel/home address..." value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} />
            </div>

            <div className="flex gap-3 mt-6">
              <button className="btn btn-ghost w-full" onClick={() => setShowForm(false)}>Cancel</button>
              <button className="btn btn-primary w-full" disabled={!form.testName || !form.scheduledDate || !form.address || submitting} onClick={submitRequest}>
                {submitting ? 'Processing...' : 'Pay & Schedule Test'}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="card">
        {loading ? <div className="loading-full"><div className="spinner" /></div> :
          reports.length === 0 ? (
            <div className="empty-state">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{width: 48, height: 48, color: 'var(--text-muted)', margin: '0 auto 16px'}}><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"></path></svg>
              <h3>No lab requests</h3>
              <p>Request a test to schedule a home collection.</p>
            </div>
          ) : (
            <div className="table-wrapper">
              <table className="table">
                <thead><tr><th>Test Name</th><th>Scheduled For</th><th>Address</th><th>Status</th><th>Results</th></tr></thead>
                <tbody>
                  {reports.map(r => (
                    <tr key={r._id}>
                      <td><span style={{ fontWeight: 600 }}>{r.testName}</span></td>
                      <td>{new Date(r.scheduledDate).toLocaleDateString()}</td>
                      <td style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', maxWidth: 180 }}>{r.address}</td>
                      <td>
                        <span className={`badge badge-${r.status}`}>{r.status}</span>
                        {r.assignedWorker && <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: 4 }}>Assigned: {r.assignedWorker.name}</div>}
                      </td>
                      <td style={{ maxWidth: 180 }}>
                        {r.status === 'completed' ? (
                          r.results ? <span style={{ color: 'var(--green)', fontWeight: 500, fontSize: '0.85rem' }}>{r.results}</span> : 
                          r.reportFileUrl ? <a href={r.reportFileUrl} target="_blank" rel="noreferrer" style={{ color: 'var(--accent)', textDecoration: 'underline', fontSize: '0.85rem' }}>View Report</a> : 
                          <span style={{ color: 'var(--text-secondary)' }}>Ready</span>
                        ) : <span style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>Awaiting processing</span>}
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