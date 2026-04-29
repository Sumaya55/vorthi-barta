import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Header       from './components/Header';
import Footer       from './components/Footer';
import Home         from './pages/Home';
import NoticeBoard  from './pages/NoticeBoard';
import Universities from './pages/Universities';
import Career       from './pages/Career';
import QuestionBank from './pages/QuestionBank';
import AdminPanel   from './pages/Admin/AdminPanel';
import AuthPage     from './pages/Auth/AuthPage';
import ApplyForm    from './pages/Apply/ApplyForm';
import ProfilePage  from './pages/Profile/ProfilePage';
import './styles/global.css';

function Protected({ children }) {
  const token = localStorage.getItem('token');
  return token ? children : <Navigate to="/auth" replace />;
}

export default function App() {
  return (
    <Router>
      <Routes>
        {/* No header/footer */}
        <Route path="/admin" element={<AdminPanel />} />

        {/* Auth page — with header/footer */}
        <Route path="/auth" element={
          <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
            <Header />
            <main style={{ flex: 1 }}><AuthPage /></main>
            <Footer />
          </div>
        } />

        {/* Apply page — protected, with header/footer */}
        <Route path="/apply" element={
          <Protected>
            <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
              <Header />
              <main style={{ flex: 1 }}><ApplyForm /></main>
              <Footer />
            </div>
          </Protected>
        } />

        {/* Profile page — protected, with header/footer */}
        <Route path="/profile" element={
          <Protected>
            <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
              <Header />
              <main style={{ flex: 1 }}><ProfilePage /></main>
              <Footer />
            </div>
          </Protected>
        } />

        {/* Main site */}
        <Route path="*" element={
          <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
            <Header />
            <main style={{ flex: 1 }}>
              <Routes>
                <Route path="/"              element={<Home />} />
                <Route path="/notices"       element={<NoticeBoard />} />
                <Route path="/universities"  element={<Universities />} />
                <Route path="/career"        element={<Career />} />
                <Route path="/question-bank" element={<QuestionBank />} />
              </Routes>
            </main>
            <Footer />
          </div>
        } />
      </Routes>
    </Router>
  );
}
