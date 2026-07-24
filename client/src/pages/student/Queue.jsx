import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import api from '../../api/axios';
import { useSocket } from '../../context/SocketContext';

export default function StudentQueue() {
  const [doctors, setDoctors] = useState([]);
  const [status, setStatus] = useState(null); // the active queue request if any
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { socket } = useSocket();

  useEffect(() => {
    // fetch doctors
    api.get('/auth/doctors').then(r => setDoctors(r.data));
    // fetch current queue status
    fetchQueueStatus();
  }, []);

  useEffect(() => {
    if (!socket) return;
    const handleUpdate = (req) => {
      // If this is our request and it just got accepted
      if (status && req._id === status._id && req.status === 'accepted') {
        setStatus(req);
        // Automatically jump into telemedicine
        setTimeout(() => navigate('/telemedicine'), 1500);
      }
    };
    socket.on('queue_updated', handleUpdate);
    return () => socket.off('queue_updated', handleUpdate);
  }, [socket, status, navigate]);

  const fetchQueueStatus = () => {
    api.get('/queue').then(r => {
      if (r.data.length > 0) setStatus(r.data[0]);
    }).finally(() => setLoading(false));
  };

  const joinQueue = async (doctorId = null) => {
    try {
      const res = await api.post('/queue', { requestedDoctor: doctorId });
      setStatus(res.data);
    } catch (e) {
      alert(e.response?.data?.message || 'Error joining queue');
    }
  };

  return (
    <Layout title="Immediate Counseling" subtitle="Connect with a doctor right now without scheduling">
      <div className="card text-center mb-6" style={{ padding: '40px 20px' }}>
        {loading ? <div className="spinner" style={{ margin: 'auto' }} /> : 
         status ? (
          <div>
            {status.status === 'waiting' ? (
              <>
                <div className="spinner" style={{ margin: '0 auto 20px', width: 60, height: 60, borderWidth: 4 }} />
                <h2 style={{ fontSize: '1.5rem', marginBottom: 8 }}>Waiting for a Doctor...</h2>
                <p style={{ color: 'var(--text-secondary)' }}>You are currently in the live queue. Please wait here; you will be automatically redirected to the consultation room once a doctor accepts your request.</p>
              </>
            ) : status.status === 'accepted' ? (
              <>
                <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'var(--green)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', fontSize: '2rem' }}>✓</div>
                <h2 style={{ fontSize: '1.5rem', marginBottom: 8, color: 'var(--green)' }}>Doctor Connected!</h2>
                <p style={{ color: 'var(--text-secondary)' }}>{status.assignedDoctor?.name} has accepted your request. Transferring you to the room...</p>
              </>
            ) : null}
          </div>
        ) : (
          <div>
            <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'var(--accent-dim)', color: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', fontSize: '2rem' }}>⚡</div>
            <h2 style={{ fontSize: '1.5rem', marginBottom: 12 }}>Need immediate help?</h2>
            <p style={{ color: 'var(--text-secondary)', maxWidth: 500, margin: '0 auto 30px' }}>Join the live counseling queue to connect with the first available doctor, or request a specific doctor if they are online.</p>
            
            <button className="btn btn-primary btn-lg mb-6" onClick={() => joinQueue(null)}>
              Join Global Queue (Fastest)
            </button>

            <div className="divider">Or request a specific doctor</div>

            <div className="doctor-grid">
              {doctors.map(d => (
                <div key={d._id} className="doctor-card">
                  <div className="doctor-avatar-lg">{d.name.charAt(0)}</div>
                  <h4>{d.name}</h4>
                  <p className="mb-4">{d.department || 'General'}</p>
                  <button className="btn btn-outline w-full btn-sm" onClick={() => joinQueue(d._id)}>Request {d.name}</button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
