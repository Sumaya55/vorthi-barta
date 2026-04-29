import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import './Header.css';

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [user,     setUser]     = useState(null);
  const navigate   = useNavigate();
  const location   = useLocation();

  useEffect(() => {
    const stored = localStorage.getItem('user');
    if (stored) setUser(JSON.parse(stored));
    else setUser(null);
  }, [location]);

  const handleCareer = (e) => {
    e.preventDefault();
    setMenuOpen(false);
    if (location.pathname === '/') {
      document.getElementById('career')?.scrollIntoView({ behavior: 'smooth' });
    } else {
      navigate('/', { state: { scrollTo: 'career' } });
    }
  };

  const initials = user?.name
    ? user.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
    : 'U';

  return (
    <header className="site-header">
      <div className="header-top">
        <span>🎓 Bangladesh Undergraduate Admission Portal</span>
        <span>HSC 2026 Admissions Open</span>
      </div>

      <div className="header-main container">
        <NavLink to="/" className="logo-area">
          <img src="/logo.svg" alt="ভর্তি বার্তা" style={{ height: 52, width: 'auto' }} />
        </NavLink>

        <nav className="main-nav" aria-label="Main navigation">
          <NavLink to="/" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'} end>Home</NavLink>
          <NavLink to="/notices" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
            Notice Board <span className="badge">New</span>
          </NavLink>
          <NavLink to="/universities" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>Universities</NavLink>
          <a href="#career" className="nav-link" onClick={handleCareer}>Career</a>
          <NavLink to="/question-bank" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>Question Bank</NavLink>

          {user ? (
            <NavLink to="/profile" className="nav-link profile-btn">
              <div className="user-avatar">{initials}</div>
              My Profile
            </NavLink>
          ) : (
            <NavLink to="/auth" className="nav-link apply-btn">Apply Now</NavLink>
          )}
        </nav>

        <button
          className={`hamburger ${menuOpen ? 'open' : ''}`}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation menu"
        >
          <span /><span /><span />
        </button>
      </div>

      {menuOpen && (
        <nav className="mobile-menu">
          <NavLink to="/" className={({ isActive }) => isActive ? 'mobile-link active' : 'mobile-link'} onClick={() => setMenuOpen(false)} end>Home</NavLink>
          <NavLink to="/notices" className={({ isActive }) => isActive ? 'mobile-link active' : 'mobile-link'} onClick={() => setMenuOpen(false)}>
            Notice Board <span className="badge">New</span>
          </NavLink>
          <NavLink to="/universities" className={({ isActive }) => isActive ? 'mobile-link active' : 'mobile-link'} onClick={() => setMenuOpen(false)}>Universities</NavLink>
          <a href="#career" className="mobile-link" onClick={handleCareer}>Career</a>
          <NavLink to="/question-bank" className={({ isActive }) => isActive ? 'mobile-link active' : 'mobile-link'} onClick={() => setMenuOpen(false)}>Question Bank</NavLink>
          {user ? (
            <NavLink to="/profile" className="mobile-link" onClick={() => setMenuOpen(false)}>👤 My Profile</NavLink>
          ) : (
            <NavLink to="/auth" className="mobile-link apply" onClick={() => setMenuOpen(false)}>Apply Now →</NavLink>
          )}
        </nav>
      )}
    </header>
  );
}