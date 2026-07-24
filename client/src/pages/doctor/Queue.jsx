import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import api from '../../api/axios';
import { useSocket } from '../../context/SocketContext';

export default function DoctorQueue() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { socket } = useSocket();

  const fetchQueue = () => {
    api.get('/queue').then(r => setRequests(r.data)).finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchQueue();
  }, []);

  useEffect(() => {
    if (!socket) return;
    const handleUpdate = () => fetchQueue();
    socket.on('queue_updated', handleUpdate);
    return () => socket.off('queue_updated', handleUpdate);
  }, [socket]);

  const acceptRequest = async (id) => {
    try {
      await api.patch(`/queue/${id}/accept`);
      navigate('/telemedicine');
    } catch (e) {
      alert(e.response?.data?.message || 'Error accepting request');
      fetchQueue(); // refresh in case it was already taken
    }
  };

  return (
    <Layout title="Live Counseling Queue" subtitle="Accept immediate consultation requests from students">
      <div className="stats-grid mb-6">
        <div className="stat-card blue">
          <div className="stat-icon blue">
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{width: 24, height: 24}}><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"></path></svg>
          </div>
          <div><div className="stat-value">{requests.length}</div><div className="stat-label">Waiting Students</div></div>
        </div>
      </div>

      <div className="card">
        {loading ? <div className="loading-full"><div className="spinner" /></div> :
          requests.length === 0 ? (
            <div className="empty-state">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{width: 48, height: 48, color: 'var(--text-muted)', margin: '0 auto 16px'}}><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M5 13l4 4L19 7"></path></svg>
              <h3>Queue is empty</h3>
              <p>No students are currently waiting for immediate counseling.</p>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {requests.map(req => (
                <div key={req._id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px', background: 'var(--bg-hover)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)' }}>
                  <div className="flex items-center gap-4">
                    <div style={{ width: 48, height: 48, borderRadius: 12, background: 'var(--accent-dim)', color: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', fontWeight: 700 }}>
                      {req.student?.name?.charAt(0)}
                    </div>
                    <div>
                      <h4 style={{ fontWeight: 700, fontSize: '1.1rem', color: 'var(--text-primary)' }}>{req.student?.name}</h4>
                      <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{req.student?.email}</p>
                      <div className="mt-2">
                        {req.requestedDoctor ? (
                          <span className="badge badge-purple">Requested You specifically</span>
                        ) : (
                          <span className="badge badge-student">Global Queue</span>
                        )}
                        <span className="badge badge-pending" style={{ marginLeft: 8 }}>Waiting since {new Date(req.createdAt).toLocaleTimeString()}</span>
                      </div>
                    </div>
                  </div>
                  <div>
                    <button className="btn btn-primary btn-lg" onClick={() => acceptRequest(req._id)}>Accept & Connect</button>
                  </div>
                </div>
              ))}
            </div>
          )
        }
      </div>
    </Layout>
  );
}
