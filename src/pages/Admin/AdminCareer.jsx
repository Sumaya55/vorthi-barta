import React, { useState, useEffect } from 'react';
import api from '../../api/config';

export default function AdminCareer() {
  const [requests, setRequests] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [msg,      setMsg]      = useState('');

  useEffect(() => {
    api.get('/consultancy')
      .then(data => setRequests(Array.isArray(data) ? data : []))
      .catch(() => setRequests([]))
      .finally(() => setLoading(false));
  }, []);

  const markDone = async (id) => {
    try {
      await api.put(`/consultancy/${id}`, { status: 'done' });
      setRequests(prev => prev.map(r => r.id === id ? { ...r, status: 'done' } : r));
      setMsg('✅ Done করা হয়েছে');
      setTimeout(() => setMsg(''), 2000);
    } catch {
      setMsg('❌ Error');
    }
  };

  return (
    <div className="admin-content">
      <div className="admin-topbar">
        <div><h1>Career Requests</h1><p>যারা Home page এ form fill করেছে</p></div>
        <span className="admin-pill">✓ Admin</span>
      </div>
      <div className="admin-inner">
        {msg && <div className="admin-msg">{msg}</div>}
        <div className="admin-panel">
          <div className="admin-ph">
            <div><h3>সব Career Consultancy Requests ({requests.length})</h3><p>নতুন request আসলে এখানে দেখাবে</p></div>
          </div>
          <div style={{ padding: 0, overflowX: 'auto' }}>
            <table className="admin-tbl">
              <thead>
                <tr><th>নাম</th><th>মোবাইল</th><th>Email</th><th>GPA</th><th>বিষয়</th><th>প্রশ্ন</th><th>Status</th><th>Action</th></tr>
              </thead>
              <tbody>
                {loading && <tr><td colSpan={8} style={{ textAlign: 'center', padding: 20, color: '#8aadcc' }}>Loading...</td></tr>}
                {!loading && requests.length === 0 && (
                  <tr><td colSpan={8} style={{ textAlign: 'center', padding: 24, color: '#8aadcc' }}>এখনো কোনো request আসেনি।</td></tr>
                )}
                {requests.map(r => (
                  <tr key={r.id}>
                    <td>{r.name}</td>
                    <td>{r.phone}</td>
                    <td>{r.email || '—'}</td>
                    <td>{r.gpa || '—'}</td>
                    <td style={{ maxWidth: 120, fontSize: 11 }}>
                      {Array.isArray(r.interests) ? r.interests.join(', ') : r.interests || '—'}
                    </td>
                    <td style={{ maxWidth: 140, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: 11 }}>
                      {r.message || '—'}
                    </td>
                    <td>
                      <span className={`abadge ${r.status === 'done' ? 'done' : 'pending'}`}>
                        {r.status === 'done' ? 'Done' : 'Pending'}
                      </span>
                    </td>
                    <td>
                      <a className="admin-act-btn reply" href={`tel:${r.phone}`}>Call</a>
                      {r.status !== 'done' && (
                        <button className="admin-act-btn edit" onClick={() => markDone(r.id)}>Done</button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
