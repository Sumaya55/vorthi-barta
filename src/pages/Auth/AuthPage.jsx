import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/config';
import './Auth.css';

export default function AuthPage() {
  const navigate = useNavigate();
  const [authType,    setAuthType]    = useState('login');
  const [method,      setMethod]      = useState('phone');
  const [otpSent,     setOtpSent]     = useState(false);
  const [loading,     setLoading]     = useState(false);
  const [msg,         setMsg]         = useState('');
  const [otpValues,   setOtpValues]   = useState(['','','','','','']);
  const [forgotMode,  setForgotMode]  = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [resetSent,   setResetSent]   = useState(false);

  const [form, setForm] = useState({
    name: '', phone: '', email: '', password: '', confirmPassword: '',
  });

  const handleInput = e => setForm({ ...form, [e.target.name]: e.target.value });

  const showMsg = (text, duration = 4000) => {
    setMsg(text);
    setTimeout(() => setMsg(''), duration);
  };

  const sendOTP = async () => {
    if (!form.phone || form.phone.length < 11) return showMsg('❌ সঠিক মোবাইল নম্বর দাও');
    if (authType === 'signup' && !form.name) return showMsg('❌ নাম দাও');
    setLoading(true);
    try {
      await api.post('/auth/send-otp', { phone: form.phone });
      setOtpSent(true);
      showMsg('✅ OTP পাঠানো হয়েছে!');
    } catch {
      showMsg('❌ OTP পাঠাতে সমস্যা হয়েছে');
    }
    setLoading(false);
  };

  const verifyOTP = async () => {
    const otp = otpValues.join('');
    if (otp.length < 6) return showMsg('❌ ৬ সংখ্যার OTP দাও');
    setLoading(true);
    try {
      const endpoint = authType === 'login' ? '/auth/login-otp' : '/auth/register-otp';
      const res = await api.post(endpoint, { name: form.name, phone: form.phone, otp });
      localStorage.setItem('token', res.token);
      localStorage.setItem('user',  JSON.stringify(res.user));
      const appRes = await api.get('/applications/me');
      if (appRes) {
        navigate('/profile');
      } else {
        navigate('/apply');
      }
    } catch {
      showMsg('❌ OTP ভুল হয়েছে, আবার চেষ্টা করো');
    }
    setLoading(false);
  };

  const emailLogin = async () => {
    if (!form.email || !form.password) return showMsg('❌ Email ও Password দাও');
    setLoading(true);
    try {
      const res = await api.post('/auth/login', { email: form.email, password: form.password });
      localStorage.setItem('token', res.token);
      localStorage.setItem('user',  JSON.stringify(res.user));
      const appRes = await api.get('/applications/me');
      if (appRes) {
        navigate('/profile');
      } else {
        navigate('/apply');
      }
    } catch {
      showMsg('❌ Email বা Password ভুল');
    }
    setLoading(false);
  };

  const emailSignup = async () => {
    if (!form.name || !form.email || !form.password) return showMsg('❌ সব তথ্য দাও');
    if (form.password !== form.confirmPassword) return showMsg('❌ Password মিলছে না');
    if (form.password.length < 8) return showMsg('❌ Password কমপক্ষে ৮ character হতে হবে');
    setLoading(true);
    try {
      const res = await api.post('/auth/register', { name: form.name, email: form.email, password: form.password });
      localStorage.setItem('token', res.token);
      localStorage.setItem('user',  JSON.stringify(res.user));
      navigate('/apply');
    } catch {
      showMsg('❌ এই email দিয়ে আগেই account আছে');
    }
    setLoading(false);
  };

  const handleForgotPassword = async () => {
    if (!forgotEmail) return showMsg('❌ Email দাও');
    setLoading(true);
    try {
      await api.post('/auth/forgot-password', { email: forgotEmail });
      setResetSent(true);
    } catch {
      showMsg('❌ এই email এ কোনো account নেই');
    }
    setLoading(false);
  };

  const handleOtpChange = (val, idx) => {
    const newOtp = [...otpValues];
    newOtp[idx] = val;
    setOtpValues(newOtp);
    if (val && idx < 5) {
      document.getElementById(`otp-${idx+1}`)?.focus();
    }
  };

  const reset = () => {
    setOtpSent(false);
    setOtpValues(['','','','','','']);
    setMsg('');
    setForgotMode(false);
    setResetSent(false);
    setForgotEmail('');
  };

  return (
    <div className="auth-wrap">

      {/* Left Panel */}
      <div className="auth-left">
        <div className="auth-left-logo">
          <div className="auth-logo-icon">ভ</div>
          <div>
            <h1>BDAdmission</h1>
            <p>Undergraduate Portal</p>
          </div>
        </div>
        <h2>তোমার স্বপ্নের বিশ্ববিদ্যালয়ে ভর্তির সহজ পথ</h2>
        <p>একটি account দিয়ে সব বিশ্ববিদ্যালয়ে apply করো, track করো, guidance নাও।</p>
        <div className="auth-features">
          {[
            { icon: '🏛️', text: 'GPA based university recommendation' },
            { icon: '📋', text: 'সব application এক জায়গায় track করো' },
            { icon: '🔔', text: 'Deadline আসলে SMS alert পাবে' },
            { icon: '💼', text: 'বিনামূল্যে career guidance' },
          ].map(f => (
            <div key={f.text} className="auth-feature-item">
              <div className="auth-feature-icon">{f.icon}</div>
              {f.text}
            </div>
          ))}
        </div>
      </div>

      {/* Right Panel */}
      <div className="auth-right">
        <div className="auth-form-box">

          {/* Auth Tabs */}
          <div className="auth-tabs">
            <div className={`auth-tab ${authType==='login'  ? 'active' : ''}`} onClick={() => { setAuthType('login');  reset(); }}>Login</div>
            <div className={`auth-tab ${authType==='signup' ? 'active' : ''}`} onClick={() => { setAuthType('signup'); reset(); }}>নতুন Account</div>
          </div>

          {msg && (
            <div className={`auth-msg ${msg.includes('✅') ? 'success' : 'error'}`}>{msg}</div>
          )}

          {/* Method Tabs */}
          <div className="method-tabs">
            <div className={`method-tab ${method==='phone' ? 'active' : ''}`} onClick={() => { setMethod('phone'); reset(); }}>
              <span className="micon">📱</span>
              {authType === 'login' ? 'OTP Login' : 'Phone দিয়ে'}
            </div>
            <div className={`method-tab ${method==='email' ? 'active' : ''}`} onClick={() => { setMethod('email'); reset(); }}>
              <span className="micon">✉️</span>
              {authType === 'login' ? 'Email Login' : 'Email দিয়ে'}
            </div>
          </div>

          {/* PHONE METHOD */}
          {method === 'phone' && (
            <div>
              {!otpSent ? (
                <>
                  {authType === 'signup' && (
                    <div className="auth-fg">
                      <label>তোমার নাম *</label>
                      <input className="auth-fi" name="name" value={form.name} onChange={handleInput} placeholder="যেমন: রাহুল ইসলাম" />
                    </div>
                  )}
                  <div className="auth-fg">
                    <label>মোবাইল নম্বর *</label>
                    <div className="phone-row">
                      <div className="country-code">🇧🇩 +880</div>
                      <input className="auth-fi" name="phone" value={form.phone} onChange={handleInput} type="tel" placeholder="01XXXXXXXXX" style={{ flex: 1 }} />
                    </div>
                  </div>
                  <button className="auth-submit-btn" onClick={sendOTP} disabled={loading}>
                    {loading ? 'পাঠানো হচ্ছে...' : 'OTP পাঠাও →'}
                  </button>
                </>
              ) : (
                <>
                  <div className="otp-info">
                    📱 <b>{form.phone}</b> নম্বরে OTP পাঠানো হয়েছে
                  </div>
                  <div className="otp-wrap">
                    {otpValues.map((val, idx) => (
                      <input
                        key={idx}
                        id={`otp-${idx}`}
                        className="otp-input"
                        maxLength={1}
                        value={val}
                        onChange={e => handleOtpChange(e.target.value, idx)}
                      />
                    ))}
                  </div>
                  <button className="auth-submit-btn amber" onClick={verifyOTP} disabled={loading}>
                    {loading ? 'Verify হচ্ছে...' : '✓ Verify করো'}
                  </button>
                  <div className="resend-link">
                    OTP আসেনি? <span onClick={() => { setOtpSent(false); sendOTP(); }}>আবার পাঠাও</span>
                  </div>
                </>
              )}
            </div>
          )}

          {/* EMAIL METHOD */}
          {method === 'email' && (
            <div>
              {forgotMode ? (
                <div>
                  <div style={{ marginBottom: 16 }}>
                    <h3 style={{ fontSize: 16, fontWeight: 700, color: '#0B3D6E', marginBottom: 4 }}>Password Reset</h3>
                    <p style={{ fontSize: 12, color: '#5a7a99' }}>তোমার email দাও, reset link পাঠাবো</p>
                  </div>
                  {!resetSent ? (
                    <>
                      <div className="auth-fg">
                        <label>Email *</label>
                        <input className="auth-fi" type="email" value={forgotEmail} onChange={e => setForgotEmail(e.target.value)} placeholder="example@gmail.com" />
                      </div>
                      <button className="auth-submit-btn" onClick={handleForgotPassword} disabled={loading}>
                        {loading ? 'পাঠানো হচ্ছে...' : 'Reset Link পাঠাও →'}
                      </button>
                    </>
                  ) : (
                    <div style={{ background: '#e8f5e9', border: '1px solid #a5d6a7', borderRadius: 8, padding: 16, textAlign: 'center' }}>
                      <div style={{ fontSize: 32, marginBottom: 8 }}>📧</div>
                      <p style={{ fontSize: 13, color: '#2e7d32', fontWeight: 600 }}>Reset link পাঠানো হয়েছে!</p>
                      <p style={{ fontSize: 12, color: '#5a7a99', marginTop: 4 }}>তোমার email চেক করো। ৬০ মিনিটের মধ্যে link expire হবে।</p>
                    </div>
                  )}
                  <div style={{ textAlign: 'center', marginTop: 14 }}>
                    <span className="forgot-link" onClick={() => { setForgotMode(false); setResetSent(false); setForgotEmail(''); }}>
                      ← Login এ ফিরে যাও
                    </span>
                  </div>
                </div>
              ) : (
                <div>
                  {authType === 'signup' && (
                    <div className="auth-fg">
                      <label>তোমার নাম *</label>
                      <input className="auth-fi" name="name" value={form.name} onChange={handleInput} placeholder="যেমন: রাহুল ইসলাম" />
                    </div>
                  )}
                  <div className="auth-fg">
                    <label>Email *</label>
                    <input className="auth-fi" name="email" value={form.email} onChange={handleInput} type="email" placeholder="example@gmail.com" />
                  </div>
                  <div className="auth-fg">
                    <label>Password *</label>
                    <input className="auth-fi" name="password" value={form.password} onChange={handleInput} type="password" placeholder="কমপক্ষে ৮ character" />
                  </div>
                  {authType === 'signup' && (
                    <div className="auth-fg">
                      <label>Confirm Password *</label>
                      <input className="auth-fi" name="confirmPassword" value={form.confirmPassword} onChange={handleInput} type="password" placeholder="আবার দাও" />
                    </div>
                  )}
                  {authType === 'login' && (
                    <div style={{ textAlign: 'right', marginBottom: 12 }}>
                      <span className="forgot-link" onClick={() => setForgotMode(true)}>Password ভুলে গেছো?</span>
                    </div>
                  )}
                  <button
                    className={`auth-submit-btn ${authType === 'signup' ? 'amber' : ''}`}
                    onClick={authType === 'login' ? emailLogin : emailSignup}
                    disabled={loading}
                  >
                    {loading ? 'হচ্ছে...' : authType === 'login' ? 'Login করো →' : 'Account বানাও →'}
                  </button>
                </div>
              )}
            </div>
          )}

          <div className="auth-switch">
            {authType === 'login'
              ? <>নতুন user? <span onClick={() => { setAuthType('signup'); reset(); }}>Account বানাও</span></>
              : <>Already account আছে? <span onClick={() => { setAuthType('login'); reset(); }}>Login করো</span></>
            }
          </div>

        </div>
      </div>
    </div>
  );
}