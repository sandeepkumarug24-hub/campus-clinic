import { useEffect, useState } from 'react';
import Layout from '../../components/Layout';
import api from '../../api/axios';

export default function DoctorMedicalRecords() {
  const [records, setRecords] = useState([]);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ student: '', diagnosis: '', notes: '', prescriptions: [] });
  const [submitting, setSubmitting] = useState(false);
  const [med, setMed] = useState({ medicine: '', dosage: '', instructions: '' });

  useEffect(() => {
    api.get('/medical').then(r => setRecords(r.data)).finally(() => setLoading(false));
    api.get('/appointments').then(r => {
      const unique = []; const seen = new Set();
      r.data.forEach(a => {
        if (a.student && !seen.has(a.student._id)) { seen.add(a.student._id); unique.push(a.student); }
      });
      setPatients(unique);
    });
  }, []);

  const addMed = () => {
    if (!med.medicine) return;
    setForm({ ...form, prescriptions: [...form.prescriptions, med] });
    setMed({ medicine: '', dosage: '', instructions: '' });
  };

  const submit = async () => {
    if (!form.student || !form.diagnosis) return;
    setSubmitting(true);
    try {
      const res = await api.post('/medical', form);
      setRecords([res.data, ...records]);
      setShowModal(false);
      setForm({ student: '', diagnosis: '', notes: '', prescriptions: [] });
    } catch (e) { alert('Failed to save record'); } finally { setSubmitting(false); }
  };

  return (
    <Layout title="Medical Records" subtitle="Manage and add health records for your patients">
      <div className="flex justify-between items-center mb-6">
        <div />
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Add Record</button>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header"><h3> Add Medical Record</h3><button className="modal-close" onClick={() => setShowModal(false)}></button></div>
            
            <div className="form-group">
              <label className="form-label">Patient</label>
              <select className="form-select" value={form.student} onChange={e => setForm({ ...form, student: e.target.value })}>
                <option value="">Select Patient...</option>
                {patients.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Diagnosis</label>
              <input className="form-input" placeholder="Primary diagnosis" value={form.diagnosis} onChange={e => setForm({ ...form, diagnosis: e.target.value })} />
            </div>
            
            <div className="form-group">
              <label className="form-label">Prescriptions</label>
              <div style={{ background: 'var(--bg-hover)', padding: 12, borderRadius: 10, border: '1px solid var(--border)' }}>
                {form.prescriptions.map((p, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--border)' }}>
                    <span> {p.medicine} ({p.dosage})</span>
                    <button className="btn btn-sm btn-ghost" style={{ padding: '2px 8px', color: 'var(--red)' }} onClick={() => setForm({ ...form, prescriptions: form.prescriptions.filter((_, idx) => idx !== i) })}></button>
                  </div>
                ))}
                <div className="flex gap-2 mt-2" style={{ flexWrap: 'wrap' }}>
                  <input className="form-input" style={{ flex: 1, minWidth: 120, padding: 8 }} placeholder="Medicine" value={med.medicine} onChange={e => setMed({ ...med, medicine: e.target.value })} />
                  <input className="form-input" style={{ width: 100, padding: 8 }} placeholder="Dosage" value={med.dosage} onChange={e => setMed({ ...med, dosage: e.target.value })} />
                  <input className="form-input" style={{ width: 120, padding: 8 }} placeholder="Instructions" value={med.instructions} onChange={e => setMed({ ...med, instructions: e.target.value })} />
                  <button className="btn btn-purple" style={{ padding: '8px 12px' }} onClick={addMed}>Add</button>
                </div>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Clinical Notes</label>
              <textarea className="form-textarea" placeholder="Detailed consultation notes..." value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} />
            </div>

            <div className="flex gap-3">
              <button className="btn btn-ghost w-full" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary w-full" disabled={!form.student || !form.diagnosis || submitting} onClick={submit}>{submitting ? 'Saving...' : 'Save Record'}</button>
            </div>
          </div>
        </div>
      )}

      <div className="card">
        {loading ? <div className="loading-full"><div className="spinner" /></div> :
          records.length === 0 ? <div className="empty-state"><span></span><h3>No records found</h3></div> : (
            <div className="timeline">
              {records.map(r => (
                <div key={r._id} className="timeline-item">
                  <div className="timeline-dot" />
                  <div className="timeline-date">{new Date(r.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</div>
                  <div className="timeline-card">
                    <h3 style={{ fontWeight: 700, fontSize: '1.05rem', marginBottom: 4 }}>{r.diagnosis}</h3>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: 12 }}>Patient: <strong style={{ color: 'var(--text-primary)' }}>{r.student?.name}</strong></p>
                    {r.prescriptions?.length > 0 && (
                      <div style={{ marginBottom: 14 }}>
                        <p style={{ fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--accent)', marginBottom: 8 }}> Prescriptions</p>
                        {r.prescriptions.map((p, i) => (
                          <div key={i} style={{ padding: '6px 12px', background: 'rgba(255,255,255,0.03)', borderRadius: 6, border: '1px solid var(--border)', marginBottom: 4, fontSize: '0.85rem' }}>
                            <strong>{p.medicine}</strong> {p.dosage && `— ${p.dosage}`}
                            {p.instructions && <div style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>{p.instructions}</div>}
                          </div>
                        ))}
                      </div>
                    )}
                    {r.notes && (
                      <div style={{ padding: '10px 14px', background: 'rgba(255,255,255,0.02)', borderLeft: '3px solid var(--accent)', borderRadius: '0 8px 8px 0' }}>
                        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>{r.notes}</p>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
      </div>
    </Layout>
  );
}
