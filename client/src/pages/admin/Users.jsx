import { useEffect, useState } from 'react';
import Layout from '../../components/Layout';
import api from '../../api/axios';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'student', department: '', phone: '' });
  const [submitting, setSubmitting] = useState(false);

  const fetchUsers = () => {
    const params = roleFilter !== 'all' ? `?role=${roleFilter}` : '';
    api.get(`/admin/users${params}`).then(r => setUsers(r.data)).finally(() => setLoading(false));
  };
  useEffect(() => { fetchUsers(); }, [roleFilter]);

  const filtered = users.filter(u =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  const createUser = async () => {
    setSubmitting(true);
    try {
      await api.post('/admin/users', form);
      fetchUsers();
      setShowModal(false);
      setForm({ name: '', email: '', password: '', role: 'student', department: '', phone: '' });
    } catch (e) { alert(e.response?.data?.message || 'Failed'); } finally { setSubmitting(false); }
  };

  const deleteUser = async (id) => {
    if (!window.confirm('Delete this user?')) return;
    await api.delete(`/admin/users/${id}`);
    setUsers(users.filter(u => u._id !== id));
  };

  const toggleActive = async (u) => {
    await api.put(`/admin/users/${u._id}`, { isActive: !u.isActive });
    setUsers(users.map(x => x._id === u._id ? { ...x, isActive: !x.isActive } : x));
  };

  return (
    <Layout title="User Management" subtitle="Manage all students, doctors, and administrators">
      <div className="flex items-center justify-between mb-6" style={{ flexWrap: 'wrap', gap: 12 }}>
        <div className="flex gap-2" style={{ flexWrap: 'wrap' }}>
          {['all', 'student', 'doctor', 'admin'].map(r => (
            <button key={r} className={`btn btn-sm ${roleFilter === r ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setRoleFilter(r)} style={{ textTransform: 'capitalize' }}>{r === 'all' ? 'All Users' : r + 's'}</button>
          ))}
        </div>
        <div className="flex gap-3">
          <input className="form-input" style={{ maxWidth: 240, marginBottom: 0, padding: '9px 14px' }} placeholder=" Search users..." value={search} onChange={e => setSearch(e.target.value)} />
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Add User</button>
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header"><h3> Add New User</h3><button className="modal-close" onClick={() => setShowModal(false)}></button></div>
            {[
              { label: 'Full Name', key: 'name', type: 'text', placeholder: 'John Doe' },
              { label: 'Email', key: 'email', type: 'email', placeholder: 'john@campus.edu' },
              { label: 'Password', key: 'password', type: 'password', placeholder: '••••••••' },
              { label: 'Phone', key: 'phone', type: 'text', placeholder: '+91 XXXXX XXXXX' },
              { label: 'Department', key: 'department', type: 'text', placeholder: 'e.g. General Medicine' },
            ].map(f => (
              <div className="form-group" key={f.key}>
                <label className="form-label">{f.label}</label>
                <input type={f.type} className="form-input" placeholder={f.placeholder} value={form[f.key]} onChange={e => setForm({ ...form, [f.key]: e.target.value })} />
              </div>
            ))}
            <div className="form-group">
              <label className="form-label">Role</label>
              <select className="form-select" value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>
                <option value="student">Student</option>
                <option value="doctor">Doctor</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <div className="flex gap-3">
              <button className="btn btn-ghost w-full" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary w-full" disabled={!form.name || !form.email || !form.password || submitting} onClick={createUser}>
                {submitting ? 'Creating...' : 'Create User'}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h3 style={{ fontWeight: 700 }}>Users ({filtered.length})</h3>
        </div>
        {loading ? <div className="loading-full"><div className="spinner" /></div> :
          filtered.length === 0 ? <div className="empty-state"><span></span><h3>No users found</h3></div> : (
            <div className="table-wrapper">
              <table className="table">
                <thead><tr><th>User</th><th>Role</th><th>Department</th><th>Status</th><th>Actions</th></tr></thead>
                <tbody>
                  {filtered.map(u => (
                    <tr key={u._id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div style={{ width: 36, height: 36, borderRadius: 10, background: 'linear-gradient(135deg, var(--purple), var(--accent))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.9rem', flexShrink: 0 }}>
                            {u.name.charAt(0)}
                          </div>
                          <div>
                            <p style={{ fontWeight: 600 }}>{u.name}</p>
                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td><span className={`badge badge-${u.role}`} style={{ textTransform: 'capitalize' }}>{u.role}</span></td>
                      <td style={{ color: 'var(--text-secondary)' }}>{u.department || u.studentId || '—'}</td>
                      <td>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: '0.78rem', fontWeight: 600, color: u.isActive ? 'var(--green)' : 'var(--red)' }}>
                          <span style={{ width: 7, height: 7, borderRadius: '50%', background: u.isActive ? 'var(--green)' : 'var(--red)', display: 'inline-block' }} />
                          {u.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td>
                        <div className="flex gap-2">
                          <button className="btn btn-sm btn-ghost" onClick={() => toggleActive(u)}>
                            {u.isActive ? ' Deactivate' : ' Activate'}
                          </button>
                          <button className="btn btn-sm btn-red" onClick={() => deleteUser(u._id)}>️</button>
                        </div>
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
