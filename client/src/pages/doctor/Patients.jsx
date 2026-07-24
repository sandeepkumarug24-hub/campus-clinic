import { useEffect, useState } from 'react';
import Layout from '../../components/Layout';
import api from '../../api/axios';

export default function DoctorPatients() {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/appointments').then(r => {
      const unique = [];
      const seen = new Set();
      r.data.forEach(a => {
        if (a.student && !seen.has(a.student._id)) {
          seen.add(a.student._id);
          unique.push({ ...a.student, lastVisit: a.date, totalVisits: r.data.filter(x => x.student?._id === a.student._id).length });
        }
      });
      setPatients(unique);
    }).finally(() => setLoading(false));
  }, []);

  return (
    <Layout title="My Patients" subtitle="List of students you have consulted">
      <div className="card">
        {loading ? <div className="loading-full"><div className="spinner" /></div> :
          patients.length === 0 ? <div className="empty-state"><span></span><h3>No patients yet</h3></div> : (
            <div className="table-wrapper">
              <table className="table">
                <thead>
                  <tr>
                    <th>Patient</th>
                    <th>Email</th>
                    <th>Total Visits</th>
                    <th>Last Visit</th>
                  </tr>
                </thead>
                <tbody>
                  {patients.map(p => (
                    <tr key={p._id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div style={{ width: 34, height: 34, borderRadius: 9, background: 'var(--accent-dim)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>‍</div>
                          <span style={{ fontWeight: 600 }}>{p.name}</span>
                        </div>
                      </td>
                      <td style={{ color: 'var(--text-secondary)' }}>{p.email}</td>
                      <td><span className="badge badge-completed">{p.totalVisits} visits</span></td>
                      <td style={{ color: 'var(--text-secondary)' }}>{new Date(p.lastVisit).toLocaleDateString()}</td>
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
