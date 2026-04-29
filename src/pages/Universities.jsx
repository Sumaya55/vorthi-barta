import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { universityService } from '../api/services';
import './Universities.css';

const CATEGORIES = [
  { key: 'public',   icon: '🏫', title: 'Public University',  sub: 'সরকারি বিশ্ববিদ্যালয়',   color: '#0B3D6E', badge: 'Public'   },
  { key: 'private',  icon: '🏢', title: 'Private University', sub: 'বেসরকারি বিশ্ববিদ্যালয়',  color: '#4a148c', badge: 'Private'  },
  { key: 'medical',  icon: '🏥', title: 'Medical College',    sub: 'সরকারি মেডিকেল কলেজ',     color: '#b71c1c', badge: 'Medical'  },
  { key: 'gst',      icon: '📚', title: 'GST (গুচ্ছ)',        sub: 'গুচ্ছ ভর্তি পরীক্ষা',     color: '#1b5e20', badge: 'GST'      },
  { key: 'national', icon: '🎓', title: 'National Colleges',  sub: 'জাতীয় বিশ্ববিদ্যালয়',   color: '#e65100', badge: 'National' },
];

const fallbackUniversities = [
  { id:1,  short_name:'DU',   name:'ঢাকা বিশ্ববিদ্যালয়',               category:'public',   location:'ঢাকা',        seats:'৭,৫৩৬',    deadline:'2025-05-15',
    units:[
      { name:'ক ইউনিট', dept:'বিজ্ঞান অনুষদ',      seats:'১,৮০০', fee:'১,০০০ টাকা', gpa:'8.00', subjects:'Physics, Chemistry, Math, Biology', open:'2025-05-01', deadline:'2025-05-15', exam:'2025-06-20' },
      { name:'খ ইউনিট', dept:'মানবিক অনুষদ',       seats:'২,২০০', fee:'১,০০০ টাকা', gpa:'7.50', subjects:'Bangla, English, History, Philosophy', open:'2025-05-01', deadline:'2025-05-20', exam:'2025-06-22' },
      { name:'গ ইউনিট', dept:'ব্যবসায় শিক্ষা',     seats:'১,২০০', fee:'১,০০০ টাকা', gpa:'7.50', subjects:'Accounting, Finance, Management', open:'2025-05-01', deadline:'2025-05-18', exam:'2025-06-25' },
      { name:'ঘ ইউনিট', dept:'সমাজবিজ্ঞান',        seats:'৯০০',   fee:'১,০০০ টাকা', gpa:'7.00', subjects:'Economics, Sociology, Political Science', open:'2025-05-01', deadline:'2025-05-22', exam:'2025-06-28' },
    ],
    info:{ fee:'১,০০০ টাকা', exam:'জুন ২০২৫', website:'du.ac.bd', gpa:'SSC+HSC ≥ 8.00' }
  },
  { id:2,  short_name:'BUET', name:'বাংলাদেশ প্রকৌশল বিশ্ববিদ্যালয়',  category:'public',   location:'ঢাকা',        seats:'১,২০০',    deadline:'2025-05-20',
    units:[
      { name:'Engineering', dept:'Engineering Faculty', seats:'১,০০০', fee:'১,৫০০ টাকা', gpa:'9.00', subjects:'CSE, EEE, ME, CE, ChE', open:'2025-05-01', deadline:'2025-05-20', exam:'2025-06-15' },
      { name:'Architecture', dept:'Architecture Faculty', seats:'২০০', fee:'১,৫০০ টাকা', gpa:'9.00', subjects:'Architecture, Urban Planning', open:'2025-05-01', deadline:'2025-05-20', exam:'2025-06-15' },
    ],
    info:{ fee:'১,৫০০ টাকা', exam:'জুন ২০২৫', website:'buet.ac.bd', gpa:'SSC+HSC ≥ 9.00' }
  },
  { id:3,  short_name:'NSU',  name:'নর্থ সাউথ ইউনিভার্সিটি',            category:'private',  location:'ঢাকা',        seats:'৩,০০০',    deadline:'2025-06-05',
    units:[
      { name:'School of Business',    dept:'Business & Economics', seats:'১,২০০', fee:'১,০০০ টাকা', gpa:'6.00', subjects:'BBA, Economics, Accounting', open:'2025-05-01', deadline:'2025-06-05', exam:'Rolling' },
      { name:'School of Engineering', dept:'Engineering',          seats:'৮০০',   fee:'১,০০০ টাকা', gpa:'6.00', subjects:'CSE, EEE, ECE, CE', open:'2025-05-01', deadline:'2025-06-05', exam:'Rolling' },
    ],
    info:{ fee:'১,০০০ টাকা', exam:'Rolling Admission', website:'northsouth.edu', gpa:'SSC+HSC ≥ 6.00' }
  },
  { id:4,  short_name:'DMCH', name:'ঢাকা মেডিকেল কলেজ',                 category:'medical',  location:'ঢাকা',        seats:'২৩০',      deadline:'2025-06-15',
    units:[
      { name:'MBBS', dept:'Medical Faculty', seats:'২৩০', fee:'১,০০০ টাকা', gpa:'9.00', subjects:'Biology, Chemistry, Physics', open:'2025-06-01', deadline:'2025-06-15', exam:'2025-07-20' },
    ],
    info:{ fee:'১,০০০ টাকা', exam:'জুলাই ২০২৫', website:'dmc.gov.bd', gpa:'SSC+HSC ≥ 9.00' }
  },
  { id:5,  short_name:'JnU',  name:'জগন্নাথ বিশ্ববিদ্যালয়',            category:'gst',      location:'ঢাকা',        seats:'২,০০০',    deadline:'2025-06-01',
    units:[
      { name:'A ইউনিট', dept:'বিজ্ঞান',    seats:'৭০০', fee:'৭০০ টাকা', gpa:'7.00', subjects:'Physics, Math, CSE, Chemistry', open:'2025-05-15', deadline:'2025-06-01', exam:'গুচ্ছ পরীক্ষা' },
      { name:'B ইউনিট', dept:'কলা',        seats:'৮০০', fee:'৭০০ টাকা', gpa:'7.00', subjects:'Bangla, English, History', open:'2025-05-15', deadline:'2025-06-01', exam:'গুচ্ছ পরীক্ষা' },
      { name:'C ইউনিট', dept:'বাণিজ্য',    seats:'৫০০', fee:'৭০০ টাকা', gpa:'7.00', subjects:'Accounting, Finance', open:'2025-05-15', deadline:'2025-06-01', exam:'গুচ্ছ পরীক্ষা' },
    ],
    info:{ fee:'৭০০ টাকা', exam:'গুচ্ছ পরীক্ষা', website:'jnu.ac.bd', gpa:'SSC+HSC ≥ 7.00' }
  },
  { id:6,  short_name:'NU',   name:'জাতীয় বিশ্ববিদ্যালয়',             category:'national', location:'সারাদেশ',     seats:'লক্ষাধিক', deadline:'2025-06-30',
    units:[
      { name:'BA', dept:'Arts', seats:'—', fee:'৩০০ টাকা', gpa:'5.00', subjects:'Bangla, English, History, Islamic Studies', open:'2025-06-01', deadline:'2025-06-30', exam:'ভর্তি পরীক্ষা নেই' },
      { name:'BSS', dept:'Social Science', seats:'—', fee:'৩০০ টাকা', gpa:'5.00', subjects:'Economics, Sociology, Political Science', open:'2025-06-01', deadline:'2025-06-30', exam:'ভর্তি পরীক্ষা নেই' },
      { name:'BSc', dept:'Science', seats:'—', fee:'৩০০ টাকা', gpa:'5.00', subjects:'Physics, Chemistry, Math, Biology', open:'2025-06-01', deadline:'2025-06-30', exam:'ভর্তি পরীক্ষা নেই' },
    ],
    info:{ fee:'৩০০ টাকা', exam:'ভর্তি পরীক্ষা নেই', website:'nu.ac.bd', gpa:'SSC+HSC ≥ 5.00' }
  },
];

