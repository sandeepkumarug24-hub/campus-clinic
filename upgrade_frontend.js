const fs = require('fs');
const path = require('path');
const srcDir = '/Users/sandeepkumar/.gemini/antigravity/scratch/campus-clinic/client/src';

const dirs = [
  path.join(srcDir, 'pages', 'shared'),
  path.join(srcDir, 'components')
];
dirs.forEach(d => { if (!fs.existsSync(d)) fs.mkdirSync(d, { recursive: true }); });

const files = {
  'pages/student/BookAppointment.jsx': `import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
export default function BookAppointment() {
  const [doctors, setDoctors] = useState([]);
  const [step, setStep] = useState(1);
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [date, setDate] = useState('');
  const [timeSlots, setTimeSlots] = useState([]);
  const [time, setTime] = useState('');
  const [symptoms, setSymptoms] = useState('');

  useEffect(() => {
    api.get('/auth/doctors').then(res => setDoctors(res.data)).catch(console.error);
  }, []);

  const fetchSlots = async (d) => {
    setDate(d);
    if(selectedDoc) {
      const res = await api.get(\`/appointments/availability?doctorId=\${selectedDoc._id}&date=\${d}\`);
      setTimeSlots(res.data || []);
    }
  };

  const submit = async () => {
    await api.post('/appointments', { doctor: selectedDoc._id, date, timeSlot: time, symptoms });
    setStep(4);
  };

  return (
    <div className="page-enter">
      <div className="page-header"><h1>Book Appointment</h1><p>Schedule a consultation with our specialists.</p></div>
      <div className="card">
        {step === 1 && (
          <div>
            <h3>Step 1: Select a Doctor</h3>
            <div className="stats-grid" style={{marginTop:20}}>
              {doctors.map(d => (
                <div key={d._id} className="card glass-panel" style={{cursor:'pointer', borderColor: selectedDoc?._id===d._id?'#00d4ff':'var(--border)'}} onClick={() => setSelectedDoc(d)}>
                  <div style={{fontSize:'2rem'}}>👨‍⚕️</div>
                  <h4>{d.name}</h4><p className="text-muted">{d.department}</p>
                </div>
              ))}
            </div>
            <button className="btn btn-primary mt-4" disabled={!selectedDoc} onClick={()=>setStep(2)}>Next</button>
          </div>
        )}
        {step === 2 && (
          <div>
            <h3>Step 2: Date & Time</h3>
            <input type="date" className="form-input mt-4" min={new Date().toISOString().split('T')[0]} value={date} onChange={e => fetchSlots(e.target.value)} />
            <div className="stats-grid mt-4">
              {timeSlots.map(t => (
                <button key={t} className="btn" style={{background: time===t?'#00d4ff':'var(--bg-card)', color: time===t?'#000':'#fff'}} onClick={()=>setTime(t)}>{t}</button>
              ))}
              {date && timeSlots.length===0 && <p className="text-muted">No slots available on this date.</p>}
            </div>
            <div className="flex gap-4 mt-4">
              <button className="btn" style={{background:'transparent', border:'1px solid #fff', color:'#fff'}} onClick={()=>setStep(1)}>Back</button>
              <button className="btn btn-primary" disabled={!time} onClick={()=>setStep(3)}>Next</button>
            </div>
          </div>
        )}
        {step === 3 && (
          <div>
            <h3>Step 3: Symptoms</h3>
            <textarea className="form-input mt-4" style={{minHeight:150}} placeholder="Describe your symptoms..." value={symptoms} onChange={e=>setSymptoms(e.target.value)}></textarea>
            <div className="flex gap-4 mt-4">
              <button className="btn" style={{background:'transparent', border:'1px solid #fff', color:'#fff'}} onClick={()=>setStep(2)}>Back</button>
              <button className="btn btn-primary" disabled={!symptoms} onClick={submit}>Confirm Booking</button>
            </div>
          </div>
        )}
        {step === 4 && (
          <div style={{textAlign:'center', padding:40}}>
            <div style={{fontSize:'4rem', color:'#22c55e'}}>✅</div>
            <h2>Appointment Confirmed!</h2>
            <p className="text-muted mt-4">Your appointment has been successfully requested. The doctor will review it shortly.</p>
          </div>
        )}
      </div>
    </div>
  );
}`,

  'pages/student/MedicalRecords.jsx': `import { useState, useEffect } from 'react';
import api from '../../api/axios';
export default function MedicalRecords() {
  const [records, setRecords] = useState([]);
  useEffect(() => {
    api.get('/medical').then(res => setRecords(res.data)).catch(console.error);
  }, []);
  return (
    <div className="page-enter">
      <div className="page-header"><h1>Medical Records</h1><p>Your complete electronic health history.</p></div>
      <div className="card">
        {records.length === 0 ? <p className="text-muted text-center" style={{padding:40}}>No records found.</p> : (
          <div className="timeline">
            {records.map(r => (
              <div key={r._id} style={{borderLeft:'2px solid #00d4ff', paddingLeft:20, paddingBottom:30, position:'relative'}}>
                <div style={{position:'absolute', left:-7, top:0, width:12, height:12, borderRadius:'50%', background:'#00d4ff'}}></div>
                <h3 style={{color:'#fff'}}>{new Date(r.date).toLocaleDateString()} - {r.diagnosis}</h3>
                <p className="text-muted">Dr. {r.doctor?.name}</p>
                <div style={{background:'var(--bg-secondary)', padding:15, borderRadius:8, marginTop:10}}>
                  <h4 style={{fontSize:'0.9rem', color:'#00d4ff', marginBottom:5}}>Prescriptions:</h4>
                  {r.prescriptions?.map((p,i) => <p key={i} style={{fontSize:'0.85rem'}}>💊 {p.medicine} - {p.dosage} ({p.instructions})</p>)}
                  {r.notes && <p className="mt-4" style={{fontSize:'0.85rem'}}><strong>Notes:</strong> {r.notes}</p>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}`,

  'pages/student/Laboratory.jsx': `import { useState, useEffect } from 'react';
import api from '../../api/axios';
export default function Laboratory() {
  const [reports, setReports] = useState([]);
  const [testName, setTestName] = useState('');
  useEffect(() => {
    api.get('/lab').then(res => setReports(res.data)).catch(console.error);
  }, []);
  const reqTest = async () => {
    const res = await api.post('/lab', { testName });
    setReports([res.data, ...reports]);
    setTestName('');
  };
  return (
    <div className="page-enter">
      <div className="page-header"><h1>Laboratory</h1><p>Request lab tests and download your results.</p></div>
      <div className="stats-grid">
        <div className="card">
          <h3>Request New Test</h3>
          <input className="form-input mt-4" placeholder="e.g. Complete Blood Count (CBC)" value={testName} onChange={e=>setTestName(e.target.value)} />
          <button className="btn btn-primary mt-4 w-full" disabled={!testName} onClick={reqTest}>Submit Request</button>
        </div>
        <div className="card" style={{gridColumn:'span 2'}}>
          <h3>Your Reports</h3>
          <table className="table mt-4">
            <thead><tr><th>Test</th><th>Date</th><th>Status</th><th>Results</th></tr></thead>
            <tbody>
              {reports.map(r => (
                <tr key={r._id}>
                  <td>{r.testName}</td>
                  <td>{new Date(r.createdAt).toLocaleDateString()}</td>
                  <td><span className={\`badge badge-\${r.status==='completed'?'approved':'pending'}\`}>{r.status}</span></td>
                  <td>{r.status==='completed' ? <a href="#" style={{color:'#00d4ff'}}>Download PDF</a> : '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}`,

  'pages/shared/Profile.jsx': `import { useAuth } from '../../context/AuthContext';
export default function Profile() {
  const { user } = useAuth();
  return (
    <div className="page-enter">
      <div className="page-header"><h1>User Profile</h1><p>Manage your account settings.</p></div>
      <div className="card" style={{display:'flex', gap:30}}>
        <div style={{width:120, height:120, borderRadius:'50%', background:'var(--gradient-purple)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'3rem', color:'#fff'}}>
          {user?.name.charAt(0)}
        </div>
        <div>
          <h2>{user?.name}</h2>
          <p className="text-muted">{user?.email}</p>
          <p className="badge badge-approved mt-4">{user?.role}</p>
          
          <div className="grid-2 mt-8">
            <div>
              <p className="text-muted" style={{fontSize:'0.75rem', textTransform:'uppercase'}}>Phone Number</p>
              <p>{user?.phone || 'Not provided'}</p>
            </div>
            {user?.role === 'student' && (
              <div>
                <p className="text-muted" style={{fontSize:'0.75rem', textTransform:'uppercase'}}>Student ID</p>
                <p>{user?.studentId || 'N/A'}</p>
              </div>
            )}
            {user?.role === 'doctor' && (
              <div>
                <p className="text-muted" style={{fontSize:'0.75rem', textTransform:'uppercase'}}>Specialization</p>
                <p>{user?.department || 'N/A'}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}`,

  'pages/shared/Telemedicine.jsx': `import { useEffect, useRef, useState } from 'react';
import { useSocket } from '../../context/SocketContext';
import { useAuth } from '../../context/AuthContext';

export default function Telemedicine() {
  const socket = useSocket();
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [msg, setMsg] = useState('');
  
  // A placeholder doctor/student ID for testing (in a real app, you'd select from a list or current appointment)
  const peerId = 'SOME_HARDCODED_OR_DYNAMIC_ID'; 

  useEffect(() => {
    if(!socket) return;
    socket.on('receive_message', (data) => {
      setMessages(prev => [...prev, data]);
    });
    return () => socket.off('receive_message');
  }, [socket]);

  const sendMsg = (e) => {
    e.preventDefault();
    const data = { sender: user._id, receiver: peerId, text: msg };
    socket.emit('send_message', data);
    setMessages(prev => [...prev, data]);
    setMsg('');
  };

  return (
    <div className="page-enter flex gap-4" style={{height:'calc(100vh - 150px)'}}>
      <div className="card flex-1 flex" style={{flexDirection:'column'}}>
        <h3 style={{borderBottom:'1px solid var(--border)', paddingBottom:15, marginBottom:15}}>Video Consultation</h3>
        <div style={{flex:1, background:'#000', borderRadius:12, display:'flex', alignItems:'center', justifyContent:'center'}}>
          <p className="text-muted">📹 WebRTC Video Stream placeholder</p>
          {/* Note: In a production app, use navigator.mediaDevices.getUserMedia() and RTCPeerConnection here */}
        </div>
        <div className="flex justify-center gap-4 mt-4">
          <button className="btn" style={{background:'#ef4444', color:'#fff', borderRadius:'50%', width:50, height:50}}>📞</button>
          <button className="btn" style={{background:'var(--bg-secondary)', color:'#fff', borderRadius:'50%', width:50, height:50}}>🎤</button>
          <button className="btn" style={{background:'var(--bg-secondary)', color:'#fff', borderRadius:'50%', width:50, height:50}}>📹</button>
        </div>
      </div>
      <div className="card flex" style={{flexDirection:'column', width:350}}>
        <h3 style={{borderBottom:'1px solid var(--border)', paddingBottom:15, marginBottom:15}}>Live Chat</h3>
        <div style={{flex:1, overflowY:'auto', display:'flex', flexDirection:'column', gap:10}}>
          {messages.map((m, i) => (
            <div key={i} style={{alignSelf: m.sender === user._id ? 'flex-end' : 'flex-start', background: m.sender === user._id ? '#00d4ff' : 'var(--bg-secondary)', color: m.sender === user._id ? '#000' : '#fff', padding:'8px 12px', borderRadius:16, maxWidth:'80%', fontSize:'0.9rem'}}>
              {m.text}
            </div>
          ))}
          {messages.length === 0 && <p className="text-muted text-center mt-8">Say hi! 👋</p>}
        </div>
        <form onSubmit={sendMsg} className="flex gap-2 mt-4">
          <input className="form-input" style={{marginBottom:0}} value={msg} onChange={e=>setMsg(e.target.value)} placeholder="Type a message..." />
          <button type="submit" className="btn btn-primary" style={{padding:'0 15px'}}>➤</button>
        </form>
      </div>
    </div>
  );
}`
};

