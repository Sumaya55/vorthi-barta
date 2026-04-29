import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { noticeService } from '../api/services';
import './NoticeAlert.css';

const fallbackNotices = [
  { id: 1, category: 'urgent', title: 'ঢাকা বিশ্ববিদ্যালয় ভর্তি পরীক্ষার তারিখ ঘোষণা',       university_name: 'Dhaka University',        deadline: '2025-05-15' },
  { id: 2, category: 'new',    title: 'BUET আবেদন শুরু হয়েছে — ২০২৪-২৫ সেশন',               university_name: 'BUET',                    deadline: '2025-05-20' },
  { id: 3, category: 'info',   title: 'জাহাঙ্গীরনগর বিশ্ববিদ্যালয় ভর্তি বিজ্ঞপ্তি প্রকাশিত', university_name: 'Jahangirnagar University', deadline: '2025-05-25' },
  { id: 4, category: 'info',   title: 'চট্টগ্রাম বিশ্ববিদ্যালয় আবেদনের শেষ তারিখ',            university_name: 'Chittagong University',    deadline: '2025-05-18' },
];

const typeConfig = {
  urgent: { bg: '#fff4f4', border: '#e24b4a', badge: '#e24b4a', badgeText: '#fff',    label: 'Urgent' },
  new:    { bg: '#fffbf0', border: '#F4A017', badge: '#F4A017', badgeText: '#072C52', label: 'New'    },
  info:   { bg: '#f0f6ff', border: '#378ADD', badge: '#378ADD', badgeText: '#fff',    label: 'Notice' },
};

function formatDate(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function NoticeAlert() {
  const navigate = useNavigate();
  const [notices, setNotices] = useState(fallbackNotices);
  const [loading, setLoading] = useState(true);
  const [alertCount] = useState(3);

  useEffect(() => {
    noticeService.getAll()
      .then((data) => {
        const latest = Array.isArray(data) ? data.slice(0, 4) : [];
        if (latest.length > 0) setNotices(latest);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="notice-alert-section">
      <div className="notice-alert-inner">
        <div className="notice-alert-left">
          <span className="live-dot" />
          <span className="notice-label">সর্বশেষ নোটিশ</span>
        </div>

        {loading ? (
          <div className="notice-loading">
            {[1,2,3,4].map(i => <span key={i} className="notice-skeleton" />)}
          </div>
        ) : (
          <div className="notice-alert-grid">
            {notices.map((notice) => {
              const cfg = typeConfig[notice.category] || typeConfig.info;
              return (
                <div
                  key={notice.id}
                  className="notice-alert-card"
                  style={{ background: cfg.bg, borderLeft: `4px solid ${cfg.border}` }}
                  onClick={() => navigate('/notices')}
                >
                  <div className="notice-card-top">
                    <span className="notice-type-badge" style={{ background: cfg.badge, color: cfg.badgeText }}>
                      {cfg.label}
                    </span>
                    <span className="notice-arrow">→</span>
                  </div>
                  <p className="notice-card-title">{notice.title}</p>
                  <p className="notice-card-sub">
                    {notice.short_name && (
                      <span style={{ background: '#e8f0fa', color: '#0B3D6E', fontSize: 9, fontWeight: 700, padding: '1px 5px', borderRadius: 3, marginRight: 4 }}>
                        {notice.short_name}
                      </span>
                    )}
                    {notice.university_name}{notice.deadline && ` — ${formatDate(notice.deadline)}`}
                  </p>
                </div>
              );
            })}
          </div>
        )}

        <div className="notice-alert-right">
          <button className="see-all-btn" onClick={() => navigate('/notices')}>
            সব দেখুন →
          </button>
          <div className="bell-wrap" title="Get Alert" onClick={() => document.getElementById('register')?.scrollIntoView({ behavior: 'smooth' })}>
            <div className="bell-btn">🔔</div>
            {alertCount > 0 && <span className="bell-badge">{alertCount}</span>}
            <span className="bell-tip">Get Alert</span>
          </div>
        </div>
      </div>
    </section>
  );
}