function formatDate(d) {
  if (!d) return '—';
  if (d.length <= 10 && !d.includes('-')) return d;
  try { return new Date(d).toLocaleDateString('en-GB', { day:'numeric', month:'short', year:'numeric' }); } catch { return d; }
}

export default function Universities() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const [universities, setUniversities] = useState(fallbackUniversities);
  const [loading,      setLoading]      = useState(true);
  const [search,       setSearch]       = useState('');
  const [activeCategory, setActiveCategory] = useState(searchParams.get('category') || 'public');
  const [selectedUni,  setSelectedUni]  = useState(null);
  const [activeUnit,   setActiveUnit]   = useState(0);
  const [pendingUniId, setPendingUniId] = useState(null);

  // Check login and eligibility
  const token   = localStorage.getItem('token');
  const isLoggedIn = !!token;

  // Get user's application GPA from localStorage or fetch
  const [userGpa, setUserGpa] = useState(null);

  useEffect(() => {
    if (isLoggedIn) {
      fetch('http://localhost:5001/api/applications/me', {
        headers: { Authorization: `Bearer ${token}` }
      })
        .then(r => r.json())
        .then(app => {
          if (app && app.ssc_gpa && app.hsc_gpa) {
            setUserGpa(parseFloat(app.ssc_gpa) + parseFloat(app.hsc_gpa));
          }
        })
        .catch(() => {});
    }
  }, [isLoggedIn]);

  useEffect(() => {
    const cat   = searchParams.get('category');
    const uniId = searchParams.get('uni');
    if (cat) setActiveCategory(cat);
    if (uniId) setPendingUniId(uniId);
  }, [searchParams]);
  
  useEffect(() => {
    if (pendingUniId && universities.length > 0) {
      const found = universities.find(u => String(u.id) === String(pendingUniId));
      if (found) {
        setActiveCategory(found.category);
        openModal(found);
        setPendingUniId(null);
      }
    }
  }, [pendingUniId, universities]);

  useEffect(() => {
    universityService.getAll()
      .then(data => { if (Array.isArray(data) && data.length) setUniversities(data); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleCategoryChange = (cat) => {
    setActiveCategory(cat);
    setSearchParams({ category: cat });
  };

  const openModal = (u) => {
    setSelectedUni(u);
    setActiveUnit(0);
  };

  const filtered = universities.filter(u => {
    const matchCat = u.category === activeCategory;
    const matchQ   = !search || u.name.toLowerCase().includes(search.toLowerCase()) || (u.short_name || '').toLowerCase().includes(search.toLowerCase());
    return matchCat && matchQ;
  });

  const currentCat = CATEGORIES.find(c => c.key === activeCategory);
  const units = selectedUni?.units || [];
  const currentUnit = units[activeUnit] || {};

  return (
    <div className="uni-page">
      <div className="uni-hero">
        <div className="breadcrumb">Home → <span>Universities</span></div>
        <h1>বিশ্ববিদ্যালয় তালিকা</h1>
        <p>Category অনুযায়ী সকল বিশ্ববিদ্যালয়ের বিস্তারিত তথ্য</p>
      </div>

      <div className="cat-tabs">
        {CATEGORIES.map(cat => {
          const count = universities.filter(u => u.category === cat.key).length;
          return (
            <div
              key={cat.key}
              className={`cat-tab ${activeCategory === cat.key ? 'active' : ''}`}
              style={activeCategory === cat.key ? { borderColor: cat.color, background: cat.color } : {}}
              onClick={() => handleCategoryChange(cat.key)}
            >
              <div className="ct-icon">{cat.icon}</div>
              <div className="ct-title">{cat.title}</div>
              <div className="ct-sub">{cat.sub}</div>
              <div className="ct-count" style={activeCategory === cat.key ? { background: 'rgba(255,255,255,0.2)', color: '#fff' } : {}}>{count}টি</div>
            </div>
          );
        })}
      </div>

      <div className="search-row">
        <input className="search-input" placeholder={`🔍  ${currentCat?.title} খোঁজো...`} value={search} onChange={e => setSearch(e.target.value)} />
        <span className="result-cnt">{filtered.length}টি বিশ্ববিদ্যালয়</span>
      </div>

      {loading ? (
        <div className="uni-grid">
          {[1,2,3,4,5,6].map(i => <div key={i} className="uni-skeleton" />)}
        </div>
      ) : (
        <div className="uni-grid">
          {filtered.map(u => (
            <div key={u.id} className="uni-card" onClick={() => openModal(u)}>
              <div className="uni-card-top" style={{ background: currentCat?.color || '#0B3D6E' }}>
                <div className="uni-short">{u.short_name}</div>
                <span className="uni-type-badge">{currentCat?.badge}</span>
              </div>
              <div className="uni-card-body">
                <div className="uni-name">{u.name}</div>
                <div className="uni-location">📍 {u.location}</div>
                <div className="uni-units">
                  {(u.units || []).map((unit, i) => (
                    <span key={i} className="unit-chip">{unit.name || unit}</span>
                  ))}
                </div>
                <div className="uni-meta">
                  <div className="uni-seats">আসন: <b>{u.seats}</b></div>
                  <div className="uni-deadline">⏰ {formatDate(u.deadline)}</div>
                </div>
              </div>
            </div>
          ))}
          {filtered.length === 0 && (
            <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: 40, color: '#5a7a99' }}>
              কোনো বিশ্ববিদ্যালয় পাওয়া যায়নি
            </div>
          )}
        </div>
      )}

      {/* Modal */}
      {selectedUni && (
        <div className="modal-bg" onClick={e => e.target.classList.contains('modal-bg') && setSelectedUni(null)}>
          <div className="modal-box">
            <div className="modal-header" style={{ background: currentCat?.color || '#0B3D6E' }}>
              <div>
                <h3>{selectedUni.name} ({selectedUni.short_name})</h3>
                <p>📍 {selectedUni.location} · {currentCat?.title} · {selectedUni.info?.website}</p>
              </div>
              <button className="close-btn" onClick={() => setSelectedUni(null)}>✕</button>
            </div>

            <div className="modal-body">
              {/* Overview */}
              <div className="overview-stats">
                <div className="os"><div className="os-num">{selectedUni.seats}</div><div className="os-lbl">মোট আসন</div></div>
                <div className="os"><div className="os-num">{units.length}টি</div><div className="os-lbl">মোট Unit</div></div>
                <div className="os"><div className="os-num" style={{ fontSize: 13 }}>{selectedUni.info?.gpa || '—'}</div><div className="os-lbl">ন্যূনতম GPA</div></div>
              </div>

              {/* Unit Tabs */}
              {units.length > 0 && (
                <>
                  <div className="unit-tabs-row">
                    {units.map((unit, i) => (
                      <div
                        key={i}
                        className={`unit-tab-btn ${activeUnit === i ? 'active' : ''}`}
                        style={activeUnit === i ? { background: currentCat?.color, borderColor: currentCat?.color } : {}}
                        onClick={() => setActiveUnit(i)}
                      >
                        {unit.name || unit}
                      </div>
                    ))}
                  </div>

                  {/* Unit Detail */}
                  <div className="unit-detail-box">
                    <div className="ud-header">
                      <div>
                        <div className="ud-name">{currentUnit.name}</div>
                        {currentUnit.dept && <div className="ud-dept">{currentUnit.dept}</div>}
                      </div>
                      {currentUnit.seats && <div className="seats-badge">আসন: {currentUnit.seats}</div>}
                    </div>

                    {currentUnit.subjects && (
                      <div className="ud-subjects">
                        <b>Subjects:</b> {currentUnit.subjects}
                      </div>
                    )}

                    <div className="ud-info-grid">
                      {currentUnit.seats && <div className="ud-item"><div className="ud-lbl">আসন সংখ্যা</div><div className="ud-val green">{currentUnit.seats}</div></div>}
                      {currentUnit.fee   && <div className="ud-item"><div className="ud-lbl">Application Fee</div><div className="ud-val amber">{currentUnit.fee}</div></div>}
                      {currentUnit.gpa   && <div className="ud-item"><div className="ud-lbl">ন্যূনতম GPA</div><div className="ud-val">{currentUnit.gpa}</div></div>}
                    </div>

                    <div className="ud-dates">
                      <div className="ud-date open">
                        <div className="ud-date-lbl">📅 Application Open</div>
                        <div className="ud-date-val">{formatDate(currentUnit.open)}</div>
                      </div>
                      <div className="ud-date deadline">
                        <div className="ud-date-lbl">⏰ Deadline</div>
                        <div className="ud-date-val">{formatDate(currentUnit.deadline)}</div>
                      </div>
                      <div className="ud-date exam">
                        <div className="ud-date-lbl">📝 Exam Date</div>
                        <div className="ud-date-val">{formatDate(currentUnit.exam)}</div>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Footer — always visible */}
            <div className="modal-footer">
              {(() => {
                // Check eligibility
                const minGpaStr = selectedUni.info?.gpa || '';
                const match     = minGpaStr.match(/[\d.]+/g);
                const minGpa    = match ? parseFloat(match[match.length - 1]) : 0;
                const isEligible = userGpa !== null && (minGpa === 0 || userGpa >= minGpa);

                if (!isLoggedIn) {
                  // Not logged in
                  return (
                    <button className="btn-apply-modal" onClick={() => navigate('/auth')}>
                      🔒 Login / Signup করো →
                    </button>
                  );
                } else if (userGpa === null) {
                  // Logged in but no application yet
                  return (
                    <button className="btn-apply-modal" onClick={() => navigate('/apply')}>
                      Apply করো →
                    </button>
                  );
                } else if (isEligible) {
                  // Eligible
                  return (
                    <button
                      className="btn-apply-modal"
                      onClick={async () => {
                        const token = localStorage.getItem('token');
                        try {
                          const res = await fetch('http://localhost:5001/api/apply-requests', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                            body: JSON.stringify({
                              university_id:   selectedUni.id,
                              university_name: selectedUni.name,
                              short_name:      selectedUni.short_name,
                              category:        selectedUni.category,
                            }),
                          });
                          const data = await res.json();
                          if (res.ok) {
                            alert(`✅ Request submit হয়েছে!\nTracking ID: ${data.tracking_id}\n\nProfile এ My Requests এ track করো।`);
                            setSelectedUni(null);
                          } else {
                            alert('❌ ' + (data.error || 'Error হয়েছে'));
                          }
                        } catch {
                          alert('❌ Server এ connect হচ্ছে না');
                        }
                      }}
                    >
                      ✓ Apply করো →
                    </button>
                  );
                } else {
                  // Ineligible
                  return (
                    <div style={{ flex: 1 }}>
                      <button className="btn-ineligible-modal" disabled>
                        ✕ Ineligible
                      </button>
                      <div style={{ fontSize: 11, color: '#e24b4a', marginTop: 6, textAlign: 'center' }}>
                        তোমার GPA ({userGpa.toFixed(2)}) minimum ({minGpa}) এর কম
                      </div>
                    </div>
                  );
                }
              })()}
              {selectedUni.info?.website && (
                <button
                  className="btn-website-modal"
                  onClick={() => window.open(`https://${selectedUni.info.website}`, '_blank')}
                >
                  🌐 Official Website
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
