import React, { useState, useEffect } from 'react';
import { noticeService } from '../../api/services';

const empty = { title: '', university_name: '', short_name: '', university_id: '', category: 'urgent', deadline: '', body: '' };

export default function AdminNotices() {
  const [notices,  setNotices]  = useState([]);
  const [unis,     setUnis]     = useState([]);
  const [form,     setForm]     = useState(empty);
  const [editing,  setEditing]  = useState(null);
  const [loading,  setLoading]  = useState(false);
  const [msg,      setMsg]      = useState('');

  useEffect(() => {
    fetchNotices();
    // Load universities for dropdown
    fetch('http://localhost:5001/api/universities')
      .then(r => r.json())
      .then(data => setUnis(Array.isArray(data) ? data : []))
      .catch(() => setUnis([]));
  }, []);

  const fetchNotices = () => {
    noticeService.getAll()
      .then(data => setNotices(Array.isArray(data) ? data : []))
      .catch(() => setNotices([]));
  };

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  // When university is selected, auto-fill university_name and short_name
  const handleUniSelect = (e) => {
    const id  = e.target.value;
    const uni = unis.find(u => String(u.id) === String(id));
    if (uni) {
      setForm({ ...form, university_id: id, university_name: uni.name, short_name: uni.short_name || uni.name });
    } else {
      setForm({ ...form, university_id: '', university_name: '', short_name: '' });
    }
  };

  const handleSubmit = async () => {
    if (!form.title) return setMsg('❌ Title আবশ্যক');
    setLoading(true);
    try {
      if (editing) {
        await noticeService.update(editing, form);
        setMsg('✅ Notice update হয়েছে!');
        setEditing(null);
      } else {
        await noticeService.create(form);
        setMsg('✅ Notice add হয়েছে!');
      }
      setForm(empty);
      fetchNotices();
    } catch {
      setMsg('❌ Error হয়েছে, আবার try করো');
    }
    setLoading(false);
    setTimeout(() => setMsg(''), 3000);
  };

  const handleEdit = (n) => {
    setForm({
      title:           n.title           || '',
      university_name: n.university_name || '',
      short_name:      n.short_name      || '',
      university_id:   n.university_id   || '',
      category:        n.category        || 'urgent',
      deadline:        n.deadline ? n.deadline.split('T')[0] : '',
      body:            n.body            || '',
    });
    setEditing(n.id);
    window.scrollTo(0, 0);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('এই notice delete করবে?')) return;
    await noticeService.delete(id);
    setMsg('✅ Delete হয়েছে');
    fetchNotices();
    setTimeout(() => setMsg(''), 2000);
  };

  const catColor = { urgent: 'urgent', new: 'new', info: 'info' };

  // Group unis by category for dropdown
  const catLabel = { public:'Public', private:'Private', medical:'Medical', gst:'GST', national:'National' };

  return (
    <div className="admin-content">
      <div className="admin-topbar">
        <div><h1>Notices</h1><p>Notice add, edit ও delete করো</p></div>
        <span className="admin-pill">✓ Admin</span>
      </div>
      <div className="admin-inner">
        {msg && <div className="admin-msg">{msg}</div>}
        <div className="admin-two-col">

          {/* FORM */}
          <div className="admin-panel">
            <div className="admin-ph"><h3>{editing ? '✏️ Notice Edit করো' : '➕ নতুন Notice যোগ করো'}</h3></div>
            <div className="admin-pb">
              <div className="admin-fg">
                <label>Notice Title (বাংলায়) *</label>
                <input className="admin-fi" name="title" value={form.title} onChange={handleChange} placeholder="যেমন: ঢাকা বিশ্ববিদ্যালয় ভর্তি বিজ্ঞপ্তি" />
              </div>

              {/* University dropdown */}
              <div className="admin-fg">
                <label>University সংযুক্ত করো</label>
                <select className="admin-fi" value={form.university_id} onChange={handleUniSelect}>
                  <option value="">— কোনো university select করো —</option>
                  {['public','private','medical','gst','national'].map(cat => {
                    const catUnis = unis.filter(u => u.category === cat);
                    if (!catUnis.length) return null;
                    return (
                      <optgroup key={cat} label={catLabel[cat] + ' University'}>
                        {catUnis.map(u => (
                          <option key={u.id} value={u.id}>{u.short_name} — {u.name}</option>
                        ))}
                      </optgroup>
                    );
                  })}
                </select>
              </div>

              {/* Manual override if needed */}
              <div className="admin-frow">
                <div className="admin-fg">
                  <label>University Name (manual)</label>
                  <input className="admin-fi" name="university_name" value={form.university_name} onChange={handleChange} placeholder="ঢাকা বিশ্ববিদ্যালয়" />
                </div>
                <div className="admin-fg">
                  <label>Short Name</label>
                  <input className="admin-fi" name="short_name" value={form.short_name} onChange={handleChange} placeholder="DU" />
                </div>
              </div>

              <div className="admin-frow">
                <div className="admin-fg">
                  <label>Category *</label>
                  <select className="admin-fi" name="category" value={form.category} onChange={handleChange}>
                    <option value="urgent">🔴 Urgent</option>
                    <option value="new">🟡 New</option>
                    <option value="info">🔵 Notice</option>
                  </select>
                </div>
                <div className="admin-fg">
                  <label>Deadline</label>
                  <input className="admin-fi" type="date" name="deadline" value={form.deadline} onChange={handleChange} />
                </div>
              </div>

              <div className="admin-fg">
                <label>বিস্তারিত</label>
                <textarea className="admin-fi" name="body" value={form.body} onChange={handleChange} placeholder="Notice এর বিস্তারিত তথ্য..." />
              </div>

              <div style={{ display: 'flex', gap: 8 }}>
                <button className="admin-save-btn" onClick={handleSubmit} disabled={loading}>
                  {loading ? 'Saving...' : editing ? '✓ Update করো' : '✓ Save করো'}
                </button>
                {editing && (
                  <button className="admin-cancel-btn" onClick={() => { setEditing(null); setForm(empty); }}>বাতিল</button>
                )}
              </div>
            </div>
          </div>

          {/* LIST */}
          <div className="admin-panel">
            <div className="admin-ph"><h3>সব Notices ({notices.length})</h3></div>
            <div style={{ padding: 0 }}>
              <table className="admin-tbl">
                <thead><tr><th>Title</th><th>University</th><th>Cat</th><th>Action</th></tr></thead>
                <tbody>
                  {notices.length === 0 && (
                    <tr><td colSpan={4} style={{ textAlign: 'center', color: '#8aadcc', padding: 20 }}>কোনো notice নেই।</td></tr>
                  )}
                  {notices.map(n => (
                    <tr key={n.id}>
                      <td style={{ maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{n.title}</td>
                      <td style={{ fontSize: 11 }}>
                        {n.short_name ? <span style={{ background: '#e8f0fa', color: '#0B3D6E', padding: '2px 6px', borderRadius: 4, fontWeight: 700, fontSize: 10 }}>{n.short_name}</span> : '—'}
                      </td>
                      <td><span className={`abadge ${catColor[n.category] || 'info'}`}>{n.category}</span></td>
                      <td>
                        <button className="admin-act-btn edit" onClick={() => handleEdit(n)}>Edit</button>
                        <button className="admin-act-btn del"  onClick={() => handleDelete(n.id)}>Del</button>
                      </td>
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
