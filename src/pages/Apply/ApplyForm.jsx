import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/config';
import './Apply.css';

const BOARDS = ['ঢাকা','চট্টগ্রাম','রাজশাহী','কুমিল্লা','যশোর','বরিশাল','সিলেট','দিনাজপুর','ময়মনসিংহ'];

const emptyForm = {
  // Step 1
  ssc_roll:'', ssc_reg:'', ssc_year:'2024', ssc_board:'ঢাকা', ssc_gpa:'',
  hsc_roll:'', hsc_reg:'', hsc_year:'2024', hsc_board:'ঢাকা', hsc_gpa:'',
  // Step 2
  full_name:'', full_name_en:'', dob:'', gender:'পুরুষ',
  father_name:'', mother_name:'',
  guardian_name:'', guardian_relation:'পিতা', guardian_phone:'', guardian_income:'', guardian_job:'সরকারি চাকরি',
  address:'', postal_code:'', phone:'', email:'',
  id_type:'জন্ম নিবন্ধন সনদ', id_number:'',
};

export default function ApplyForm() {
  const navigate  = useNavigate();
  const [step,    setStep]    = useState(1);
  const [form,    setForm]    = useState(emptyForm);
  const [loading, setLoading] = useState(false);
  const [msg,     setMsg]     = useState('');
  const [appId,   setAppId]   = useState('');

  // Photo & docs state
  const [photo,    setPhoto]    = useState(null);
  const [photoUrl, setPhotoUrl] = useState('');
  const [docs,     setDocs]     = useState({ ssc: null, hsc: null, nid: null });
  const [docUrls,  setDocUrls]  = useState({ ssc: '', hsc: '', nid: '' });

  const photoRef = useRef();
  const sscRef   = useRef();
  const hscRef   = useRef();
  const nidRef   = useRef();

  const handle = e => setForm({ ...form, [e.target.name]: e.target.value });

  const showMsg = (text) => { setMsg(text); setTimeout(() => setMsg(''), 4000); };

  // Photo preview
  const handlePhoto = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setPhoto(file);
    setPhotoUrl(URL.createObjectURL(file));
  };

  // Doc preview
  const handleDoc = (type, e) => {
    const file = e.target.files[0];
    if (!file) return;
    setDocs(prev => ({ ...prev, [type]: file }));
    setDocUrls(prev => ({ ...prev, [type]: file.name }));
  };

  // Validate step
  const validateStep = () => {
    if (step === 1) {
      if (!form.ssc_roll || !form.ssc_gpa || !form.hsc_roll || !form.hsc_gpa)
        return showMsg('❌ SSC ও HSC এর Roll ও GPA দাও');
      return true;
    }
    if (step === 2) {
      if (!form.full_name || !form.full_name_en || !form.dob || !form.father_name || !form.guardian_phone)
        return showMsg('❌ সব আবশ্যক তথ্য দাও');
      return true;
    }
    if (step === 3) {
      if (!photo) return showMsg('❌ ছবি upload করো');
      if (!docs.ssc) return showMsg('❌ SSC document upload করো');
      if (!docs.hsc) return showMsg('❌ HSC document upload করো');
      if (!docs.nid) return showMsg('❌ NID/জন্ম নিবন্ধন upload করো');
      return true;
    }
    return true;
  };

  const next = () => { if (validateStep()) setStep(s => s + 1); };
  const back = () => setStep(s => s - 1);

  // Submit
  const handleSubmit = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const fd    = new FormData();

      // Append all form fields
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));

      // Append files
      if (photo)    fd.append('photo', photo);
      if (docs.ssc) fd.append('ssc_doc', docs.ssc);
      if (docs.hsc) fd.append('hsc_doc', docs.hsc);
      if (docs.nid) fd.append('nid_doc', docs.nid);

      const res = await fetch('http://localhost:5001/api/applications', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: fd,
      });

      const data = await res.json();
      if (res.ok) {
        setAppId(data.app_id || 'BDA-2025-' + String(data.id).padStart(6, '0'));
        setStep(5);
      } else {
        showMsg('❌ ' + (data.error || 'Error হয়েছে'));
      }
    } catch {
      showMsg('❌ Server এ connect হচ্ছে না');
    }
    setLoading(false);
  };

  const progress = { 1: 25, 2: 50, 3: 75, 4: 90, 5: 100 };

  return (
    <div className="apply-page">
      {/* Progress */}
      <div className="apply-prog-bar">
        <div className="apply-prog-fill" style={{ width: progress[step] + '%' }} />
      </div>

      {/* Steps indicator */}
      {step < 5 && (
        <div className="apply-steps">
          {[
            { n: 1, label: 'একাডেমিক' },
            { n: 2, label: 'ব্যক্তিগত' },
            { n: 3, label: 'ছবি ও Docs' },
            { n: 4, label: 'Confirm' },
          ].map((s, idx) => (
            <React.Fragment key={s.n}>
              <div className="apply-step">
                <div className={`apply-sc ${step > s.n ? 'done' : step === s.n ? 'active' : ''}`}>
                  {step > s.n ? '✓' : s.n}
                </div>
                <div className={`apply-sl ${step > s.n ? 'done' : step === s.n ? 'active' : ''}`}>
                  {s.label}
                </div>
              </div>
              {idx < 3 && <div className={`apply-sline ${step > s.n ? 'done' : ''}`} />}
            </React.Fragment>
          ))}
        </div>
      )}

      {msg && <div className="apply-msg">{msg}</div>}

      <div className="apply-card">

        {/* ── STEP 1: Academic ── */}
        {step === 1 && (
          <>
            <div className="apply-card-title">একাডেমিক তথ্য</div>
            <div className="apply-card-sub">তোমার SSC ও HSC পরীক্ষার তথ্য দাও</div>

            <div className="apply-sec-lbl">SSC পরীক্ষার তথ্য</div>
            <div className="apply-row2">
              <div className="apply-fg"><label>Roll Number *</label><input className="apply-fi" name="ssc_roll" value={form.ssc_roll} onChange={handle} placeholder="123456"/></div>
              <div className="apply-fg"><label>Registration Number *</label><input className="apply-fi" name="ssc_reg" value={form.ssc_reg} onChange={handle} placeholder="1234567890"/></div>
            </div>
            <div className="apply-row3">
              <div className="apply-fg"><label>বছর *</label>
                <select className="apply-fi" name="ssc_year" value={form.ssc_year} onChange={handle}>
                  {['2024','2023','2022','2021','2020'].map(y => <option key={y}>{y}</option>)}
                </select>
              </div>
              <div className="apply-fg"><label>বোর্ড *</label>
                <select className="apply-fi" name="ssc_board" value={form.ssc_board} onChange={handle}>
                  {BOARDS.map(b => <option key={b}>{b}</option>)}
                </select>
              </div>
              <div className="apply-fg"><label>GPA *</label><input className="apply-fi" name="ssc_gpa" value={form.ssc_gpa} onChange={handle} placeholder="5.00"/></div>
            </div>

            <hr className="apply-divider"/>

            <div className="apply-sec-lbl">HSC পরীক্ষার তথ্য</div>
            <div className="apply-row2">
              <div className="apply-fg"><label>Roll Number *</label><input className="apply-fi" name="hsc_roll" value={form.hsc_roll} onChange={handle} placeholder="654321"/></div>
              <div className="apply-fg"><label>Registration Number *</label><input className="apply-fi" name="hsc_reg" value={form.hsc_reg} onChange={handle} placeholder="0987654321"/></div>
            </div>
            <div className="apply-row3">
              <div className="apply-fg"><label>বছর *</label>
                <select className="apply-fi" name="hsc_year" value={form.hsc_year} onChange={handle}>
                  {['2024','2023','2022'].map(y => <option key={y}>{y}</option>)}
                </select>
              </div>
              <div className="apply-fg"><label>বোর্ড *</label>
                <select className="apply-fi" name="hsc_board" value={form.hsc_board} onChange={handle}>
                  {BOARDS.map(b => <option key={b}>{b}</option>)}
                </select>
              </div>
              <div className="apply-fg"><label>GPA *</label><input className="apply-fi" name="hsc_gpa" value={form.hsc_gpa} onChange={handle} placeholder="5.00"/></div>
            </div>

            <div className="apply-btn-row">
              <span className="apply-note">* আবশ্যক</span>
              <button className="apply-btn-next" onClick={next}>পরবর্তী →</button>
            </div>
          </>
        )}

        {/* ── STEP 2: Personal ── */}
        {step === 2 && (
          <>
            <div className="apply-card-title">ব্যক্তিগত তথ্য</div>
            <div className="apply-card-sub">তোমার ও অভিভাবকের তথ্য দাও</div>

            <div className="apply-sec-lbl">প্রার্থীর তথ্য</div>
            <div className="apply-row2">
              <div className="apply-fg"><label>পূর্ণ নাম (বাংলায়) *</label><input className="apply-fi" name="full_name" value={form.full_name} onChange={handle} placeholder="মোঃ রাহুল ইসলাম"/></div>
              <div className="apply-fg"><label>Full Name (English) *</label><input className="apply-fi" name="full_name_en" value={form.full_name_en} onChange={handle} placeholder="Md. Rahul Islam"/></div>
            </div>
            <div className="apply-row2">
              <div className="apply-fg"><label>জন্ম তারিখ *</label><input className="apply-fi" type="date" name="dob" value={form.dob} onChange={handle}/></div>
              <div className="apply-fg"><label>লিঙ্গ *</label>
                <select className="apply-fi" name="gender" value={form.gender} onChange={handle}>
                  <option>পুরুষ</option><option>মহিলা</option><option>অন্যান্য</option>
                </select>
              </div>
            </div>

            <hr className="apply-divider"/>
            <div className="apply-sec-lbl">পিতা-মাতার তথ্য</div>
            <div className="apply-row2">
              <div className="apply-fg"><label>পিতার নাম *</label><input className="apply-fi" name="father_name" value={form.father_name} onChange={handle} placeholder="পিতার পূর্ণ নাম"/></div>
              <div className="apply-fg"><label>মাতার নাম *</label><input className="apply-fi" name="mother_name" value={form.mother_name} onChange={handle} placeholder="মাতার পূর্ণ নাম"/></div>
            </div>

            <hr className="apply-divider"/>
            <div className="apply-sec-lbl">অভিভাবকের তথ্য</div>
            <div className="apply-row2">
              <div className="apply-fg"><label>অভিভাবকের নাম *</label><input className="apply-fi" name="guardian_name" value={form.guardian_name} onChange={handle} placeholder="অভিভাবকের পূর্ণ নাম"/></div>
              <div className="apply-fg"><label>সম্পর্ক *</label>
                <select className="apply-fi" name="guardian_relation" value={form.guardian_relation} onChange={handle}>
                  <option>পিতা</option><option>মাতা</option><option>ভাই</option><option>বোন</option><option>চাচা/মামা</option><option>অন্যান্য</option>
                </select>
              </div>
            </div>
            <div className="apply-row2">
              <div className="apply-fg"><label>মোবাইল নম্বর *</label><input className="apply-fi" type="tel" name="guardian_phone" value={form.guardian_phone} onChange={handle} placeholder="01XXXXXXXXX"/></div>
              <div className="apply-fg"><label>বার্ষিক আয় *</label>
                <div style={{ position: 'relative' }}>
                  <span style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: '#5a7a99', fontSize: 12, fontWeight: 600 }}>৳</span>
                  <input className="apply-fi" type="number" name="guardian_income" value={form.guardian_income} onChange={handle} placeholder="300000" style={{ paddingLeft: 26 }}/>
                </div>
              </div>
            </div>
            <div className="apply-fg"><label>পেশা</label>
              <select className="apply-fi" name="guardian_job" value={form.guardian_job} onChange={handle}>
                <option>সরকারি চাকরি</option><option>বেসরকারি চাকরি</option><option>ব্যবসা</option><option>কৃষি</option><option>শিক্ষকতা</option><option>অন্যান্য</option>
              </select>
            </div>

            <hr className="apply-divider"/>
            <div className="apply-sec-lbl">যোগাযোগ ও পরিচয়পত্র</div>
            <div className="apply-fg"><label>স্থায়ী ঠিকানা *</label><input className="apply-fi" name="address" value={form.address} onChange={handle} placeholder="গ্রাম/এলাকা, উপজেলা, জেলা"/></div>
            <div className="apply-row3">
              <div className="apply-fg"><label>পোস্টাল কোড *</label><input className="apply-fi" name="postal_code" value={form.postal_code} onChange={handle} placeholder="1207"/></div>
              <div className="apply-fg"><label>মোবাইল *</label><input className="apply-fi" name="phone" value={form.phone} onChange={handle} placeholder="01XXXXXXXXX"/></div>
              <div className="apply-fg"><label>ইমেইল</label><input className="apply-fi" name="email" value={form.email} onChange={handle} placeholder="email@gmail.com"/></div>
            </div>
            <div className="apply-row2">
              <div className="apply-fg"><label>পরিচয়পত্রের ধরন *</label>
                <select className="apply-fi" name="id_type" value={form.id_type} onChange={handle}>
                  <option>জন্ম নিবন্ধন সনদ</option><option>NID</option>
                </select>
              </div>
              <div className="apply-fg"><label>নম্বর *</label><input className="apply-fi" name="id_number" value={form.id_number} onChange={handle} placeholder="পরিচয়পত্র নম্বর"/></div>
            </div>

            <div className="apply-btn-row">
              <button className="apply-btn-back" onClick={back}>← পিছনে</button>
              <button className="apply-btn-next" onClick={next}>পরবর্তী →</button>
            </div>
          </>
        )}

        {/* ── STEP 3: Photo & Docs ── */}
        {step === 3 && (
          <>
            <div className="apply-card-title">ছবি ও Documents</div>
            <div className="apply-card-sub">তোমার ছবি ও প্রয়োজনীয় কাগজপত্র upload করো</div>

            {/* Photo */}
            <div className="apply-sec-lbl">প্রার্থীর ছবি (Passport Size) *</div>
            <div className="apply-photo-center">
              <div className="apply-photo-preview">
                {photoUrl ? <img src={photoUrl} alt="preview" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 8 }}/> : '📷'}
              </div>
              <input ref={photoRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handlePhoto}/>
              <div className="apply-upload-opts">
                <div className="apply-uopt" onClick={() => { photoRef.current.setAttribute('capture','user'); photoRef.current.click(); }}>
                  <div className="apply-uicon">📸</div>
                  <div className="apply-utitle">Camera তুলুন</div>
                  <div className="apply-usub">Live photo তোলো</div>
                </div>
                <div className="apply-uopt" onClick={() => { photoRef.current.removeAttribute('capture'); photoRef.current.click(); }}>
                  <div className="apply-uicon">🖼️</div>
                  <div className="apply-utitle">File Upload</div>
                  <div className="apply-usub">JPG, PNG (max 2MB)</div>
                </div>
              </div>
              {photoUrl && <p className="apply-upload-done">✓ ছবি upload হয়েছে</p>}
            </div>

            <hr className="apply-divider"/>
            <div className="apply-sec-lbl">Documents Upload</div>

            {/* SSC Doc */}
            <div className="apply-doc-section">
              <div className="apply-doc-label">SSC সনদ/মার্কশিট *</div>
              <input ref={sscRef} type="file" accept="image/*,.pdf" style={{ display: 'none' }} onChange={e => handleDoc('ssc', e)}/>
              <div className="apply-upload-opts">
                <div className={`apply-uopt ${docUrls.ssc ? 'done' : ''}`} onClick={() => { sscRef.current.setAttribute('capture','environment'); sscRef.current.click(); }}>
                  <div className="apply-uicon">{docUrls.ssc ? '✓' : '📷'}</div>
                  <div className="apply-utitle" style={{ color: docUrls.ssc ? '#2e7d32' : '' }}>{docUrls.ssc ? 'Uploaded' : 'ছবি তুলুন'}</div>
                  <div className="apply-usub">Document এর ছবি</div>
                </div>
                <div className={`apply-uopt ${docUrls.ssc ? 'done' : ''}`} onClick={() => { sscRef.current.removeAttribute('capture'); sscRef.current.click(); }}>
                  <div className="apply-uicon">{docUrls.ssc ? '✓' : '📄'}</div>
                  <div className="apply-utitle" style={{ color: docUrls.ssc ? '#2e7d32' : '' }}>{docUrls.ssc ? docUrls.ssc : 'PDF Upload'}</div>
                  <div className="apply-usub">PDF ফাইল দাও</div>
                </div>
              </div>
            </div>

            {/* HSC Doc */}
            <div className="apply-doc-section">
              <div className="apply-doc-label">HSC সনদ/মার্কশিট *</div>
              <input ref={hscRef} type="file" accept="image/*,.pdf" style={{ display: 'none' }} onChange={e => handleDoc('hsc', e)}/>
              <div className="apply-upload-opts">
                <div className={`apply-uopt ${docUrls.hsc ? 'done' : ''}`} onClick={() => { hscRef.current.setAttribute('capture','environment'); hscRef.current.click(); }}>
                  <div className="apply-uicon">{docUrls.hsc ? '✓' : '📷'}</div>
                  <div className="apply-utitle" style={{ color: docUrls.hsc ? '#2e7d32' : '' }}>{docUrls.hsc ? 'Uploaded' : 'ছবি তুলুন'}</div>
                  <div className="apply-usub">Document এর ছবি</div>
                </div>
                <div className={`apply-uopt ${docUrls.hsc ? 'done' : ''}`} onClick={() => { hscRef.current.removeAttribute('capture'); hscRef.current.click(); }}>
                  <div className="apply-uicon">{docUrls.hsc ? '✓' : '📄'}</div>
                  <div className="apply-utitle" style={{ color: docUrls.hsc ? '#2e7d32' : '' }}>{docUrls.hsc ? docUrls.hsc : 'PDF Upload'}</div>
                  <div className="apply-usub">PDF ফাইল দাও</div>
                </div>
              </div>
            </div>

            {/* NID Doc */}
            <div className="apply-doc-section">
              <div className="apply-doc-label">NID / জন্ম নিবন্ধন সনদ *</div>
              <input ref={nidRef} type="file" accept="image/*,.pdf" style={{ display: 'none' }} onChange={e => handleDoc('nid', e)}/>
              <div className="apply-upload-opts">
                <div className={`apply-uopt ${docUrls.nid ? 'done' : ''}`} onClick={() => { nidRef.current.setAttribute('capture','environment'); nidRef.current.click(); }}>
                  <div className="apply-uicon">{docUrls.nid ? '✓' : '📷'}</div>
                  <div className="apply-utitle" style={{ color: docUrls.nid ? '#2e7d32' : '' }}>{docUrls.nid ? 'Uploaded' : 'ছবি তুলুন'}</div>
                  <div className="apply-usub">Document এর ছবি</div>
                </div>
                <div className={`apply-uopt ${docUrls.nid ? 'done' : ''}`} onClick={() => { nidRef.current.removeAttribute('capture'); nidRef.current.click(); }}>
                  <div className="apply-uicon">{docUrls.nid ? '✓' : '📄'}</div>
                  <div className="apply-utitle" style={{ color: docUrls.nid ? '#2e7d32' : '' }}>{docUrls.nid ? docUrls.nid : 'PDF Upload'}</div>
                  <div className="apply-usub">PDF ফাইল দাও</div>
                </div>
              </div>
            </div>

            <div className="apply-btn-row">
              <button className="apply-btn-back" onClick={back}>← পিছনে</button>
              <button className="apply-btn-next" onClick={next}>পরবর্তী →</button>
            </div>
          </>
        )}

        {/* ── STEP 4: Confirm ── */}
        {step === 4 && (
          <>
            <div className="apply-card-title">নিশ্চিতকরণ</div>
            <div className="apply-card-sub">সব তথ্য সঠিক আছে কিনা দেখো</div>

            <div className="apply-confirm-box">
              <div className="apply-confirm-label">একাডেমিক তথ্য</div>
              <div className="apply-confirm-grid">
                <div><span>SSC Roll:</span> <b>{form.ssc_roll}</b></div>
                <div><span>SSC GPA:</span> <b>{form.ssc_gpa}</b></div>
                <div><span>SSC Board:</span> <b>{form.ssc_board}</b></div>
                <div><span>SSC Year:</span> <b>{form.ssc_year}</b></div>
                <div><span>HSC Roll:</span> <b>{form.hsc_roll}</b></div>
                <div><span>HSC GPA:</span> <b>{form.hsc_gpa}</b></div>
                <div><span>HSC Board:</span> <b>{form.hsc_board}</b></div>
                <div><span>HSC Year:</span> <b>{form.hsc_year}</b></div>
              </div>
            </div>

            <div className="apply-confirm-box">
              <div className="apply-confirm-label">ব্যক্তিগত তথ্য</div>
              <div className="apply-confirm-grid">
                <div><span>নাম:</span> <b>{form.full_name}</b></div>
                <div><span>জন্ম:</span> <b>{form.dob}</b></div>
                <div><span>পিতা:</span> <b>{form.father_name}</b></div>
                <div><span>মাতা:</span> <b>{form.mother_name}</b></div>
                <div><span>অভিভাবক:</span> <b>{form.guardian_name}</b></div>
                <div><span>মোবাইল:</span> <b>{form.guardian_phone}</b></div>
              </div>
            </div>

            <div className="apply-confirm-box">
              <div className="apply-confirm-label">Documents</div>
              <div className="apply-confirm-grid">
                <div><span>ছবি:</span> <b style={{ color: '#2e7d32' }}>✓ Uploaded</b></div>
                <div><span>SSC Doc:</span> <b style={{ color: '#2e7d32' }}>✓ Uploaded</b></div>
                <div><span>HSC Doc:</span> <b style={{ color: '#2e7d32' }}>✓ Uploaded</b></div>
                <div><span>NID/Birth:</span> <b style={{ color: '#2e7d32' }}>✓ Uploaded</b></div>
              </div>
            </div>

            <div className="apply-warning">
              ⚠️ Submit করার পর তথ্য পরিবর্তন করা যাবে না। ভালোভাবে যাচাই করো।
            </div>

            <div className="apply-btn-row">
              <button className="apply-btn-back" onClick={back}>← পিছনে</button>
              <button className="apply-btn-submit" onClick={handleSubmit} disabled={loading}>
                {loading ? 'Submit হচ্ছে...' : '✓ Submit করো'}
              </button>
            </div>
          </>
        )}

        {/* ── SUCCESS ── */}
        {step === 5 && (
          <div className="apply-success">
            <div className="apply-success-icon">🎉</div>
            <h2>তথ্য সফলভাবে জমা হয়েছে!</h2>
            <p>তোমার তথ্য সফলভাবে জমা দেওয়া হয়েছে।<br/>এখন তোমার Profile এ eligible universities দেখতে পাবে।</p>
            <div className="apply-app-id">Application ID: {appId}</div>
            <button className="apply-goto-profile" onClick={() => navigate('/profile')}>
              My Profile এ যাও →
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
