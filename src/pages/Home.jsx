import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import NoticeAlert from '../components/NoticeAlert';
import { consultancyService } from '../api/services';
import './Home.css';

const heroBg = null;

export default function Home() {
  const location = useLocation();
  const navigate  = useNavigate();
  const [showUniChoice, setShowUniChoice] = useState(false);

  // Career form state
  const [formData, setFormData] = useState({ name: '', phone: '', email: '', gpa: '', message: '' });
  const [selectedChips, setSelectedChips] = useState([]);
  const [formMsg, setFormMsg]     = useState('');
  const [formLoading, setFormLoading] = useState(false);

  useEffect(() => {
    if (location.state?.scrollTo === 'career') {
      setTimeout(() => document.getElementById('career')?.scrollIntoView({ behavior: 'smooth' }), 100);
    }
  }, [location]);

  const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });

  const handleInput = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const toggleChip = (chip) => {
    setSelectedChips(prev => prev.includes(chip) ? prev.filter(c => c !== chip) : [...prev, chip]);
  };

  const handleFormSubmit = async () => {
    if (!formData.name || !formData.phone) {
      setFormMsg('❌ নাম এবং মোবাইল নম্বর আবশ্যক');
      setTimeout(() => setFormMsg(''), 4000);
      return;
    }
    setFormLoading(true);
    try {
      await consultancyService.submit({ ...formData, interests: selectedChips });
      setFormMsg('✅ আপনার request পাঠানো হয়েছে! আমরা শীঘ্রই যোগাযোগ করবো।');
      setFormData({ name: '', phone: '', email: '', gpa: '', message: '' });
      setSelectedChips([]);
    } catch {
      setFormMsg('❌ Error হয়েছে, আবার try করো');
    }
    setFormLoading(false);
    setTimeout(() => setFormMsg(''), 5000);
  };

  return (
    <div className="home-page">

      {/* ── 1. Notice Alert Bar ── */}
      <NoticeAlert />

      {/* ── 2. Hero Section ── */}
      <section
        className="hero-section"
        style={heroBg ? { backgroundImage: `url(${heroBg})`, backgroundSize: 'cover', backgroundPosition: 'center' } : {}}
      >
        <div className={`hero-overlay ${heroBg ? 'with-image' : ''}`} />
        <div className="hero-content">
          <p className="hero-tag">HSC 2026 পাস করেছ? সঠিক বিশ্ববিদ্যালয় খুঁজে নাও</p>
          <h1>তোমার স্বপ্নের বিশ্ববিদ্যালয়ে<br />ভর্তির সম্পূর্ণ গাইড</h1>
          <p className="hero-sub">Deadlines, application windows, requirements এবং career guidance — সব এক জায়গায়।</p>

          <div className="hero-cards">
            <div className="hero-card" onClick={() => setShowUniChoice(!showUniChoice)}>
              <div className="hc-icon">🏛️</div>
              <div className="hc-title">Explore Universities</div>
              <div className="hc-sub">Public ও Private বিশ্ববিদ্যালয়</div>
            </div>
            <div className="hero-card amber" onClick={() => navigate('/notices')}>
              <div className="hc-icon">📋</div>
              <div className="hc-title">Notice Board</div>
              <div className="hc-sub">সব deadlines এক জায়গায়</div>
            </div>
            <div className="hero-card" onClick={() => scrollTo('career')}>
              <div className="hc-icon">💼</div>
              <div className="hc-title">Career গাইডেন্স</div>
              <div className="hc-sub">বিনামূল্যে পরামর্শ নাও</div>
            </div>
          </div>

          {showUniChoice && (
            <div className="uni-choice">
              <div className="uc-card" onClick={() => navigate('/universities?category=public')}>
                <div className="uc-icon">🏫</div>
                <div className="uc-title">Public University</div>
                <div className="uc-sub">DU, BUET, JU...</div>
                <div className="uc-arrow">→</div>
              </div>
              <div className="uc-card" onClick={() => navigate('/universities?category=private')}>
                <div className="uc-icon">🏢</div>
                <div className="uc-title">Private University</div>
                <div className="uc-sub">NSU, BRAC, AIUB...</div>
                <div className="uc-arrow">→</div>
              </div>
              <div className="uc-card" onClick={() => navigate('/universities?category=medical')}>
                <div className="uc-icon">🏥</div>
                <div className="uc-title">Medical College</div>
                <div className="uc-sub">DMCH, SMCH...</div>
                <div className="uc-arrow">→</div>
              </div>
              <div className="uc-card" onClick={() => navigate('/universities?category=gst')}>
                <div className="uc-icon">📚</div>
                <div className="uc-title">GST (গুচ্ছ)</div>
                <div className="uc-sub">JnU, Comilla...</div>
                <div className="uc-arrow">→</div>
              </div>
              <div className="uc-card" onClick={() => navigate('/universities?category=national')}>
                <div className="uc-icon">🎓</div>
                <div className="uc-title">National Colleges</div>
                <div className="uc-sub">NU অধিভুক্ত কলেজ...</div>
                <div className="uc-arrow">→</div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ── 3. Register / Alert Section ── */}
      <AlertSubscribeSection />

      {/* ── 4. Career Consultancy Section ── */}
      <section className="career-section" id="career">
        <div className="career-inner">
          <span className="sec-tag">ক্যারিয়ার কনসালটেন্সি</span>
          <h2>সঠিক পথ বেছে নাও, সঠিক বিশ্ববিদ্যালয়ে ভর্তি হও</h2>
          <p className="career-intro">
            HSC পাস করার পর কোন বিষয়ে পড়বে, কোন বিশ্ববিদ্যালয় তোমার জন্য সেরা —
            আমাদের অভিজ্ঞ টিম বিনামূল্যে গাইড করবে।
          </p>

          <div className="svc-grid">
            {[
              { icon: '🎯', title: 'বিষয় নির্বাচন',        desc: 'কোন subject তোমার আগ্রহের সাথে মানানসই' },
              { icon: '🏛️', title: 'বিশ্ববিদ্যালয় গাইডেন্স', desc: 'GPA অনুযায়ী সেরা বিশ্ববিদ্যালয় বেছে নাও' },
              { icon: '📋', title: 'ভর্তি প্রস্তুতি',        desc: 'Admission test এর সম্পূর্ণ রোডম্যাপ' },
              { icon: '💼', title: 'ক্যারিয়ার পরিকল্পনা',   desc: 'ভবিষ্যৎ পেশার উপর ভিত্তি করে বিষয় নির্বাচন' },
              { icon: '🌍', title: 'বিদেশে উচ্চশিক্ষা',     desc: 'Scholarship, IELTS, আবেদন প্রক্রিয়া গাইড' },
              { icon: '📞', title: 'সরাসরি পরামর্শ', desc: 'Phone বা email এ expert team এর সাথে কথা বলো', phone: '+8801XXXXXXXXX' },
            ].map((s) => (
              <div className="svc-card" key={s.title} onClick={() => s.phone && (window.location.href = `tel:${s.phone}`)} style={{ cursor: s.phone ? 'pointer' : 'default' }}>
                <div className="svc-icon">{s.icon}</div>
                <div className="svc-title">{s.title}</div>
                <div className="svc-desc">{s.desc}</div>
                <span className="svc-free">বিনামূল্যে</span>
              </div>
            ))}
          </div>

          <div className="career-cols">
            <div className="why-card">
              <h4>কেন আমাদের সাথে যোগাযোগ করবে?</h4>
              {[
                { icon: '🎓', title: 'অভিজ্ঞ পরামর্শদাতা', desc: 'বিভিন্ন পাবলিক ও প্রাইভেট বিশ্ববিদ্যালয়ের অভিজ্ঞ graduates আমাদের টিমে' },
                { icon: '⚡', title: 'দ্রুত সাড়া',          desc: 'যোগাযোগ করার ২৪ ঘণ্টার মধ্যে আমরা যোগাযোগ করবো' },
                { icon: '🆓', title: 'সম্পূর্ণ বিনামূল্যে', desc: 'সব ধরনের ক্যারিয়ার গাইডেন্স সম্পূর্ণ বিনামূল্যে' },
              ].map((w) => (
                <div className="why-item" key={w.title}>
                  <div className="why-icon">{w.icon}</div>
                  <div>
                    <h5>{w.title}</h5>
                    <p>{w.desc}</p>
                  </div>
                </div>
              ))}
              <div className="why-stats">
                <div className="stat"><div className="stat-num">৫০০+</div><div className="stat-lbl">শিক্ষার্থী গাইড</div></div>
                <div className="stat"><div className="stat-num">৯৮%</div><div className="stat-lbl">সন্তুষ্ট</div></div>
                <div className="stat"><div className="stat-num">২৪ঘণ্টা</div><div className="stat-lbl">Response</div></div>
              </div>
            </div>

            {/* Contact Form */}
            <div className="contact-form-card">
              <h4>পরামর্শ নিতে যোগাযোগ করো</h4>
              <p>নিচের form পূরণ করো, আমরা তোমার সাথে যোগাযোগ করবো</p>
              <div className="form-row">
                <div className="form-group">
                  <label>তোমার নাম *</label>
                  <input type="text" name="name" value={formData.name} onChange={handleInput} placeholder="যেমন: রাহুল ইসলাম" />
                </div>
                <div className="form-group">
                  <label>মোবাইল নম্বর *</label>
                  <input type="tel" name="phone" value={formData.phone} onChange={handleInput} placeholder="01XXXXXXXXX" />
                </div>
              </div>
              <div className="form-group">
                <label>ইমেইল</label>
                <input type="email" name="email" value={formData.email} onChange={handleInput} placeholder="example@gmail.com" />
              </div>
              <div className="form-group">
                <label>HSC GPA</label>
                <input type="text" name="gpa" value={formData.gpa} onChange={handleInput} placeholder="যেমন: 5.00" />
              </div>
              <div className="form-group">
                <label>কোন বিষয়ে পরামর্শ চাও?</label>
                <div className="interest-chips">
                  {['বিষয় নির্বাচন','বিশ্ববিদ্যালয় পছন্দ','ভর্তি প্রস্তুতি','বিদেশে পড়াশোনা','ক্যারিয়ার পরিকল্পনা'].map(c => (
                    <span
                      key={c}
                      className={`interest-chip ${selectedChips.includes(c) ? 'selected' : ''}`}
                      onClick={() => toggleChip(c)}
                    >
                      {c}
                    </span>
                  ))}
                </div>
              </div>
              <div className="form-group">
                <label>তোমার প্রশ্ন বা সমস্যা</label>
                <textarea name="message" value={formData.message} onChange={handleInput} placeholder="তোমার যেকোনো প্রশ্ন লিখো..." />
              </div>
              {formMsg && (
                <p style={{ fontSize: 13, color: formMsg.includes('✅') ? '#2e7d32' : '#e24b4a', marginBottom: 10, fontWeight: 600 }}>
                  {formMsg}
                </p>
              )}
              <button className="submit-btn" onClick={handleFormSubmit} disabled={formLoading}>
                {formLoading ? 'পাঠানো হচ্ছে...' : 'পরামর্শ চাই →'}
              </button>
                  <div style={{ textAlign: 'center', marginTop: 16, padding: '12px', background: '#f0f6ff', borderRadius: 8, border: '1px solid #c8daf0' }}>
                    <p style={{ fontSize: 12, color: '#5a7a99', marginBottom: 8 }}>অথবা সরাসরি call করো</p>
                    <a 
                      href="tel:+8801XXXXXXXXX" 
                      style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: '#0B3D6E', color: '#fff', padding: '10px 24px', borderRadius: 8, fontSize: 14, fontWeight: 700, textDecoration: 'none' }}
                    >
                      📞 +880 1X-XXXX-XXXX
                    </a>
                  </div>
              <p className="form-note">তোমার তথ্য সম্পূর্ণ নিরাপদ। কোনো spam নেই।</p>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}

