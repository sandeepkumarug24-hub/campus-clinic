import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import api from '../../api/axios';

const STEPS = ['Select Doctor', 'Pick Date & Time', 'Describe Symptoms', 'Confirm'];

export default function BookAppointment() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [doctors, setDoctors] = useState([]);
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [date, setDate] = useState('');
  const [slots, setSlots] = useState([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [symptoms, setSymptoms] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/auth/doctors').then(r => setDoctors(r.data)).catch(console.error);
  }, []);

  const fetchSlots = async (d) => {
    setDate(d); setSelectedSlot(''); setSlots([]);
    if (!selectedDoc || !d) return;
    setSlotsLoading(true);
    try {
      const res = await api.get(`/appointments/availability?doctorId=${selectedDoc._id}&date=${d}`);
      setSlots(Array.isArray(res.data) ? res.data : []);
    } catch { setSlots([]); } finally { setSlotsLoading(false); }
  };

  const submit = async () => {
    setSubmitting(true); setError('');
    try {
      await api.post('/appointments', { doctor: selectedDoc._id, date, timeSlot: selectedSlot, symptoms });
      setStep(3);
    } catch (err) {
      setError(err.response?.data?.message || 'Booking failed. Try again.');
    } finally { setSubmitting(false); }
  };

  const today = new Date().toISOString().split('T')[0];

  return (
    <Layout title="Book Appointment" subtitle="Schedule a consultation with our medical team">
      {/* Wizard Steps */}
      <div className="wizard-steps mb-6">
        {STEPS.map((label, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', flex: i < STEPS.length - 1 ? 1 : 'none' }}>
            <div className={`wizard-step ${i === step ? 'active' : i < step ? 'done' : ''}`}>
              <div className="wizard-step-num">{i < step ? '' : i + 1}</div>
              <div className="wizard-step-label">{label}</div>
            </div>
            {i < STEPS.length - 1 && <div className={`wizard-connector${i < step ? ' done' : ''}`} />}
          </div>
        ))}
      </div>

      <div className="card">
        {/* Step 0: Select Doctor */}
        {step === 0 && (
          <div>
            <h3 style={{ fontWeight: 700, marginBottom: 6 }}>Choose your doctor</h3>
            <p className="text-muted text-sm mb-6">Select from our team of qualified medical specialists</p>
            {doctors.length === 0 ? <div className="empty-state"><span>‍️</span><h3>Loading doctors...</h3></div> : (
              <div className="doctor-grid">
                {doctors.map(d => (
                  <div key={d._id} className={`doctor-card${selectedDoc?._id === d._id ? ' selected' : ''}`} onClick={() => setSelectedDoc(d)}>
                    <div className="check"></div>
                    <div className="doctor-avatar-lg">{d.name.charAt(0)}</div>
                    <h4>{d.name}</h4>
                    <p>{d.department || d.specialization || 'General Medicine'}</p>
                  </div>
                ))}
              </div>
            )}
            <div className="flex justify-between mt-6">
              <div />
              <button className="btn btn-primary" disabled={!selectedDoc} onClick={() => setStep(1)}>
                Continue →
              </button>
            </div>
          </div>
        )}

        {/* Step 1: Date & Time */}
        {step === 1 && (
          <div>
            <h3 style={{ fontWeight: 700, marginBottom: 6 }}>Select Date & Time</h3>
            <p className="text-muted text-sm mb-6">Choose a date and available time slot with {selectedDoc?.name}</p>
            <div className="form-group">
              <label className="form-label">Appointment Date</label>
              <input type="date" className="form-input" style={{ maxWidth: 280 }} min={today} value={date} onChange={e => fetchSlots(e.target.value)} />
            </div>
            {date && (
              <div>
                <label className="form-label">Available Slots</label>
                {slotsLoading ? (
                  <div style={{ color: 'var(--text-secondary)', padding: '20px 0' }}> Loading available slots...</div>
                ) : slots.length === 0 ? (
                  <div style={{ padding: '20px', background: 'var(--red-dim)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 'var(--radius)', color: 'var(--red)' }}>
                    No slots available on this date. Please select another date.
                  </div>
                ) : (
                  <div className="time-slots mt-2">
                    {slots.map(s => (
                      <div key={s} className={`time-slot${selectedSlot === s ? ' selected' : ''}`} onClick={() => setSelectedSlot(s)}>{s}</div>
                    ))}
                  </div>
                )}
              </div>
            )}
            <div className="flex justify-between mt-6">
              <button className="btn btn-ghost" onClick={() => setStep(0)}>← Back</button>
              <button className="btn btn-primary" disabled={!date || !selectedSlot} onClick={() => setStep(2)}>Continue →</button>
            </div>
          </div>
        )}

        {/* Step 2: Symptoms */}
        {step === 2 && (
          <div>
            <h3 style={{ fontWeight: 700, marginBottom: 6 }}>Describe your symptoms</h3>
            <p className="text-muted text-sm mb-6">This helps the doctor prepare for your consultation</p>
            <div className="form-group">
              <label className="form-label">What are you experiencing?</label>
              <textarea className="form-textarea" placeholder="e.g. Fever for 2 days, headache, sore throat..." value={symptoms} onChange={e => setSymptoms(e.target.value)} style={{ minHeight: 140 }} />
            </div>
            {/* Summary */}
            <div style={{ background: 'var(--accent-dim)', border: '1px solid rgba(0,212,255,0.2)', borderRadius: 'var(--radius)', padding: '16px 20px' }}>
              <p style={{ fontWeight: 600, fontSize: '0.85rem', color: 'var(--accent)', marginBottom: 10 }}> Appointment Summary</p>
              <div className="grid-2" style={{ fontSize: '0.85rem' }}>
                <div><span className="text-muted">Doctor:</span> <strong>{selectedDoc?.name}</strong></div>
                <div><span className="text-muted">Department:</span> <strong>{selectedDoc?.department || 'General'}</strong></div>
                <div><span className="text-muted">Date:</span> <strong>{new Date(date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</strong></div>
                <div><span className="text-muted">Time Slot:</span> <strong style={{ color: 'var(--accent)' }}>{selectedSlot}</strong></div>
              </div>
            </div>
            {error && <div style={{ background: 'var(--red-dim)', border: '1px solid rgba(239,68,68,0.25)', borderRadius: 'var(--radius)', padding: '10px 14px', marginTop: 16, color: 'var(--red)', fontSize: '0.85rem' }}>️ {error}</div>}
            <div className="flex justify-between mt-6">
              <button className="btn btn-ghost" onClick={() => setStep(1)}>← Back</button>
              <button className="btn btn-primary" disabled={!symptoms || submitting} onClick={submit}>
                {submitting ? ' Booking...' : ' Confirm Appointment'}
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Success */}
        {step === 3 && (
          <div style={{ textAlign: 'center', padding: '60px 20px' }}>
            <div style={{ width: 90, height: 90, borderRadius: '50%', background: 'var(--green-dim)', border: '2px solid var(--green)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2.5rem', margin: '0 auto 24px' }}></div>
            <h2 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: 10 }}>Appointment Booked!</h2>
            <p className="text-muted" style={{ maxWidth: 360, margin: '0 auto 32px', lineHeight: 1.6 }}>
              Your appointment request has been sent to {selectedDoc?.name}. You'll receive a notification once it's confirmed.
            </p>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
              <button className="btn btn-ghost" onClick={() => navigate('/student/appointments')}>View Appointments</button>
              <button className="btn btn-primary" onClick={() => { setStep(0); setSelectedDoc(null); setDate(''); setSelectedSlot(''); setSymptoms(''); }}>Book Another</button>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}