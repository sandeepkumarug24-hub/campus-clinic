import { useEffect, useState } from 'react';
import Layout from '../../components/Layout';
import api from '../../api/axios';

export default function MedicalRecords() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/medical').then(r => setRecords(r.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <Layout title="Medical Records"><div className="loading-full"><div className="spinner" /></div></Layout>;

  return (
    <Layout title="Medical Records" subtitle="Your complete electronic health history">
      <div className="grid-2" style={{ marginBottom: 24 }}>
        <div className="stat-card blue">
          <div className="stat-icon blue"></div>
          <div><div className="stat-value">{records.length}</div><div className="stat-label">Total Records</div></div>
        </div>
        <div className="stat-card green">
          <div className="stat-icon green"></div>
          <div>
            <div className="stat-value">{records.reduce((acc, r) => acc + (r.prescriptions?.length || 0), 0)}</div>
            <div className="stat-label">Total Prescriptions</div>
          </div>
        </div>
      </div>

      {records.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <span></span>
            <h3>No Medical Records</h3>
            <p>Your health records will appear here after doctor consultations</p>
          </div>
        </div>
      ) : (
        <div className="timeline">
          {records.map(r => (
            <div key={r._id} className="timeline-item">
              <div className="timeline-dot" />
              <div className="timeline-date">
                {new Date(r.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              </div>
              <div className="timeline-card">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 style={{ fontWeight: 700, fontSize: '1.05rem' }}>{r.diagnosis}</h3>
                    <p className="text-muted text-sm mt-2">Consulted with <strong style={{ color: 'var(--text-primary)' }}>{r.doctor?.name}</strong></p>
                  </div>
                  <span className="badge badge-completed">Completed</span>
                </div>

                {r.prescriptions?.length > 0 && (
                  <div style={{ marginBottom: 14 }}>
                    <p style={{ fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--accent)', marginBottom: 8 }}> Prescriptions</p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      {r.prescriptions.map((p, i) => (
                        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 12px', background: 'rgba(255,255,255,0.03)', borderRadius: 8, border: '1px solid var(--border)' }}>
                          <span style={{ fontSize: '1rem' }}></span>
                          <div>
                            <span style={{ fontWeight: 600, fontSize: '0.85rem' }}>{p.medicine}</span>
                            {p.dosage && <span style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}> — {p.dosage}</span>}
                            {p.instructions && <p style={{ color: 'var(--text-secondary)', fontSize: '0.75rem', marginTop: 2 }}>{p.instructions}</p>}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {r.notes && (
                  <div style={{ padding: '10px 14px', background: 'rgba(255,255,255,0.02)', borderLeft: '3px solid var(--accent)', borderRadius: '0 8px 8px 0' }}>
                    <p style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--accent)', marginBottom: 4 }}> Doctor's Notes</p>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>{r.notes}</p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </Layout>
  );
}