import { useEffect, useState } from 'react';
import Layout from '../../components/Layout';
import api from '../../api/axios';

export default function AdminAvailability() {
  const [doctors, setDoctors] = useState([]);
  const [availabilities, setAvailabilities] = useState([]);
  const [form, setForm] = useState({ doctor: '', date: '', timeSlots: [] });
  const [submitting, setSubmitting] = useState(false);

  const SLOTS = ['08:00','08:30','09:00','09:30','10:00','10:30','11:00','11:30','12:00','14:00','14:30','15:00','15:30','16:00','16:30','17:00'];

  useEffect(() => {
    api.get('/admin/users?role=doctor').then(r => setDoctors(r.data));
    api.get('/admin/availability').then(r => setAvailabilities(r.data));
  }, []);

  const toggleSlot = (s) => {
    setForm(f => ({ ...f, timeSlots: f.timeSlots.includes(s) ? f.timeSlots.filter(x => x !== s) : [...f.timeSlots, s] }));
  };

  const save = async () => {
    if (!form.doctor || !form.date || form.timeSlots.length === 0) return alert('Fill all fields');
    setSubmitting(true);
    try {
      await api.post('/admin/availability', form);
      const res = await api.get('/admin/availability');
      setAvailabilities(res.data);
      setForm({ doctor: '', date: '', timeSlots: [] });
    } catch (e) { alert(e.response?.data?.message || 'Failed'); } finally { setSubmitting(false); }
  };

  const del = async (id) => {
    if (!window.confirm('Delete this availability?')) return;
    await api.delete(`/admin/availability/${id}`);
    setAvailabilities(availabilities.filter(a => a._id !== id));
  };

  return (
    <Layout title="Doctor Schedule" subtitle="Set and manage doctor availability for appointments">
      <div className="grid-2 mb-6">
        {/* Add Form */}
        <div className="card">
          <h3 style={{ fontWeight: 700, marginBottom: 20 }}>Set Availability</h3>
          <div className="form-group">
            <label className="form-label">Doctor</label>
            <select className="form-select" value={form.doctor} onChange={e => setForm({ ...form, doctor: e.target.value })}>
              <option value="">Select Doctor...</option>
              {doctors.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Date</label>
            <input type="date" className="form-input" min={new Date().toISOString().split('T')[0]} value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Time Slots ({form.timeSlots.length} selected)</label>
            <div className="time-slots mt-2">
              {SLOTS.map(s => (
                <div key={s} className={`time-slot${form.timeSlots.includes(s) ? ' selected' : ''}`} onClick={() => toggleSlot(s)}>{s}</div>
              ))}
            </div>
          </div>
          <button className="btn btn-primary w-full mt-4" disabled={submitting} onClick={save}>
            {submitting ? 'Saving...' : ' Save Availability'}
          </button>
        </div>

        {/* Existing Availabilities */}
        <div className="card">
          <h3 style={{ fontWeight: 700, marginBottom: 20 }}>Scheduled Availabilities</h3>
          {availabilities.length === 0 ? (
            <div className="empty-state"><span>️</span><h3>No schedules set</h3><p>Add doctor availability to enable appointment bookings</p></div>
          ) : (
            <div className="flex flex-col gap-3" style={{ maxHeight: 450, overflowY: 'auto' }}>
              {availabilities.map(a => (
                <div key={a._id} style={{ padding: '14px 16px', background: 'var(--bg-hover)', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}>
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <p style={{ fontWeight: 700 }}>{a.doctor?.name}</p>
                      <p style={{ color: 'var(--accent)', fontSize: '0.82rem', fontWeight: 600 }}>
                         {new Date(a.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                      </p>
                    </div>
                    <button className="btn btn-sm btn-red" onClick={() => del(a._id)}>️</button>
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {a.timeSlots.map(s => (
                      <span key={s} style={{ padding: '3px 8px', background: 'var(--accent-dim)', color: 'var(--accent)', borderRadius: 6, fontSize: '0.75rem', fontWeight: 600 }}>{s}</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
