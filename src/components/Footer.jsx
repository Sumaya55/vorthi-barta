import React from 'react';
import { Link } from 'react-router-dom';
import './Footer.css';

const quickLinks = [
  { label: 'Home',          path: '/' },
  { label: 'Notice Board',  path: '/notices' },
  { label: 'Universities',  path: '/universities' },
  { label: 'Career',        path: '/career' },
  { label: 'Question Bank', path: '/question-bank' },
];

const admissionLinks = [
  { label: 'Deadlines 2024',      path: '/notices' },
  { label: 'How to Apply',        path: '/how-to-apply' },
  { label: 'Requirements',        path: '/requirements' },
  { label: 'Application Window',  path: '/notices' },
];

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="footer-main container">

        {/* Brand */}
        <div className="footer-col footer-brand">
  <div className="footer-logo">
    <img src="/logo.svg" alt="ভর্তি বার্তা" style={{ height: 48, width: 'auto', marginBottom: 12 }} />
  </div>
  <p>
    বাংলাদেশের undergraduate ভর্তির সম্পূর্ণ গাইড।
    HSC graduates দের সঠিক বিশ্ববিদ্যালয় খুঁজে পেতে সাহায্য করছি।
  </p>
</div>

        {/* Quick Links */}
        <div className="footer-col">
          <h3>Quick Links</h3>
          {quickLinks.map(({ label, path }) => (
            <Link key={path + label} to={path}>{label}</Link>
          ))}
        </div>

        {/* Admission Info */}
        <div className="footer-col">
          <h3>Admission Info</h3>
          {admissionLinks.map(({ label, path }) => (
            <Link key={label} to={path}>{label}</Link>
          ))}
        </div>

        {/* Contact */}
        <div className="footer-col">
          <h3>Contact</h3>
          <p>info@bdadmission.com</p>
          <p>Sun–Thu: 9am – 5pm</p>
          <p>Dhaka, Bangladesh</p>
        </div>
      </div>

      <div className="footer-bottom container">
        <span>© {year} BDAdmission. All rights reserved.</span>
        <div className="footer-bottom-links">
          <Link to="/privacy">Privacy Policy</Link>
          <Link to="/terms">Terms of Use</Link>
          <Link to="/help">Help</Link>
        </div>
      </div>
    </footer>
  );
}
