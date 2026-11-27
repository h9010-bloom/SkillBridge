import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import Navbar from './components/Navbar.jsx';
import ChatWidget from './components/ChatWidget.jsx';
import Landing from './pages/Landing.jsx';
import Auth from './pages/Auth.jsx';
import Dashboard from './pages/Dashboard.jsx';
import CareerPage from './pages/CareerPage.jsx';
import Result from './pages/Result.jsx';

function Protected({ children }) {
  const { user, loading } = useAuth();
  const loc = useLocation();
  if (loading) return <p className="container muted section" role="status">Loading your account…</p>;
  return user ? children : <Navigate to="/auth" state={{ from: loc.pathname }} replace />;
}

export default function App() {
  const { user } = useAuth();
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <Navbar />
      <main id="main">
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/dashboard" element={<Protected><Dashboard /></Protected>} />
          <Route path="/career/:slug" element={<Protected><CareerPage /></Protected>} />
          <Route path="/result/:id" element={<Protected><Result /></Protected>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <footer className="footer container muted">SkillBridge is a learning project. Readiness scores are estimates, not job guarantees.</footer>
      {user && <ChatWidget />}
    </>
  );
}
