import { useAuth } from '../../context/AuthContext';
import Layout from '../../components/Layout';
import { useState } from 'react';

export default function Profile() {
  const { user, login } = useAuth();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: user?.name || '', phone: user?.phone || '' });

  const roleDetails = {
    student: [
      { label: 'Student ID', value: user?.studentId || 'Not set' },
      { label: 'Department', value: user?.department || 'Not set' },
    ],
    doctor: [
      { label: 'Specialization', value: user?.department || user?.specialization || 'Not set' },
    ],
    admin: [],
  };

  return (
    <Layout title="My Profile" subtitle="Manage your personal information and settings">
      <div className="profile-banner">
        <div className="profile-avatar-wrap">
          <div className="profile-avatar">{user?.name?.charAt(0)}</div>
        </div>
      </div>
      <div className="profile-info mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="profile-name">{user?.name}</h2>
            <p className="profile-sub">{user?.email}</p>
          </div>
          <div className="flex gap-3 items-center">
            <span className={`badge badge-${user?.role}`} style={{ fontSize: '0.8rem', padding: '6px 14px' }}>
              {user?.role === 'student' ? '‍' : user?.role === 'doctor' ? '‍️' : '️'} {user?.role}
            </span>
            <button className="btn btn-ghost btn-sm" onClick={() => setEditing(!editing)}>
              {editing ? ' Cancel' : '️ Edit Profile'}
            </button>
          </div>
        </div>
      </div>

      <div className="grid-2 gap-6">
        {/* Personal Info */}
        <div className="card">
          <h3 style={{ fontWeight: 700, marginBottom: 20 }}>Personal Information</h3>
          {editing ? (
            <div>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input className="form-input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <input className="form-input" placeholder="+91 XXXXX XXXXX" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
              </div>
              <button className="btn btn-primary w-full">Save Changes</button>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {[
                { label: 'Full Name', value: user?.name, icon: '' },
                { label: 'Email Address', value: user?.email, icon: '' },
                { label: 'Phone', value: user?.phone || 'Not provided', icon: '' },
                ...(roleDetails[user?.role] || []).map(d => ({ label: d.label, value: d.value, icon: '️' })),
              ].map(item => (
                <div key={item.label} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '12px 14px', background: 'var(--bg-hover)', borderRadius: 10 }}>
                  <span style={{ fontSize: '1.2rem' }}>{item.icon}</span>
                  <div>
                    <p style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-secondary)', fontWeight: 600, marginBottom: 2 }}>{item.label}</p>
                    <p style={{ fontWeight: 500, fontSize: '0.9rem' }}>{item.value}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Account Security */}
        <div className="card">
          <h3 style={{ fontWeight: 700, marginBottom: 20 }}>Account Security</h3>
          <div className="flex flex-col gap-3">
            <div style={{ padding: '14px 16px', background: 'var(--green-dim)', borderRadius: 10, border: '1px solid rgba(16,185,129,0.2)', display: 'flex', alignItems: 'center', gap: 12 }}>
              <span style={{ fontSize: '1.5rem' }}></span>
              <div>
                <p style={{ fontWeight: 600 }}>Account Active</p>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>Your account is in good standing</p>
              </div>
            </div>
            <div style={{ padding: '14px 16px', background: 'var(--bg-hover)', borderRadius: 10, border: '1px solid var(--border)' }}>
              <p style={{ fontWeight: 600, marginBottom: 4 }}>Account Role</p>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', textTransform: 'capitalize' }}>{user?.role} account with appropriate access permissions</p>
            </div>
            <button className="btn btn-ghost w-full mt-2" style={{ borderColor: 'var(--red)', color: 'var(--red)' }}>
               Change Password
            </button>
          </div>
        </div>
      </div>
    </Layout>
  );
}