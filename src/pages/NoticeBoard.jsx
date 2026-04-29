import React, { useState, useEffect } from 'react';
import { noticeService } from '../api/services';
import './NoticeBoard.css';
import { useNavigate } from 'react-router-dom';

// Fallback data — used when backend is not running
const fallbackNotices = [
  { id: 1, category: 'urgent', university_name: 'ঢাকা বিশ্ববিদ্যালয়',       short_name: 'DU',   title: 'ভর্তি পরীক্ষার তারিখ ঘোষণা',                    deadline: '2025-05-15', body: 'ক, খ, গ, ঘ ও চ ইউনিটের পরীক্ষার সময়সূচি প্রকাশিত হয়েছে।' },
  { id: 2, category: 'new',    university_name: 'বুয়েট',                     short_name: 'BUET', title: 'আবেদন শুরু হয়েছে — ২০২৪-২৫ সেশন',              deadline: '2025-05-20', body: 'অনলাইনে আবেদন করুন। যোগ্যতা: SSC+HSC GPA ≥ 9.00।' },
  { id: 3, category: 'info',   university_name: 'জাহাঙ্গীরনগর বিশ্ববিদ্যালয়', short_name: 'JU',  title: 'ভর্তি বিজ্ঞপ্তি প্রকাশিত',                      deadline: '2025-05-25', body: 'A, B, C, D ইউনিটে আবেদন করা যাবে।' },
  { id: 4, category: 'info',   university_name: 'চট্টগ্রাম বিশ্ববিদ্যালয়',   short_name: 'CU',  title: 'আবেদনের শেষ তারিখ ঘোষণা',                       deadline: '2025-05-18', body: 'অনলাইনে আবেদন ফি ৫০০ টাকা।' },
  { id: 5, category: 'new',    university_name: 'রাজশাহী বিশ্ববিদ্যালয়',    short_name: 'RU',  title: 'ভর্তি পরীক্ষার ফলাফল প্রকাশ',                    deadline: '2025-05-10', body: 'ফলাফল admission.ru.ac.bd তে পাওয়া যাবে।' },
  { id: 6, category: 'info',   university_name: 'খুলনা বিশ্ববিদ্যালয়',      short_name: 'KU',  title: 'নতুন আসন বরাদ্দ বিজ্ঞপ্তি',                     deadline: '2025-05-30', body: 'ইঞ্জিনিয়ারিং ও সায়েন্স ফ্যাকাল্টিতে নতুন আসন যোগ হয়েছে।' },
];

const typeConfig = {
  urgent: { bg: '#fff4f4', border: '#e24b4a', badge: '#e24b4a', badgeText: '#fff',    label: 'Urgent' },
  new:    { bg: '#fffbf0', border: '#F4A017', badge: '#F4A017', badgeText: '#072C52', label: 'New'    },
  info:   { bg: '#f0f6ff', border: '#378ADD', badge: '#378ADD', badgeText: '#fff',    label: 'Notice' },
};

const filters = ['সব', 'Urgent', 'New', 'Notice'];

function formatDate(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function NoticeBoard() {
  const [notices,  setNotices]  = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [active,   setActive]   = useState('সব');
  const [expanded, setExpanded] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    noticeService.getAll()
      .then((data) => {
        setNotices(Array.isArray(data) && data.length > 0 ? data : fallbackNotices);
      })
      .catch(() => setNotices(fallbackNotices))
      .finally(() => setLoading(false));
  }, []);

  const filtered = active === 'সব'
    ? notices
    : notices.filter(n => {
        const cfg = typeConfig[n.category] || typeConfig.info;
        return cfg.label === active;
      });

  return (
    <div className="noticeboard-page">
      <div className="noticeboard-hero">
        <h1>নোটিশ বোর্ড</h1>
        <p>সকল বিশ্ববিদ্যালয়ের সর্বশেষ ভর্তি বিজ্ঞপ্তি</p>
      </div>

      <div className="noticeboard-container">
        {/* Filter tabs */}
        <div className="nb-filters">
          {filters.map(f => (
            <button key={f} className={`nb-filter-btn ${active === f ? 'active' : ''}`} onClick={() => setActive(f)}>
              {f}
            </button>
          ))}
          <span className="nb-count">{filtered.length}টি নোটিশ</span>
        </div>

        {/* Loading skeletons */}
        {loading && (
          <div className="nb-list">
            {[1,2,3,4].map(i => <div key={i} className="nb-skeleton" />)}
          </div>
        )}

        {/* Notice list */}
        {!loading && (
          <div className="nb-list">
            {filtered.map((notice) => {
              const cat = notice.category || 'info';
              const cfg = typeConfig[cat] || typeConfig.info;
              const isOpen = expanded === notice.id;
              return (
                <div
                  key={notice.id}
                  className={`nb-card ${isOpen ? 'open' : ''}`}
                  style={{ borderLeft: `4px solid ${cfg.border}`, background: cfg.bg }}
                >
                  <div className="nb-card-main" onClick={() => setExpanded(isOpen ? null : notice.id)}>
                    <div className="nb-card-left">
                      <span className="nb-uni-badge">{notice.short_name || 'UNI'}</span>
                      <div>
                        <p className="nb-university">
                          {notice.university_name}
                          {notice.university_id && (
                            <span
                              className="nb-uni-link"
                              onClick={e => { e.stopPropagation(); window.location.href = '/universities'; }}
                            > →</span>
                          )}
                        </p>
                        <p className="nb-title">{notice.title}</p>
                      </div>
                    </div>
                    <div className="nb-card-right">
                      <span className="nb-type-badge" style={{ background: cfg.badge, color: cfg.badgeText }}>
                        {cfg.label}
                      </span>
                      <p className="nb-deadline">⏰ {formatDate(notice.deadline)}</p>
                      <span className="nb-chevron">{isOpen ? '▲' : '▼'}</span>
                    </div>
                  </div>

                  {isOpen && (
                    <div className="nb-card-detail">
                      <p>{notice.body}</p>
                      <div className="nb-card-actions">
                        {/* University detail link — will be connected later */}
                       <button className="nb-btn-link" onClick={() => {
                          if (notice.university_id) {
                            navigate(`/universities?uni=${notice.university_id}`);
                          }
                        }}>
                          বিস্তারিত দেখুন →
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
