import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/config';
import './Profile.css';

export default function ProfilePage() {
  const navigate       = useNavigate();
  const [user,         setUser]         = useState(null);
  const [appData,      setAppData]      = useState(null);
  const [universities, setUniversities] = useState([]);
  const [requests,     setRequests]     = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [editSection,  setEditSection]  = useState(null); // 'personal' | 'academic' | 'guardian'
  const [editForm,     setEditForm]     = useState({});
  const [saving,       setSaving]       = useState(false);
  const [saveMsg,      setSaveMsg]      = useState('');

  useEffect(() => {
    const token      = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');
    if (!token) { navigate('/auth'); return; }
    if (storedUser) setUser(JSON.parse(storedUser));

    Promise.all([
      api.get('/applications/me').catch(() => null),
      api.get('/universities').catch(() => []),
      api.get('/apply-requests/me').catch(() => []),
    ]).then(([app, unis, reqs]) => {
      setAppData(app);
      setUniversities(Array.isArray(unis) ? unis : []);
      setRequests(Array.isArray(reqs) ? reqs : []);
    }).finally(() => setLoading(false));
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/');
  };

  // Start editing a section
  const startEdit = (section) => {
    if (!appData) return;
    const fields = {
      personal: {
        full_name:   appData.full_name   || '',
        full_name_en: appData.full_name_en || '',
        dob:         appData.dob         || '',
        gender:      appData.gender      || '',
        father_name: appData.father_name || '',
        mother_name: appData.mother_name || '',
        phone:       appData.phone       || '',
        email:       appData.email       || '',
        address:     appData.address     || '',
        postal_code: appData.postal_code || '',
        id_type:     appData.id_type     || '',
        id_number:   appData.id_number   || '',
      },
      academic: {
        ssc_roll:  appData.ssc_roll  || '',
        ssc_reg:   appData.ssc_reg   || '',
        ssc_year:  appData.ssc_year  || '',
        ssc_board: appData.ssc_board || '',
        ssc_gpa:   appData.ssc_gpa   || '',
        hsc_roll:  appData.hsc_roll  || '',
        hsc_reg:   appData.hsc_reg   || '',
        hsc_year:  appData.hsc_year  || '',
        hsc_board: appData.hsc_board || '',
        hsc_gpa:   appData.hsc_gpa   || '',
      },
      guardian: {
        guardian_name:     appData.guardian_name     || '',
        guardian_relation: appData.guardian_relation || '',
        guardian_phone:    appData.guardian_phone    || '',
        guardian_income:   appData.guardian_income   || '',
        guardian_job:      appData.guardian_job      || '',
      },
    };
    setEditForm(fields[section]);
    setEditSection(section);
  };

  const handleEditChange = e => setEditForm({ ...editForm, [e.target.name]: e.target.value });

  const handleSave = async () => {
    setSaving(true);
    try {
      const token = localStorage.getItem('token');
      const res   = await fetch(`http://localhost:5001/api/applications/${appData.id}`, {
        method:  'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body:    JSON.stringify(editForm),
      });
      const updated = await res.json();
      setAppData({ ...appData, ...editForm });
      setEditSection(null);
      setSaveMsg('✅ তথ্য update হয়েছে!');
      setTimeout(() => setSaveMsg(''), 3000);
    } catch {
      setSaveMsg('❌ Error হয়েছে');
    }
    setSaving(false);
  };

  // GPA based recommendation
  const totalGpa = appData
    ? (parseFloat(appData.ssc_gpa || 0) + parseFloat(appData.hsc_gpa || 0))
    : 0;

  const recommended = universities.filter(u => {
    const gpaStr = u.info?.gpa || '';
    const match  = gpaStr.match(/[\d.]+/g);
    const minGpa = match ? parseFloat(match[match.length - 1]) : 0;
    return totalGpa >= minGpa && minGpa > 0;
  });

  const highMatch  = recommended.filter(u => ['public','medical','gst'].includes(u.category));
  const otherMatch = recommended.filter(u => ['private','national'].includes(u.category));

  const initials = user?.name
    ? user.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
    : 'U';

  const BOARDS = ['ঢাকা','চট্টগ্রাম','রাজশাহী','কুমিল্লা','যশোর','বরিশাল','সিলেট','দিনাজপুর','ময়মনসিংহ'];

  if (loading) return <div style={{ textAlign: 'center', padding: 60, color: '#5a7a99' }}>Loading...</div>;

  return (
    <div className="profile-page">
      {/* Hero */}
      <div className="profile-hero">
        <div className="profile-hero-inner">
          <div className="profile-avatar">{initials}</div>
          <div className="profile-info">
            <h2>{appData?.full_name || user?.name || 'Student'}</h2>
            <p>{user?.phone || user?.email}</p>
            <div className="profile-badges">
              <span className="pbadge green">✓ Verified</span>
              {appData?.hsc_year  && <span className="pbadge amber">HSC {appData.hsc_year}</span>}
              {appData?.hsc_board && <span className="pbadge blue">{appData.hsc_board} বোর্ড</span>}
            </div>
          </div>
          <button className="logout-btn" onClick={handleLogout}>Logout</button>
        </div>
      </div>

      <div className="profile-body">
        {/* LEFT SIDEBAR */}
        <div className="profile-sidebar">

          {saveMsg && <div className="profile-save-msg">{saveMsg}</div>}

          {/* Academic */}
          <div className="prof-panel">
            <div className="prof-ph" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3>📚 একাডেমিক তথ্য</h3>
              {appData && editSection !== 'academic' && (
                <button className="prof-edit-btn" onClick={() => startEdit('academic')}>✏️ Edit</button>
              )}
            </div>
            <div className="prof-pb">
              {!appData ? (
                <div style={{ textAlign: 'center', padding: '12px 0' }}>
                  <p style={{ fontSize: 12, color: '#5a7a99', marginBottom: 10 }}>এখনো তথ্য দাওনি</p>
                  <button className="fill-btn" onClick={() => navigate('/apply')}>তথ্য দাও →</button>
                </div>
              ) : editSection === 'academic' ? (
                <div>
                  <div className="prof-edit-section-lbl">SSC</div>
                  <div className="prof-frow2">
                    <div className="prof-fg"><label>Roll</label><input className="prof-fi" name="ssc_roll" value={editForm.ssc_roll} onChange={handleEditChange}/></div>
                    <div className="prof-fg"><label>GPA</label><input className="prof-fi" name="ssc_gpa" value={editForm.ssc_gpa} onChange={handleEditChange}/></div>
                  </div>
                  <div className="prof-fg"><label>বোর্ড</label>
                    <select className="prof-fi" name="ssc_board" value={editForm.ssc_board} onChange={handleEditChange}>
                      {BOARDS.map(b => <option key={b}>{b}</option>)}
                    </select>
                  </div>
                  <div className="prof-edit-section-lbl">HSC</div>
                  <div className="prof-frow2">
                    <div className="prof-fg"><label>Roll</label><input className="prof-fi" name="hsc_roll" value={editForm.hsc_roll} onChange={handleEditChange}/></div>
                    <div className="prof-fg"><label>GPA</label><input className="prof-fi" name="hsc_gpa" value={editForm.hsc_gpa} onChange={handleEditChange}/></div>
                  </div>
                  <div className="prof-fg"><label>বোর্ড</label>
                    <select className="prof-fi" name="hsc_board" value={editForm.hsc_board} onChange={handleEditChange}>
                      {BOARDS.map(b => <option key={b}>{b}</option>)}
                    </select>
                  </div>
                  <div className="prof-btn-row">
                    <button className="prof-cancel-btn" onClick={() => setEditSection(null)}>বাতিল</button>
                    <button className="prof-save-btn" onClick={handleSave} disabled={saving}>{saving ? '...' : '✓ Save'}</button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="info-row"><span>SSC GPA</span><b>{appData.ssc_gpa}</b></div>
                  <div className="info-row"><span>SSC বোর্ড</span><b>{appData.ssc_board}</b></div>
                  <div className="info-row"><span>HSC GPA</span><b>{appData.hsc_gpa}</b></div>
                  <div className="info-row"><span>HSC বোর্ড</span><b>{appData.hsc_board}</b></div>
                  <div className="info-row"><span>মোট GPA</span><b style={{ color: '#F4A017' }}>{totalGpa.toFixed(2)}</b></div>
                </>
              )}
            </div>
          </div>

          {/* Personal */}
          <div className="prof-panel">
            <div className="prof-ph" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3>👤 ব্যক্তিগত তথ্য</h3>
              {appData && editSection !== 'personal' && (
                <button className="prof-edit-btn" onClick={() => startEdit('personal')}>✏️ Edit</button>
              )}
            </div>
            <div className="prof-pb">
              {!appData ? (
                <button className="fill-btn" onClick={() => navigate('/apply')}>তথ্য দাও →</button>
              ) : editSection === 'personal' ? (
                <div>
                  <div className="prof-frow2">
                    <div className="prof-fg"><label>পূর্ণ নাম (বাংলা)</label><input className="prof-fi" name="full_name" value={editForm.full_name} onChange={handleEditChange}/></div>
                    <div className="prof-fg"><label>Full Name</label><input className="prof-fi" name="full_name_en" value={editForm.full_name_en} onChange={handleEditChange}/></div>
                  </div>
                  <div className="prof-frow2">
                    <div className="prof-fg"><label>পিতার নাম</label><input className="prof-fi" name="father_name" value={editForm.father_name} onChange={handleEditChange}/></div>
                    <div className="prof-fg"><label>মাতার নাম</label><input className="prof-fi" name="mother_name" value={editForm.mother_name} onChange={handleEditChange}/></div>
                  </div>
                  <div className="prof-frow2">
                    <div className="prof-fg"><label>জন্ম তারিখ</label><input className="prof-fi" type="date" name="dob" value={editForm.dob} onChange={handleEditChange}/></div>
                    <div className="prof-fg"><label>লিঙ্গ</label>
                      <select className="prof-fi" name="gender" value={editForm.gender} onChange={handleEditChange}>
                        <option>পুরুষ</option><option>মহিলা</option><option>অন্যান্য</option>
                      </select>
                    </div>
                  </div>
                  <div className="prof-fg"><label>ঠিকানা</label><input className="prof-fi" name="address" value={editForm.address} onChange={handleEditChange}/></div>
                  <div className="prof-frow2">
                    <div className="prof-fg"><label>পোস্টাল কোড</label><input className="prof-fi" name="postal_code" value={editForm.postal_code} onChange={handleEditChange}/></div>
                    <div className="prof-fg"><label>মোবাইল</label><input className="prof-fi" name="phone" value={editForm.phone} onChange={handleEditChange}/></div>
                  </div>
                  <div className="prof-btn-row">
                    <button className="prof-cancel-btn" onClick={() => setEditSection(null)}>বাতিল</button>
                    <button className="prof-save-btn" onClick={handleSave} disabled={saving}>{saving ? '...' : '✓ Save'}</button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="info-row"><span>পিতার নাম</span><b>{appData.father_name || '—'}</b></div>
                  <div className="info-row"><span>মাতার নাম</span><b>{appData.mother_name || '—'}</b></div>
                  <div className="info-row"><span>জন্ম তারিখ</span><b>{appData.dob || '—'}</b></div>
                  <div className="info-row"><span>ঠিকানা</span><b>{appData.address || '—'}</b></div>
                  <div className="info-row"><span>মোবাইল</span><b>{appData.phone || '—'}</b></div>
                </>
              )}
            </div>
          </div>

          {/* Guardian */}
          <div className="prof-panel">
            <div className="prof-ph" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3>👨‍👩‍👦 অভিভাবকের তথ্য</h3>
              {appData && editSection !== 'guardian' && (
                <button className="prof-edit-btn" onClick={() => startEdit('guardian')}>✏️ Edit</button>
              )}
            </div>
            <div className="prof-pb">
              {!appData ? (
                <button className="fill-btn" onClick={() => navigate('/apply')}>তথ্য দাও →</button>
              ) : editSection === 'guardian' ? (
                <div>
                  <div className="prof-frow2">
                    <div className="prof-fg"><label>অভিভাবকের নাম</label><input className="prof-fi" name="guardian_name" value={editForm.guardian_name} onChange={handleEditChange}/></div>
                    <div className="prof-fg"><label>সম্পর্ক</label>
                      <select className="prof-fi" name="guardian_relation" value={editForm.guardian_relation} onChange={handleEditChange}>
                        <option>পিতা</option><option>মাতা</option><option>ভাই</option><option>বোন</option><option>চাচা/মামা</option><option>অন্যান্য</option>
                      </select>
                    </div>
                  </div>
                  <div className="prof-frow2">
                    <div className="prof-fg"><label>মোবাইল নম্বর</label><input className="prof-fi" name="guardian_phone" value={editForm.guardian_phone} onChange={handleEditChange}/></div>
                    <div className="prof-fg"><label>বার্ষিক আয়</label><input className="prof-fi" name="guardian_income" value={editForm.guardian_income} onChange={handleEditChange}/></div>
                  </div>
                  <div className="prof-fg"><label>পেশা</label>
                    <select className="prof-fi" name="guardian_job" value={editForm.guardian_job} onChange={handleEditChange}>
                      <option>সরকারি চাকরি</option><option>বেসরকারি চাকরি</option><option>ব্যবসা</option><option>কৃষি</option><option>শিক্ষকতা</option><option>অন্যান্য</option>
                    </select>
                  </div>
                  <div className="prof-btn-row">
                    <button className="prof-cancel-btn" onClick={() => setEditSection(null)}>বাতিল</button>
                    <button className="prof-save-btn" onClick={handleSave} disabled={saving}>{saving ? '...' : '✓ Save'}</button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="info-row"><span>অভিভাবকের নাম</span><b>{appData.guardian_name || '—'}</b></div>
                  <div className="info-row"><span>সম্পর্ক</span><b>{appData.guardian_relation || '—'}</b></div>
                  <div className="info-row"><span>মোবাইল</span><b>{appData.guardian_phone || '—'}</b></div>
                  <div className="info-row"><span>বার্ষিক আয়</span><b>{appData.guardian_income ? `৳ ${appData.guardian_income}` : '—'}</b></div>
                  <div className="info-row"><span>পেশা</span><b>{appData.guardian_job || '—'}</b></div>
                </>
              )}
            </div>
          </div>

        </div>

        {/* MAIN CONTENT — Recommendations */}
        <div className="profile-main">
          {!appData ? (
            <div className="prof-panel">
              <div className="prof-ph"><h3>📋 তথ্য পূরণ করো</h3></div>
              <div className="prof-pb" style={{ textAlign: 'center', padding: '32px 20px' }}>
                <div style={{ fontSize: 48, marginBottom: 16 }}>📝</div>
                <h3 style={{ fontSize: 18, color: '#0B3D6E', marginBottom: 8 }}>তোমার তথ্য দাও</h3>
                <p style={{ fontSize: 13, color: '#5a7a99', marginBottom: 20, lineHeight: 1.7 }}>
                  SSC, HSC তথ্য ও ব্যক্তিগত তথ্য দিলে আমরা automatically তোমার জন্য eligible universities recommend করবো।
                </p>
                <button className="fill-btn large" onClick={() => navigate('/apply')}>তথ্য দেওয়া শুরু করো →</button>
              </div>
            </div>
          ) : (
            <div className="prof-panel">
              <div className="prof-rec-top">
                <div>
                  <h3>🏛️ তোমার জন্য Recommended Universities</h3>
                  <p>মোট GPA {totalGpa.toFixed(2)} এর উপর ভিত্তি করে suggest করা হয়েছে</p>
                </div>
                <div className="gpa-pills">
                  <span className="gpa-pill">SSC {appData.ssc_gpa}</span>
                  <span className="gpa-pill">HSC {appData.hsc_gpa}</span>
                </div>
              </div>
              <div className="prof-pb">
                {recommended.length === 0 && (
                  <div style={{ textAlign: 'center', padding: 24, color: '#5a7a99', fontSize: 13 }}>
                    তোমার GPA অনুযায়ী কোনো university match হয়নি।
                  </div>
                )}
                {highMatch.length > 0 && (
                  <>
                    <div className="rec-section-label green">✨ উচ্চ সম্ভাবনা</div>
                    {highMatch.map(u => <RecCard key={u.id} uni={u} match="high" navigate={navigate}/>)}
                  </>
                )}
                {otherMatch.length > 0 && (
                  <>
                    <div className="rec-section-label amber">⚡ অন্যান্য বিকল্প</div>
                    {otherMatch.map(u => <RecCard key={u.id} uni={u} match="mid" navigate={navigate}/>)}
                  </>
                )}
              </div>
            </div>
          )}

          {/* My Requests */}
          {requests.length > 0 && (
            <div className="prof-panel" style={{ marginTop: 16 }}>
              <div className="prof-ph"><h3>📋 আমার Apply Requests</h3></div>
              <div style={{ padding: 0 }}>
                {requests.map(r => (
                  <div key={r.id} style={{ padding: '14px 16px', borderBottom: '0.5px solid #f0f5fb' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 700, color: '#0B3D6E', marginBottom: 3 }}>
                          {r.university_name} ({r.short_name})
                        </div>
                        <div style={{ fontSize: 11, color: '#5a7a99' }}>{r.category}</div>
                      </div>
                      <div style={{ fontSize: 10, fontWeight: 700, background: '#f0f6ff', color: '#0B3D6E', padding: '3px 8px', borderRadius: 4 }}>
                        {r.tracking_id}
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      {['pending','processing','submitted','done'].map((step, idx) => {
                        const steps    = ['pending','processing','submitted','done'];
                        const current  = steps.indexOf(r.status);
                        const isDone   = idx < current;
                        const isActive = idx === current;
                        return (
                          <React.Fragment key={step}>
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                              <div style={{
                                width: 24, height: 24, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                fontSize: 11, fontWeight: 700,
                                background: isDone ? '#4caf50' : isActive ? '#F4A017' : '#fff',
                                color: (isDone || isActive) ? (isActive ? '#072C52' : '#fff') : '#c8daf0',
                                border: `2px solid ${isDone ? '#4caf50' : isActive ? '#F4A017' : '#c8daf0'}`,
                              }}>
                                {isDone ? '✓' : idx + 1}
                              </div>
                              <div style={{
                                fontSize: 9, whiteSpace: 'nowrap',
                                color: isDone ? '#4caf50' : isActive ? '#F4A017' : '#8aadcc',
                                fontWeight: (isDone || isActive) ? 700 : 400,
                              }}>
                                {['Request','Processing','Submitted','Done'][idx]}
                              </div>
                            </div>
                            {idx < 3 && (
                              <div style={{ height: 2, flex: 1, background: isDone ? '#4caf50' : '#c8daf0', marginBottom: 18 }}/>
                            )}
                          </React.Fragment>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}

function RecCard({ uni, match, navigate }) {
  const catIcon = { public:'🏫', private:'🏢', medical:'🏥', gst:'📚', national:'🎓' };
  return (
    <div className="rec-card">
      <div className="rec-card-top">
        <div>
          <div className="rec-uni">{catIcon[uni.category] || '🏛️'} {uni.name} ({uni.short_name})</div>
          <div className="rec-meta">📍 {uni.location} · {uni.category} · আসন: {uni.seats || '—'}</div>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexShrink: 0 }}>
          <span className={`match-badge ${match === 'high' ? 'match-high' : 'match-mid'}`}>
            {match === 'high' ? '✓ উপযুক্ত' : 'বিবেচনা করো'}
          </span>
          <button className="apply-sm-btn" onClick={() => navigate(`/universities?category=${uni.category}`)}>বিস্তারিত →</button>
        </div>
      </div>
      <div className="unit-chips">
        {(uni.units || []).slice(0, 5).map((u, i) => <span key={i} className="uc">{u.name || u}</span>)}
      </div>
      <div className="rec-deadline">
        ⏰ Deadline: {uni.deadline ? new Date(uni.deadline).toLocaleDateString('en-GB', { day:'numeric', month:'short', year:'numeric' }) : '—'}
        {uni.info?.gpa && ` · ন্যূনতম GPA: ${uni.info.gpa}`}
      </div>
    </div>
  );
}
