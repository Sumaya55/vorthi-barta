import React, { useState, useEffect } from 'react';
import { universityService } from '../../api/services';

const CATEGORY_OPTIONS = [
  { value: 'public',   label: '🏫 Public University' },
  { value: 'private',  label: '🏢 Private University' },
  { value: 'medical',  label: '🏥 Medical College' },
  { value: 'gst',      label: '📚 GST (গুচ্ছ)' },
  { value: 'national', label: '🎓 National Colleges' },
];

const emptyForm = {
  name: '', short_name: '', category: 'public', location: '',
  seats: '', deadline: '', website: '', gpa: '', fee: '', exam: '',
};

const emptyUnit = { name: '', dept: '', seats: '', fee: '', gpa: '', subjects: '', open: '', deadline: '', exam: '' };

export default function AdminUniversities() {
  const [unis,      setUnis]      = useState([]);
  const [form,      setForm]      = useState(emptyForm);
  const [units,     setUnits]     = useState([{ ...emptyUnit }]);
  const [editing,   setEditing]   = useState(null);
  const [loading,   setLoading]   = useState(false);
  const [msg,       setMsg]       = useState('');
  const [filterCat, setFilterCat] = useState('all');

  useEffect(() => { fetchUnis(); }, []);

  const fetchUnis = () => {
    universityService.getAll()
      .then(data => setUnis(Array.isArray(data) ? data : []))
      .catch(() => setUnis([]));
  };

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleUnitChange = (idx, field, val) => {
    const updated = units.map((u, i) => i === idx ? { ...u, [field]: val } : u);
    setUnits(updated);
  };

  const addUnit    = () => setUnits([...units, { ...emptyUnit }]);
  const removeUnit = (idx) => setUnits(units.filter((_, i) => i !== idx));

  const handleSubmit = async () => {
    if (!form.name || !form.short_name) return setMsg('❌ Name ও Short Name আবশ্যক');
    setLoading(true);
    try {
      const validUnits = units.filter(u => u.name.trim());
      const payload = {
        name:       form.name,
        short_name: form.short_name,
        category:   form.category,
        type:       ['public','medical','gst'].includes(form.category) ? 'public' : 'private',
        location:   form.location,
        seats:      form.seats,
        deadline:   form.deadline || null,
        website:    form.website,
        units:      validUnits,
        info: {
          fee:     form.fee,
          exam:    form.exam,
          website: form.website,
          gpa:     form.gpa,
        },
      };

      const url    = editing ? `http://localhost:5001/api/universities/${editing}` : 'http://localhost:5001/api/universities';
      const method = editing ? 'PUT' : 'POST';

      await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      setMsg(editing ? '✅ University update হয়েছে!' : '✅ University add হয়েছে!');
      setForm(emptyForm);
      setUnits([{ ...emptyUnit }]);
      setEditing(null);
      fetchUnis();
    } catch {
      setMsg('❌ Error হয়েছে');
    }
    setLoading(false);
    setTimeout(() => setMsg(''), 3000);
  };

  const handleEdit = (u) => {
    setForm({
      name:       u.name       || '',
      short_name: u.short_name || '',
      category:   u.category   || 'public',
      location:   u.location   || '',
      seats:      u.seats      || '',
      deadline:   u.deadline   ? u.deadline.split('T')[0] : '',
      website:    u.info?.website || u.website || '',
      gpa:        u.info?.gpa  || '',
      fee:        u.info?.fee  || '',
      exam:       u.info?.exam || '',
    });
    const existingUnits = Array.isArray(u.units) && u.units.length > 0
      ? u.units.map(ut => ({
          name:     ut.name     || (typeof ut === 'string' ? ut : ''),
          dept:     ut.dept     || '',
          seats:    ut.seats    || '',
          fee:      ut.fee      || '',
          gpa:      ut.gpa      || '',
          subjects: ut.subjects || '',
          open:     ut.open     || '',
          deadline: ut.deadline || '',
          exam:     ut.exam     || '',
        }))
      : [{ ...emptyUnit }];
    setUnits(existingUnits);
    setEditing(u.id);
    window.scrollTo(0, 0);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('এই university delete করবে?')) return;
    await fetch(`http://localhost:5001/api/universities/${id}`, { method: 'DELETE' });
    setMsg('✅ Delete হয়েছে');
    fetchUnis();
    setTimeout(() => setMsg(''), 2000);
  };

  const catLabel = (cat) => CATEGORY_OPTIONS.find(c => c.value === cat)?.label || cat;
  const filtered = filterCat === 'all' ? unis : unis.filter(u => u.category === filterCat);

  return (
    <div className="admin-content">
      <div className="admin-topbar">
        <div><h1>Universities</h1><p>University add, edit ও delete করো</p></div>
        <span className="admin-pill">✓ Admin</span>
      </div>
      <div className="admin-inner">
        {msg && <div className="admin-msg">{msg}</div>}
        <div className="admin-two-col">

          {/* FORM */}
          <div className="admin-panel">
            <div className="admin-ph"><h3>{editing ? '✏️ University Edit করো' : '➕ নতুন University যোগ করো'}</h3></div>
            <div className="admin-pb">
              <div className="admin-frow">
                <div className="admin-fg"><label>University Name *</label><input className="admin-fi" name="name" value={form.name} onChange={handleChange} placeholder="খুলনা বিশ্ববিদ্যালয়"/></div>
                <div className="admin-fg"><label>Short Name *</label><input className="admin-fi" name="short_name" value={form.short_name} onChange={handleChange} placeholder="KU"/></div>
              </div>

              <div className="admin-fg">
                <label>Category *</label>
                <select className="admin-fi" name="category" value={form.category} onChange={handleChange}>
                  {CATEGORY_OPTIONS.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
                </select>
              </div>

              <div className="admin-frow">
                <div className="admin-fg"><label>Location</label><input className="admin-fi" name="location" value={form.location} onChange={handleChange} placeholder="খুলনা"/></div>
                <div className="admin-fg"><label>মোট আসন</label><input className="admin-fi" name="seats" value={form.seats} onChange={handleChange} placeholder="২,০০০"/></div>
              </div>
              <div className="admin-fg"><label>Deadline</label><input className="admin-fi" type="date" name="deadline" value={form.deadline} onChange={handleChange}/></div>
              <div className="admin-fg"><label>Website</label><input className="admin-fi" name="website" value={form.website} onChange={handleChange} placeholder="ku.ac.bd"/></div>
              <div className="admin-frow">
                <div className="admin-fg"><label>Minimum GPA</label><input className="admin-fi" name="gpa" value={form.gpa} onChange={handleChange} placeholder="SSC+HSC ≥ 7.00"/></div>
                <div className="admin-fg"><label>Application Fee</label><input className="admin-fi" name="fee" value={form.fee} onChange={handleChange} placeholder="৫০০ টাকা"/></div>
              </div>
              <div className="admin-fg"><label>Exam Date</label><input className="admin-fi" name="exam" value={form.exam} onChange={handleChange} placeholder="১৫ জুলাই ২০২৫"/></div>

              {/* UNITS */}
              <div style={{ fontSize: 10, fontWeight: 700, color: '#F4A017', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 10, paddingBottom: 6, borderBottom: '1px solid #f0eadb', marginTop: 16 }}>
                Units যোগ করো
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 10 }}>
                {units.map((unit, idx) => (
                  <div key={idx} style={{ background: '#f8fafd', border: '1.5px solid #e0eaf5', borderRadius: 9, padding: '14px 12px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                      <span style={{ fontSize: 12, fontWeight: 700, color: '#0B3D6E' }}>Unit #{idx + 1}</span>
                      <button onClick={() => removeUnit(idx)} style={{ background: '#fff4f4', color: '#e24b4a', border: 'none', padding: '3px 10px', borderRadius: 5, cursor: 'pointer', fontSize: 11, fontWeight: 600 }}>✕ Delete</button>
                    </div>
                    <div className="admin-frow">
                      <div className="admin-fg"><label>Unit নাম *</label><input className="admin-fi" placeholder="যেমন: A ইউনিট" value={unit.name} onChange={e => handleUnitChange(idx, 'name', e.target.value)}/></div>
                      <div className="admin-fg"><label>বিভাগ</label><input className="admin-fi" placeholder="যেমন: বিজ্ঞান অনুষদ" value={unit.dept} onChange={e => handleUnitChange(idx, 'dept', e.target.value)}/></div>
                    </div>
                    <div className="admin-fg"><label>Subjects</label><input className="admin-fi" placeholder="যেমন: Physics, Chemistry, Math" value={unit.subjects} onChange={e => handleUnitChange(idx, 'subjects', e.target.value)}/></div>
                    <div className="admin-frow">
                      <div className="admin-fg"><label>আসন সংখ্যা</label><input className="admin-fi" placeholder="১,২০০" value={unit.seats} onChange={e => handleUnitChange(idx, 'seats', e.target.value)}/></div>
                      <div className="admin-fg"><label>Application Fee</label><input className="admin-fi" placeholder="১,০০০ টাকা" value={unit.fee} onChange={e => handleUnitChange(idx, 'fee', e.target.value)}/></div>
                    </div>
                    <div className="admin-fg"><label>ন্যূনতম GPA</label><input className="admin-fi" placeholder="8.00" value={unit.gpa} onChange={e => handleUnitChange(idx, 'gpa', e.target.value)}/></div>
                    <div className="admin-frow">
                      <div className="admin-fg"><label>Application Open</label><input className="admin-fi" type="date" value={unit.open} onChange={e => handleUnitChange(idx, 'open', e.target.value)}/></div>
                      <div className="admin-fg"><label>Deadline</label><input className="admin-fi" type="date" value={unit.deadline} onChange={e => handleUnitChange(idx, 'deadline', e.target.value)}/></div>
                    </div>
                    <div className="admin-fg"><label>Exam Date</label><input className="admin-fi" placeholder="যেমন: ২০ জুন ২০২৫ বা date" value={unit.exam} onChange={e => handleUnitChange(idx, 'exam', e.target.value)}/></div>
                  </div>
                ))}
              </div>
              <button
                onClick={addUnit}
                style={{ width: '100%', background: '#e8f0fa', color: '#0B3D6E', border: '1.5px solid #c8daf0', padding: '7px 14px', borderRadius: 6, fontSize: 12, fontWeight: 600, cursor: 'pointer', marginBottom: 12, fontFamily: 'inherit' }}
              >
                + নতুন Unit যোগ করো
              </button>

              <div style={{ display: 'flex', gap: 8 }}>
                <button className="admin-save-btn" onClick={handleSubmit} disabled={loading}>
                  {loading ? 'Saving...' : editing ? '✓ Update করো' : '✓ Save করো'}
                </button>
                {editing && (
                  <button className="admin-cancel-btn" onClick={() => { setEditing(null); setForm(emptyForm); setUnits([{ ...emptyUnit }]); }}>
                    বাতিল
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* LIST */}
          <div className="admin-panel">
            <div className="admin-ph">
              <h3>সব Universities ({unis.length})</h3>
              <select
                className="admin-fi"
                style={{ width: 'auto', padding: '5px 10px', fontSize: 11 }}
                value={filterCat}
                onChange={e => setFilterCat(e.target.value)}
              >
                <option value="all">সব Category</option>
                {CATEGORY_OPTIONS.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
              </select>
            </div>
            <div style={{ padding: 0 }}>
              <table className="admin-tbl">
                <thead>
                  <tr><th>Name</th><th>Category</th><th>Units</th><th>Action</th></tr>
                </thead>
                <tbody>
                  {filtered.length === 0 && (
                    <tr><td colSpan={4} style={{ textAlign: 'center', color: '#8aadcc', padding: 20 }}>কোনো university নেই।</td></tr>
                  )}
                  {filtered.map(u => (
                    <tr key={u.id}>
                      <td><b>{u.short_name}</b><br/><span style={{ fontSize: 11, color: '#5a7a99' }}>{u.name}</span></td>
                      <td style={{ fontSize: 11 }}>{catLabel(u.category)}</td>
                      <td style={{ fontSize: 11, color: '#5a7a99' }}>
                        {Array.isArray(u.units) ? u.units.map(ut => ut.name || ut).join(', ') : '—'}
                      </td>
                      <td>
                        <button className="admin-act-btn edit" onClick={() => handleEdit(u)}>Edit</button>
                        <button className="admin-act-btn del"  onClick={() => handleDelete(u.id)}>Del</button>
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
