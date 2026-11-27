import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  return (
    <header className="nav">
      <div className="container nav__in">
        <Link to="/" className="brand">
          <span className="brand__mark" aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              <path d="M3 17c3-8 15-8 18 0M3 17h18M8 17v-4M12 17v-5M16 17v-4" />
            </svg>
          </span>
          SkillBridge
        </Link>
        <nav className="nav__links" aria-label="Main">
          {user ? (
            <>
              <Link className="button" to="/dashboard">Dashboard</Link>
              <button className="button" onClick={() => { logout(); nav('/'); }}>Log out</button>
            </>
          ) : (
            <>
              <Link className="button" to="/auth">Log in</Link>
              <Link className="button button--primary" to="/auth?mode=signup">Sign up</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
