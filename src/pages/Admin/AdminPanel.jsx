import React, { useState, useEffect } from 'react';
import AdminNotices      from './AdminNotices';
import AdminUniversities from './AdminUniversities';
import AdminCareer       from './AdminCareer';
import AdminAlerts       from './AdminAlerts';
import './Admin.css';

export default function AdminPanel() {
  const [active, setActive] = useState('dashboard');

  return (
    <div className="admin-wrap">
      <aside className="admin-sidebar">
        <div className="admin-sb-logo">
          <h2>BDAdmission</h2>
          <p>Admin Panel</p>
        </div>
        <nav className="admin-sb-nav">
          {['Main','Content','Users'].map(section => (
            <div key={section}>
              <div className="admin-sb-section">{section}</div>
              {[
                { key: 'dashboard',    icon: '📊', label: 'Dashboard',        section: 'Main' },
                { key: 'notice',       icon: '📢', label: 'Notices',           section: 'Content' },
                { key: 'university',   icon: '🏛️', label: 'Universities',      section: 'Content' },
                { key: 'students',     icon: '👥', label: 'Students',          section: 'Users' },
                { key: 'applications',    icon: '📋', label: 'Applications',      section: 'Users' },
                { key: 'apply_requests',  icon: '🎯', label: 'Apply Requests',     section: 'Users' },
                { key: 'career',          icon: '💼', label: 'Career Requests',    section: 'Users' },
                { key: 'alert',        icon: '🔔', label: 'Alert Subscribers', section: 'Users' },
              ].filter(t => t.section === section).map(tab => (
                <div
                  key={tab.key}
                  className={`admin-sb-item ${active === tab.key ? 'active' : ''}`}
                  onClick={() => setActive(tab.key)}
                >
                  <span className="admin-sb-icon">{tab.icon}</span>
                  {tab.label}
                </div>
              ))}
            </div>
          ))}
        </nav>
        <a className="admin-sb-footer" href="/" target="_blank" rel="noreferrer">← মূল সাইটে যাও</a>
      </aside>

      <div className="admin-main">
        {active === 'dashboard'    && <AdminDashboard setActive={setActive} />}
        {active === 'notice'       && <AdminNotices />}
        {active === 'university'   && <AdminUniversities />}
        {active === 'students'     && <AdminStudents />}
        {active === 'applications'   && <AdminApplications />}
        {active === 'apply_requests' && <AdminApplyRequests />}
        {active === 'career'         && <AdminCareer />}
        {active === 'alert'        && <AdminAlerts />}
      </div>
    </div>
  );
}

