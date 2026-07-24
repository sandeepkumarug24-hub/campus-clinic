import { useEffect, useRef, useState } from 'react';
import Layout from '../../components/Layout';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import api from '../../api/axios';

export default function Telemedicine() {
  const { user } = useAuth();
  const { socket } = useSocket();
  const [contacts, setContacts] = useState([]);
  const [activeContact, setActiveContact] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMsg, setNewMsg] = useState('');
  const messagesEndRef = useRef(null);

  // ─── fetch contacts ───────────────────────────────────────────────────────
  useEffect(() => {
    const fetchContacts = async () => {
      try {
        if (user?.role === 'student') {
          const res = await api.get('/auth/doctors');
          setContacts(res.data);
        } else if (user?.role === 'doctor') {
          const res = await api.get('/appointments');
          const unique = [];
          const seen = new Set();
          res.data.forEach(a => {
            if (a.student && !seen.has(a.student._id)) {
              seen.add(a.student._id);
              unique.push(a.student);
            }
          });
          setContacts(unique);
        }
      } catch (e) { console.error('fetchContacts error', e); }
    };
    fetchContacts();
  }, [user]);

  // ─── scroll chat ──────────────────────────────────────────────────────────
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // ─── socket event listeners ───────────────────────────────────────────────
  useEffect(() => {
    if (!socket) return;

    // Chat messages
    const onMessage = (msg) => {
      setMessages(prev => [...prev, { ...msg, mine: false }]);
    };

    socket.on('receive_message', onMessage);

    return () => {
      socket.off('receive_message', onMessage);
    };
  }, [socket]);

  const sendMsg = (e) => {
    e.preventDefault();
    if (!newMsg.trim() || !activeContact || !socket) return;
    const msgData = { sender: user.id || user._id, receiver: activeContact._id, text: newMsg.trim() };
    socket.emit('send_message', msgData);
    setMessages(prev => [...prev, { ...msgData, mine: true, createdAt: new Date() }]);
    setNewMsg('');
  };

  // ─── render ───────────────────────────────────────────────────────────────
  return (
    <Layout title="Telemedicine Chat" subtitle="Securely message your medical team">
      <div className="chat-container">
        {/* Contact List */}
        <div className="chat-sidebar-list">
          <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--border)', fontWeight: 700, fontSize: '0.9rem' }}>
            {user?.role === 'student' ? 'My Doctors' : 'My Patients'}
          </div>
          {contacts.length === 0 ? (
            <div style={{ padding: 20, textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.82rem' }}>
              {user?.role === 'student' ? 'No doctors available' : 'No patients yet'}
            </div>
          ) : contacts.map(c => (
            <div key={c._id} className={`chat-contact${activeContact?._id === c._id ? ' active' : ''}`} onClick={() => setActiveContact(c)}>
              <div className="chat-contact-avatar">{c.name.charAt(0)}</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="chat-contact-name">{c.name}</div>
                <div className="chat-contact-last">{c.department || c.email || ''}</div>
              </div>
              <div className="chat-online-dot" />
            </div>
          ))}
        </div>

        {/* Main Panel */}
        <div className="chat-main">
          {!activeContact ? (
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 12, color: 'var(--text-muted)' }}>
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ width: 56, height: 56, opacity: 0.3 }}>
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a1.994 1.994 0 01-1.414-.586m0 0L11 14h4a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2v4l.586-.586z" />
              </svg>
              <p>Select a contact to start messaging</p>
            </div>
          ) : (
            <>
              {/* Chat Header */}
              <div className="chat-topbar">
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div className="chat-contact-avatar" style={{ width: 38, height: 38, fontSize: '1rem' }}>{activeContact.name.charAt(0)}</div>
                  <div>
                    <p style={{ fontWeight: 700, fontSize: '0.9rem' }}>{activeContact.name}</p>
                    <p style={{ color: 'var(--green)', fontSize: '0.72rem' }}>● Online</p>
                  </div>
                </div>
              </div>

              {/* Messages */}
              <div className="chat-messages">
                {messages.length === 0 && (
                  <div style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem', margin: 'auto' }}>
                    Say hi to {activeContact.name}!
                  </div>
                )}
                {messages.map((m, i) => (
                  <div key={i} className={`msg-bubble${m.mine ? ' sent' : ' recv'}`}>
                    <div className="msg-text">{m.text}</div>
                    <div className="msg-time">{m.createdAt ? new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Just now'}</div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>
              <form className="chat-input-bar" onSubmit={sendMsg}>
                <input className="chat-input" placeholder={`Message ${activeContact.name}...`} value={newMsg} onChange={e => setNewMsg(e.target.value)} />
                <button type="submit" className="chat-send-btn" disabled={!newMsg.trim()}>
                  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ width: 20, height: 20 }}>
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                  </svg>
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </Layout>
  );
}