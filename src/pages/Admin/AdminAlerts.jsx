import React, { useState, useEffect } from 'react';
import api from '../../api/config';

export default function AdminAlerts() {
  const [subscribers, setSubscribers] = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [msg,         setMsg]         = useState('');

  useEffect(() => {
    api.get('/alerts')
      .then(data => setSubscribers(Array.isArray(data) ? data : []))
      .catch(() => setSubscribers([]))
      .finally(() => setLoading(false));
  }, []);

  const handleRemove = async (id) => {
    if (!window.confirm('এই subscriber remove করবে?')) return;
    try {
      await api.delete(`/alerts/${id}`);
      setSubscribers(prev => prev.filter(s => s.id !== id));
      setMsg('✅ Remove হয়েছে');
      setTimeout(() => setMsg(''), 2000);
    } catch {
      setMsg('❌ Error');
    }
  };

  return (
    <div className="admin-content">
      <div className="admin-topbar">
        <div><h1>Alert Subscribers</h1><p>Bell icon এ subscribe করেছে</p></div>
        <span className="admin-pill">✓ Admin</span>
      </div>
      <div className="admin-inner">
        {msg && <div className="admin-msg">{msg}</div>}
        <div className="admin-info-box">
          🔔 <b>Alert System:</b> যারা Home page এ Bell icon click করে number দিয়েছে তারা এখানে দেখাবে।
          নতুন Notice add করলে automatically এদের SMS যাবে।
        </div>
        <div className="admin-panel">
          <div className="admin-ph">
            <div><h3>সব Subscribers ({subscribers.length})</h3></div>
            <button className="admin-add-btn">📨 সবাইকে SMS পাঠাও</button>
          </div>
          <div style={{ padding: 0 }}>
            <table className="admin-tbl">
              <thead>
                <tr><th>নাম</th><th>মোবাইল নম্বর</th><th>Subscribe Date</th><th>Status</th><th>Action</th></tr>
              </thead>
              <tbody>
                {loading && <tr><td colSpan={5} style={{ textAlign: 'center', padding: 20, color: '#8aadcc' }}>Loading...</td></tr>}
                {!loading && subscribers.length === 0 && (
                  <tr><td colSpan={5} style={{ textAlign: 'center', padding: 24, color: '#8aadcc' }}>এখনো কেউ subscribe করেনি।</td></tr>
                )}
                {subscribers.map(s => (
                  <tr key={s.id}>
                    <td>{s.name || '—'}</td>
                    <td>{s.phone}</td>
                    <td>{s.created_at ? new Date(s.created_at).toLocaleDateString('en-GB') : '—'}</td>
                    <td><span className="abadge done">Active</span></td>
                    <td>
                      <a className="admin-act-btn reply" href={`tel:${s.phone}`}>Call</a>
                      <button className="admin-act-btn del" onClick={() => handleRemove(s.id)}>Remove</button>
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