function AdminDashboard({ setActive }) {
  const [stats,     setStats]     = useState({ users: 0, applications: 0, notices: 0, career: 0 });
  const [recentU,   setRecentU]   = useState([]);
  const [recentApp, setRecentApp] = useState([]);
  const [loading,   setLoading]   = useState(true);

  useEffect(() => {
    const base = 'http://localhost:5001/api';
    Promise.all([
      fetch(`${base}/admin/users`).then(r => r.json()).catch(() => []),
      fetch(`${base}/admin/applications`).then(r => r.json()).catch(() => []),
      fetch(`${base}/notices`).then(r => r.json()).catch(() => []),
      fetch(`${base}/consultancy`).then(r => r.json()).catch(() => []),
    ]).then(([users, apps, notices, career]) => {
      setStats({
        users:        Array.isArray(users)   ? users.length   : 0,
        applications: Array.isArray(apps)    ? apps.length    : 0,
        notices:      Array.isArray(notices) ? notices.length : 0,
        career:       Array.isArray(career)  ? career.length  : 0,
      });
      setRecentU(Array.isArray(users) ? users.slice(0, 5) : []);
      setRecentApp(Array.isArray(apps) ? apps.slice(0, 5) : []);
    }).finally(() => setLoading(false));
  }, []);

  return (
    <div className="admin-content">
      <div className="admin-topbar">
        <div><h1>Dashboard</h1><p>সব কিছুর overview</p></div>
        <span className="admin-pill">✓ Admin</span>
      </div>
      <div className="admin-inner">
        <div className="admin-stats">
          {[
            { label: 'মোট Students',    num: stats.users,        sub: 'Registered users',  color: 'green', tab: 'students' },
            { label: 'Applications',    num: stats.applications, sub: 'Form submitted',     color: 'green', tab: 'applications' },
            { label: 'Notices',         num: stats.notices,      sub: 'Active notices',     color: 'green', tab: 'notice' },
            { label: 'Career Requests', num: stats.career,       sub: 'Total requests',     color: stats.career > 0 ? 'red' : 'green', tab: 'career' },
          ].map(s => (
            <div key={s.label} className="admin-stat-card" style={{ cursor: 'pointer' }} onClick={() => setActive(s.tab)}>
              <div className="asc-label">{s.label}</div>
              <div className="asc-num">{loading ? '...' : s.num}</div>
              <div className={`asc-sub ${s.color}`}>{s.sub}</div>
            </div>
          ))}
        </div>

        <div className="admin-two-col">
          <div className="admin-panel">
            <div className="admin-ph">
              <div><h3>👥 সর্বশেষ Students</h3><p>নতুন signup করেছে</p></div>
              <button className="admin-add-btn" onClick={() => setActive('students')}>সব দেখো</button>
            </div>
            <div style={{ padding: 0 }}>
              <table className="admin-tbl">
                <thead><tr><th>নাম</th><th>Phone/Email</th><th>Join Date</th></tr></thead>
                <tbody>
                  {loading && <tr><td colSpan={3} style={{ textAlign: 'center', padding: 16, color: '#8aadcc' }}>Loading...</td></tr>}
                  {!loading && recentU.length === 0 && (
                    <tr><td colSpan={3} style={{ textAlign: 'center', padding: 16, color: '#8aadcc' }}>এখনো কেউ signup করেনি</td></tr>
                  )}
                  {recentU.map(u => (
                    <tr key={u.id}>
                      <td>{u.name || '—'}</td>
                      <td>{u.phone || u.email || '—'}</td>
                      <td>{u.created_at ? new Date(u.created_at).toLocaleDateString('en-GB') : '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="admin-panel">
            <div className="admin-ph">
              <div><h3>📋 সর্বশেষ Applications</h3><p>Form submit করেছে</p></div>
              <button className="admin-add-btn" onClick={() => setActive('applications')}>সব দেখো</button>
            </div>
            <div style={{ padding: 0 }}>
              <table className="admin-tbl">
                <thead><tr><th>নাম</th><th>SSC GPA</th><th>HSC GPA</th></tr></thead>
                <tbody>
                  {loading && <tr><td colSpan={3} style={{ textAlign: 'center', padding: 16, color: '#8aadcc' }}>Loading...</td></tr>}
                  {!loading && recentApp.length === 0 && (
                    <tr><td colSpan={3} style={{ textAlign: 'center', padding: 16, color: '#8aadcc' }}>এখনো কোনো application নেই</td></tr>
                  )}
                  {recentApp.map(a => (
                    <tr key={a.id}>
                      <td>{a.full_name || '—'}</td>
                      <td>{a.ssc_gpa || '—'}</td>
                      <td>{a.hsc_gpa || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function AdminStudents() {
  const [users,   setUsers]   = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('http://localhost:5001/api/admin/users')
      .then(r => r.json())
      .then(data => setUsers(Array.isArray(data) ? data : []))
      .catch(() => setUsers([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="admin-content">
      <div className="admin-topbar">
        <div><h1>Students</h1><p>সকল registered students</p></div>
        <span className="admin-pill">✓ Admin</span>
      </div>
      <div className="admin-inner">
        <div className="admin-panel">
          <div className="admin-ph"><h3>সব Students ({users.length})</h3></div>
          <div style={{ padding: 0, overflowX: 'auto' }}>
            <table className="admin-tbl">
              <thead>
                <tr><th>#</th><th>নাম</th><th>Phone</th><th>Email</th><th>Role</th><th>Join Date</th></tr>
              </thead>
              <tbody>
                {loading && <tr><td colSpan={6} style={{ textAlign: 'center', padding: 20, color: '#8aadcc' }}>Loading...</td></tr>}
                {!loading && users.length === 0 && (
                  <tr><td colSpan={6} style={{ textAlign: 'center', padding: 24, color: '#8aadcc' }}>এখনো কেউ signup করেনি</td></tr>
                )}
                {users.map(u => (
                  <tr key={u.id}>
                    <td>{u.id}</td>
                    <td>{u.name || '—'}</td>
                    <td>{u.phone || '—'}</td>
                    <td>{u.email || '—'}</td>
                    <td><span className={`abadge ${u.role === 'admin' ? 'pub' : 'info'}`}>{u.role}</span></td>
                    <td>{u.created_at ? new Date(u.created_at).toLocaleDateString('en-GB') : '—'}</td>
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

function AdminApplyRequests() {
  const [requests, setRequests] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [msg,      setMsg]      = useState('');
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    fetch('http://localhost:5001/api/apply-requests')
      .then(r => r.json())
      .then(data => setRequests(Array.isArray(data) ? data : []))
      .catch(() => setRequests([]))
      .finally(() => setLoading(false));
  }, []);

  const updateStatus = async (id, status) => {
    try {
      await fetch(`http://localhost:5001/api/apply-requests/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      setRequests(prev => prev.map(r => r.id === id ? { ...r, status } : r));
      if (selected?.id === id) setSelected({ ...selected, status });
      setMsg('✅ Status update হয়েছে!');
      setTimeout(() => setMsg(''), 2000);
    } catch {
      setMsg('❌ Error হয়েছে');
    }
  };

  const statusColor = { pending: 'pending', processing: 'info', submitted: 'pri', done: 'done' };
  const pending = requests.filter(r => r.status === 'pending').length;

  return (
    <div className="admin-content">
      <div className="admin-topbar">
        <div><h1>Apply Requests</h1><p>Students এর university apply requests</p></div>
        {pending > 0 && <span style={{ background: '#e24b4a', color: '#fff', fontSize: 12, fontWeight: 700, padding: '4px 12px', borderRadius: 20 }}>{pending}টি Pending</span>}
      </div>
      <div className="admin-inner">
        {msg && <div className="admin-msg">{msg}</div>}
        <div className="admin-panel">
          <div className="admin-ph"><h3>সব Requests ({requests.length})</h3></div>
          <div style={{ padding: 0, overflowX: 'auto' }}>
            <table className="admin-tbl">
              <thead>
                <tr><th>Tracking ID</th><th>Student ID</th><th>University ID</th><th>University</th><th>GPA</th><th>Status</th><th>Action</th></tr>
              </thead>
              <tbody>
                {loading && <tr><td colSpan={7} style={{ textAlign: 'center', padding: 20, color: '#8aadcc' }}>Loading...</td></tr>}
                {!loading && requests.length === 0 && (
                  <tr><td colSpan={7} style={{ textAlign: 'center', padding: 24, color: '#8aadcc' }}>এখনো কোনো request নেই</td></tr>
                )}
                {requests.map(r => (
                  <tr key={r.id}>
                    <td><b style={{ fontSize: 10 }}>{r.tracking_id}</b></td>
                    <td><b style={{ color: '#0B3D6E' }}>#{r.user_id}</b></td>
                    <td><b style={{ color: '#0B3D6E' }}>#{r.university_id}</b></td>
                    <td><b>{r.short_name}</b> — {r.university_name}</td>
                    <td>{r.ssc_gpa && r.hsc_gpa ? (parseFloat(r.ssc_gpa) + parseFloat(r.hsc_gpa)).toFixed(2) : '—'}</td>
                    <td>
                      <span className={`abadge ${statusColor[r.status] || 'pending'}`}>{r.status}</span>
                    </td>
                    <td style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <button className="admin-act-btn edit" onClick={() => setSelected(r)}>বিস্তারিত</button>
                      <select
                        value={r.status}
                        onChange={e => updateStatus(r.id, e.target.value)}
                        style={{ fontSize: 10, border: '1px solid #c8daf0', borderRadius: 4, padding: '2px 5px', color: '#0B3D6E', outline: 'none', cursor: 'pointer' }}
                      >
                        <option value="pending">Pending</option>
                        <option value="processing">Processing</option>
                        <option value="submitted">Submitted</option>
                        <option value="done">Done</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Detail Modal */}
      {selected && (
        <div
          style={{ position: 'fixed', inset: 0, background: 'rgba(7,44,82,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 20 }}
          onClick={e => e.target === e.currentTarget && setSelected(null)}
        >
          <div style={{ background: '#fff', borderRadius: 14, width: '100%', maxWidth: 500, maxHeight: '80vh', overflowY: 'auto' }}>
            <div style={{ background: '#0B3D6E', padding: '16px 20px', borderRadius: '14px 14px 0 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h3 style={{ fontSize: 15, fontWeight: 700, color: '#fff' }}>{selected.student_name}</h3>
                <p style={{ fontSize: 11, color: '#aac4e0', marginTop: 3 }}>{selected.tracking_id}</p>
              </div>
              <button onClick={() => setSelected(null)} style={{ background: 'rgba(255,255,255,0.15)', border: 'none', color: '#fff', width: 28, height: 28, borderRadius: '50%', cursor: 'pointer', fontSize: 14 }}>✕</button>
            </div>
            <div style={{ padding: '18px 20px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 16 }}>
                {[
                  { lbl: 'University', val: `${selected.university_name} (${selected.short_name})` },
                  { lbl: 'Category',   val: selected.category },
                  { lbl: 'SSC GPA',    val: selected.ssc_gpa },
                  { lbl: 'HSC GPA',    val: selected.hsc_gpa },
                  { lbl: 'মোট GPA',    val: selected.ssc_gpa && selected.hsc_gpa ? (parseFloat(selected.ssc_gpa) + parseFloat(selected.hsc_gpa)).toFixed(2) : '—' },
                  { lbl: 'Phone',      val: selected.user_phone },
                  { lbl: 'Email',      val: selected.email },
                  { lbl: 'Date',       val: selected.created_at ? new Date(selected.created_at).toLocaleDateString('en-GB') : '—' },
                ].map(i => (
                  <div key={i.lbl} style={{ background: '#f8fafd', borderRadius: 7, padding: '10px 12px' }}>
                    <div style={{ fontSize: 10, color: '#5a7a99', marginBottom: 3 }}>{i.lbl}</div>
                    <div style={{ fontSize: 12, fontWeight: 600, color: '#1a2a3a' }}>{i.val || '—'}</div>
                  </div>
                ))}
              </div>
              <div style={{ marginBottom: 8, fontSize: 11, fontWeight: 600, color: '#0B3D6E' }}>Status Update:</div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {['pending','processing','submitted','done'].map(s => (
                  <button
                    key={s}
                    onClick={() => updateStatus(selected.id, s)}
                    style={{
                      padding: '8px 16px', borderRadius: 6, fontSize: 12, fontWeight: 600, cursor: 'pointer', border: 'none',
                      background: selected.status === s ? '#0B3D6E' : '#f0f5fb',
                      color: selected.status === s ? '#fff' : '#0B3D6E',
                    }}
                  >
                    {s.charAt(0).toUpperCase() + s.slice(1)}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function AdminApplications() {
  const [apps,      setApps]      = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [selected,  setSelected]  = useState(null);
  const [saving,    setSaving]    = useState(false);
  const [msg,       setMsg]       = useState('');

  const BASE = 'http://localhost:5001';

  useEffect(() => {
    fetch(`${BASE}/api/admin/applications`)
      .then(r => r.json())
      .then(data => setApps(Array.isArray(data) ? data : []))
      .catch(() => setApps([]))
      .finally(() => setLoading(false));
  }, []);

  const updateStatus = async (id, status) => {
    setSaving(true);
    try {
      await fetch(`${BASE}/api/admin/applications/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      setApps(prev => prev.map(a => a.id === id ? { ...a, status } : a));
      if (selected?.id === id) setSelected({ ...selected, status });
      setMsg('✅ Status update হয়েছে!');
      setTimeout(() => setMsg(''), 2000);
    } catch {
      setMsg('❌ Error হয়েছে');
    }
    setSaving(false);
  };

  const getDocIcon = (url) => {
    if (!url) return '📄';
    if (url.match(/\.(jpg|jpeg|png)$/i)) return '🖼️';
    return '📄';
  };

  const getDocType = (url) => {
    if (!url) return '—';
    if (url.match(/\.pdf$/i)) return 'PDF';
    if (url.match(/\.(jpg|jpeg|png)$/i)) return 'JPG/PNG';
    return 'File';
  };

  return (
    <div className="admin-content">
      <div className="admin-topbar">
        <div><h1>Applications</h1><p>সকল submitted applications</p></div>
        <span className="admin-pill">✓ Admin</span>
      </div>
      <div className="admin-inner">
        {msg && <div className="admin-msg">{msg}</div>}
        <div className="admin-panel">
          <div className="admin-ph"><h3>সব Applications ({apps.length})</h3></div>
          <div style={{ padding: 0, overflowX: 'auto' }}>
            <table className="admin-tbl">
              <thead>
                <tr><th>#</th><th>নাম</th><th>SSC GPA</th><th>HSC GPA</th><th>Board</th><th>Guardian Phone</th><th>Status</th><th>Details</th></tr>
              </thead>
              <tbody>
                {loading && <tr><td colSpan={8} style={{ textAlign: 'center', padding: 20, color: '#8aadcc' }}>Loading...</td></tr>}
                {!loading && apps.length === 0 && (
                  <tr><td colSpan={8} style={{ textAlign: 'center', padding: 24, color: '#8aadcc' }}>এখনো কোনো application নেই</td></tr>
                )}
                {apps.map(a => (
                  <tr key={a.id}>
                    <td>{a.id}</td>
                    <td>{a.full_name || '—'}</td>
                    <td><b>{a.ssc_gpa}</b></td>
                    <td><b>{a.hsc_gpa}</b></td>
                    <td>{a.hsc_board || '—'}</td>
                    <td>{a.guardian_phone || '—'}</td>
                    <td><span className={`abadge ${a.status === 'approved' ? 'done' : 'pending'}`}>{a.status}</span></td>
                    <td><button className="admin-act-btn edit" onClick={() => setSelected(a)}>বিস্তারিত →</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Detail Modal */}
      {selected && (
        <div
          style={{ position: 'fixed', inset: 0, background: 'rgba(7,44,82,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 20 }}
          onClick={e => e.target === e.currentTarget && setSelected(null)}
        >
          <div style={{ background: '#fff', borderRadius: 14, width: '100%', maxWidth: 680, maxHeight: '88vh', overflowY: 'auto' }}>
            {/* Header */}
            <div style={{ background: '#0B3D6E', padding: '18px 22px', borderRadius: '14px 14px 0 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'sticky', top: 0, zIndex: 2 }}>
              <div>
                <h3 style={{ fontSize: 16, fontWeight: 700, color: '#fff' }}>{selected.full_name || 'Student'}</h3>
                <p style={{ fontSize: 11, color: '#aac4e0', marginTop: 3 }}>Application #{selected.id} · {selected.created_at ? new Date(selected.created_at).toLocaleDateString('en-GB') : '—'}</p>
              </div>
              <button onClick={() => setSelected(null)} style={{ background: 'rgba(255,255,255,0.15)', border: 'none', color: '#fff', width: 28, height: 28, borderRadius: '50%', cursor: 'pointer', fontSize: 14 }}>✕</button>
            </div>

            <div style={{ padding: '20px 22px' }}>

              {/* Photo + Basic */}
              <div style={{ fontSize: 10, fontWeight: 700, color: '#F4A017', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 12, paddingBottom: 7, borderBottom: '1px solid #f0eadb' }}>প্রার্থীর ছবি ও তথ্য</div>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16, marginBottom: 16 }}>
                <div style={{ width: 90, height: 110, borderRadius: 8, border: '2px solid #e0eaf5', overflow: 'hidden', flexShrink: 0, background: '#f0f5fb', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28 }}>
                  {selected.photo_url
                    ? <img src={`${BASE}${selected.photo_url}`} alt="photo" style={{ width: '100%', height: '100%', objectFit: 'cover' }}/>
                    : '👤'
                  }
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, flex: 1 }}>
                  {[
                    { lbl: 'পূর্ণ নাম', val: selected.full_name },
                    { lbl: 'Full Name', val: selected.full_name_en },
                    { lbl: 'জন্ম তারিখ', val: selected.dob },
                    { lbl: 'লিঙ্গ', val: selected.gender },
                    { lbl: 'মোবাইল', val: selected.phone },
                    { lbl: 'Email', val: selected.email },
                  ].map(i => (
                    <div key={i.lbl} style={{ background: '#f8fafd', borderRadius: 7, padding: '10px 12px' }}>
                      <div style={{ fontSize: 10, color: '#5a7a99', marginBottom: 3 }}>{i.lbl}</div>
                      <div style={{ fontSize: 12, fontWeight: 600, color: '#1a2a3a' }}>{i.val || '—'}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Academic */}
              <div style={{ fontSize: 10, fontWeight: 700, color: '#F4A017', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 12, paddingBottom: 7, borderBottom: '1px solid #f0eadb' }}>একাডেমিক তথ্য</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 16 }}>
                {[
                  { lbl: 'SSC Roll', val: selected.ssc_roll }, { lbl: 'SSC GPA', val: selected.ssc_gpa },
                  { lbl: 'SSC Board', val: selected.ssc_board }, { lbl: 'SSC Year', val: selected.ssc_year },
                  { lbl: 'HSC Roll', val: selected.hsc_roll }, { lbl: 'HSC GPA', val: selected.hsc_gpa },
                  { lbl: 'HSC Board', val: selected.hsc_board }, { lbl: 'HSC Year', val: selected.hsc_year },
                ].map(i => (
                  <div key={i.lbl} style={{ background: '#f8fafd', borderRadius: 7, padding: '10px 12px' }}>
                    <div style={{ fontSize: 10, color: '#5a7a99', marginBottom: 3 }}>{i.lbl}</div>
                    <div style={{ fontSize: 12, fontWeight: 600, color: '#1a2a3a' }}>{i.val || '—'}</div>
                  </div>
                ))}
              </div>

              {/* Parents & Guardian */}
              <div style={{ fontSize: 10, fontWeight: 700, color: '#F4A017', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 12, paddingBottom: 7, borderBottom: '1px solid #f0eadb' }}>পিতা-মাতা ও অভিভাবক</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 16 }}>
                {[
                  { lbl: 'পিতার নাম', val: selected.father_name }, { lbl: 'মাতার নাম', val: selected.mother_name },
                  { lbl: 'অভিভাবকের নাম', val: selected.guardian_name }, { lbl: 'সম্পর্ক', val: selected.guardian_relation },
                  { lbl: 'অভিভাবক মোবাইল', val: selected.guardian_phone }, { lbl: 'বার্ষিক আয়', val: selected.guardian_income ? `৳ ${selected.guardian_income}` : '—' },
                  { lbl: 'পেশা', val: selected.guardian_job },
                ].map(i => (
                  <div key={i.lbl} style={{ background: '#f8fafd', borderRadius: 7, padding: '10px 12px' }}>
                    <div style={{ fontSize: 10, color: '#5a7a99', marginBottom: 3 }}>{i.lbl}</div>
                    <div style={{ fontSize: 12, fontWeight: 600, color: '#1a2a3a' }}>{i.val || '—'}</div>
                  </div>
                ))}
              </div>

              {/* Address */}
              <div style={{ fontSize: 10, fontWeight: 700, color: '#F4A017', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 12, paddingBottom: 7, borderBottom: '1px solid #f0eadb' }}>ঠিকানা ও পরিচয়পত্র</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 16 }}>
                {[
                  { lbl: 'স্থায়ী ঠিকানা', val: selected.address }, { lbl: 'পোস্টাল কোড', val: selected.postal_code },
                  { lbl: 'পরিচয়পত্র', val: selected.id_type }, { lbl: 'নম্বর', val: selected.id_number },
                ].map(i => (
                  <div key={i.lbl} style={{ background: '#f8fafd', borderRadius: 7, padding: '10px 12px' }}>
                    <div style={{ fontSize: 10, color: '#5a7a99', marginBottom: 3 }}>{i.lbl}</div>
                    <div style={{ fontSize: 12, fontWeight: 600, color: '#1a2a3a' }}>{i.val || '—'}</div>
                  </div>
                ))}
              </div>

              {/* Documents */}
              <div style={{ fontSize: 10, fontWeight: 700, color: '#F4A017', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 12, paddingBottom: 7, borderBottom: '1px solid #f0eadb' }}>Uploaded Documents</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 10 }}>
                {[
                  { name: 'প্রার্থীর ছবি', url: selected.photo_url },
                  { name: 'SSC সনদ',       url: selected.docs?.ssc },
                  { name: 'HSC সনদ',       url: selected.docs?.hsc },
                  { name: 'NID/জন্ম সনদ', url: selected.docs?.nid },
                ].map(doc => (
                  <div
                    key={doc.name}
                    style={{ border: '1.5px solid #e0eaf5', borderRadius: 8, padding: 12, textAlign: 'center', cursor: doc.url ? 'pointer' : 'default', transition: 'all 0.2s' }}
                    onClick={() => doc.url && window.open(`${BASE}${doc.url}`, '_blank')}
                  >
                    <div style={{ fontSize: 28, marginBottom: 6 }}>{getDocIcon(doc.url)}</div>
                    <div style={{ fontSize: 11, fontWeight: 600, color: '#0B3D6E' }}>{doc.name}</div>
                    <div style={{ fontSize: 10, color: '#5a7a99', marginTop: 2 }}>{getDocType(doc.url)}</div>
                    {doc.url && <div style={{ fontSize: 10, color: '#F4A017', fontWeight: 600, marginTop: 4 }}>👁️ দেখো</div>}
                    {!doc.url && <div style={{ fontSize: 10, color: '#e24b4a', marginTop: 4 }}>Upload নেই</div>}
                  </div>
                ))}
              </div>

            </div>

            {/* Footer */}
            <div style={{ padding: '14px 22px', display: 'flex', gap: 10, borderTop: '1px solid #e0eaf5', alignItems: 'center' }}>
              <button
                onClick={() => updateStatus(selected.id, 'approved')}
                disabled={saving}
                style={{ background: '#4caf50', color: '#fff', border: 'none', padding: '10px 20px', borderRadius: 7, fontSize: 12, fontWeight: 700, cursor: 'pointer' }}
              >✓ Approve করো</button>
              <button
                onClick={() => updateStatus(selected.id, 'rejected')}
                disabled={saving}
                style={{ background: '#fff4f4', color: '#e24b4a', border: '1.5px solid #e24b4a', padding: '10px 20px', borderRadius: 7, fontSize: 12, fontWeight: 600, cursor: 'pointer' }}
              >✕ Reject করো</button>
              <select
                value={selected.status}
                onChange={e => updateStatus(selected.id, e.target.value)}
                style={{ background: '#f8fafd', border: '1.5px solid #c8daf0', borderRadius: 7, padding: '10px 12px', fontSize: 12, color: '#0B3D6E', outline: 'none', marginLeft: 'auto', cursor: 'pointer' }}
              >
                <option value="pending">Pending</option>
                <option value="under_review">Under Review</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}