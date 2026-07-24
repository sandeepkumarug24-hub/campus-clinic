import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

export default function TopBar({ title, subtitle }) {
  const { user } = useAuth();
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifs, setNotifs] = useState([]);

  const fetchNotifs = async () => {
    const res = await api.get('/notifications');
    setNotifs(res.data.notifications || []);
    if (!notifOpen) {
      await api.patch('/notifications/all/read');
    }
    setNotifOpen(prev => !prev);
  };

  return (
    <div className="topbar">
      <div className="topbar-title">
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      <div className="topbar-actions">
        <div style={{ position: 'relative' }}>
          <button className="notif-bell" onClick={fetchNotifs} title="Notifications" style={{ background: 'transparent', border: 'none', cursor: 'pointer', position: 'relative', color: 'var(--text-secondary)' }}>
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ width: 24, height: 24, transition: 'color 0.2s' }}><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"></path></svg>
            <div className="notif-dot" style={{ position: 'absolute', top: -2, right: -2, width: 10, height: 10, background: '#ef4444', borderRadius: '50%', border: '2px solid var(--bg-primary)' }} />
          </button>
          {notifOpen && (
            <div style={{
              position: 'absolute', right: 0, top: 46, width: 320,
              background: '#ffffff', border: '1px solid var(--border)',
              borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-card)',
              zIndex: 300, overflow: 'hidden',
            }}>
              <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8fafc' }}>
                <span style={{ fontWeight: 700, fontSize: '0.9rem', color: '#0f172a' }}>Notifications</span>
              </div>
              <div style={{ maxHeight: 350, overflowY: 'auto' }}>
                {notifs.length === 0 ? (
                  <div style={{ padding: 30, textAlign: 'center', color: 'var(--text-muted)' }}>No notifications</div>
                ) : notifs.map(n => (
                  <div key={n._id} style={{ padding: '12px 18px', borderBottom: '1px solid var(--border)', background: n.read ? 'transparent' : 'rgba(34,197,94,0.08)' }}>
                    <p style={{ fontWeight: 600, fontSize: '0.85rem' }}>{n.title}</p>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.78rem', marginTop: 2 }}>{n.message}</p>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.7rem', marginTop: 4 }}>{new Date(n.createdAt).toLocaleString()}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '7px 14px' }}>

          <div>
            <p style={{ fontSize: '0.82rem', fontWeight: 600 }}>{user?.name}</p>
            <p style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', textTransform: 'capitalize' }}>{user?.role}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