for (const [file, content] of Object.entries(files)) {
  fs.writeFileSync(path.join(srcDir, file), content);
}

// UPDATE App.jsx to include the new routes
let appJsx = fs.readFileSync(path.join(srcDir, 'App.jsx'), 'utf8');
appJsx = appJsx.replace("import AdminDashboard from './pages/admin/Dashboard';", 
`import AdminDashboard from './pages/admin/Dashboard';
import BookAppointment from './pages/student/BookAppointment';
import MedicalRecords from './pages/student/MedicalRecords';
import Laboratory from './pages/student/Laboratory';
import Profile from './pages/shared/Profile';
import Telemedicine from './pages/shared/Telemedicine';`);

appJsx = appJsx.replace('<Route path="/student/dashboard" element={<ProtectedRoute role="student"><StudentDashboard /></ProtectedRoute>} />',
`<Route path="/student/dashboard" element={<ProtectedRoute role="student"><StudentDashboard /></ProtectedRoute>} />
      <Route path="/student/book" element={<ProtectedRoute role="student"><BookAppointment /></ProtectedRoute>} />
      <Route path="/student/records" element={<ProtectedRoute role="student"><MedicalRecords /></ProtectedRoute>} />
      <Route path="/student/laboratory" element={<ProtectedRoute role="student"><Laboratory /></ProtectedRoute>} />
      <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
      <Route path="/telemedicine" element={<ProtectedRoute><Telemedicine /></ProtectedRoute>} />`);
fs.writeFileSync(path.join(srcDir, 'App.jsx'), appJsx);

// UPDATE Navbar.jsx to link to the new routes
let navJsx = fs.readFileSync(path.join(srcDir, 'components/Navbar.jsx'), 'utf8');
navJsx = navJsx.replace('<Link to="/student/dashboard">Book Appointment</Link>',
`<Link to="/student/book">Book Appointment</Link>
            <Link to="/student/records">Medical Records</Link>
            <Link to="/student/laboratory">Laboratory</Link>
            <Link to="/telemedicine">Telemedicine (Chat/Video)</Link>`);
navJsx = navJsx.replace('<Link to="/doctor/dashboard">Dashboard</Link>',
`<Link to="/doctor/dashboard">Dashboard</Link>
          <Link to="/telemedicine">Telemedicine (Chat/Video)</Link>`);
navJsx = navJsx.replace("<span style={{color: '#fff', fontWeight: 600}}>{user?.name}</span>",
`<Link to="/profile" style={{color: '#fff', fontWeight: 600, textDecoration:'none'}}>{user?.name}</Link>`);
fs.writeFileSync(path.join(srcDir, 'components/Navbar.jsx'), navJsx);

console.log('Frontend upgraded successfully.');