// ── Bell Alert Subscribe Section ──
function AlertSubscribeSection() {
  const [phone, setPhone]   = useState('');
  const [name,  setName]    = useState('');
  const [msg,   setMsg]     = useState('');
  const [loading, setLoading] = useState(false);
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = async () => {
    if (!phone || phone.length < 11) {
      setMsg('❌ সঠিক মোবাইল নম্বর দাও');
      setTimeout(() => setMsg(''), 3000);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('http://localhost:5001/api/alerts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone }),
      });
      const data = await res.json();
      if (res.ok) {
        setSubscribed(true);
        setMsg('✅ তুমি alert এ subscribe করেছো! নতুন notice আসলে জানাবো।');
      } else {
        setMsg(data.error || '❌ Error হয়েছে');
      }
    } catch {
      setMsg('❌ Server এ connect হচ্ছে না');
    }
    setLoading(false);
    setTimeout(() => setMsg(''), 5000);
  };

  return (
    <section className="register-section" id="register">
      <div className="reg-card">
        <div className="reg-left">
          <h3>🔔 Alert পেতে Register করো</h3>
          <p>নতুন admission notice আসলেই তোমার phone number এ SMS alert পাবে। কোনো deadline miss হবে না।</p>
          <div className="reg-benefits">
            <span className="reg-ben"><b>✓</b> SMS Alert</span>
            <span className="reg-ben"><b>✓</b> Deadline Reminder</span>
            <span className="reg-ben"><b>✓</b> সম্পূর্ণ বিনামূল্যে</span>
          </div>
        </div>
        <div className="reg-right">
          {!subscribed ? (
            <>
              <input
                type="text"
                placeholder="তোমার নাম"
                value={name}
                onChange={e => setName(e.target.value)}
                style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.3)', borderRadius: 7, padding: '10px 14px', color: '#fff', fontSize: 13, width: '100%', marginBottom: 8, fontFamily: 'inherit', outline: 'none' }}
              />
              <input
                type="tel"
                placeholder="মোবাইল নম্বর: 01XXXXXXXXX"
                value={phone}
                onChange={e => setPhone(e.target.value)}
                style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.3)', borderRadius: 7, padding: '10px 14px', color: '#fff', fontSize: 13, width: '100%', marginBottom: 8, fontFamily: 'inherit', outline: 'none' }}
              />
              {msg && <p style={{ fontSize: 12, color: msg.includes('✅') ? '#a5d6a7' : '#ef9a9a', marginBottom: 8 }}>{msg}</p>}
              <button className="btn-register" onClick={handleSubscribe} disabled={loading}>
                {loading ? 'হচ্ছে...' : '🔔 Alert চালু করো →'}
              </button>
            </>
          ) : (
            <div style={{ textAlign: 'center', color: '#a5d6a7', fontSize: 14, fontWeight: 600 }}>
              ✅ Subscribe সম্পন্ন!<br />
              <span style={{ fontSize: 12, color: '#aac4e0', fontWeight: 400 }}>নতুন notice আসলে জানাবো</span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
