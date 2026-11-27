import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import Meter from '../components/Meter.jsx';

const STEPS = [
  ['Create your account', 'Sign up in under a minute. Your progress is saved, so you can come back any time.'],
  ['Search for a career', 'Browse careers like Frontend Developer or Data Analyst, or search by a skill you enjoy.'],
  ['Fill in a short skill check', 'Rate yourself on the skills that career needs. No tests, just an honest self-rating.'],
  ['Get a result that talks to you', 'See if the career fits, what to learn first, and how long it may take.'],
];
const FEATURES = [
  ['An honest skill check', 'You rate each skill from 0 to 5. SkillBridge compares it with what the career expects and shows the exact gap.'],
  ['A roadmap in the right order', 'Skills are ordered so basics come first. Every step has a free resource and a rough time estimate.'],
  ['A coach for your doubts', 'Not sure what to learn, or whether a career suits you? Ask the chat coach, which knows your results.'],
  ['Progress that is saved', 'Tick off milestones as you finish them and come back to see how far you have travelled.'],
];

export default function Landing() {
  const { user } = useAuth();
  const [careers, setCareers] = useState([]);
  useEffect(() => { api('/careers').then((d) => setCareers(d.careers)).catch(() => {}); }, []);

  return (
    <>
      <section className="container hero section">
        <div>
          <h1>Find the career that fits the skills you already have.</h1>
          <p className="lead muted">SkillBridge compares your skills with real career requirements, tells you where you stand in plain language, and gives you a step-by-step plan to close the gap.</p>
          <div className="row">
            {user ? <Link className="button button--primary" to="/dashboard">Go to your dashboard</Link> : (
              <>
                <Link className="button button--primary" to="/auth?mode=signup">Create free account</Link>
                <Link className="button" to="/auth">Log in</Link>
              </>
            )}
          </div>
        </div>
        <div className="surface" aria-label="Example skill check result">
          <h2>Example: Frontend Developer</h2>
          <p className="muted">A sample result for a student who knows some HTML and CSS.</p>
          <div className="well stack">
            {[['HTML', 100, 'up'], ['CSS', 75, 'mid'], ['JavaScript', 50, 'warn']].map(([n, v, t]) => (
              <div key={n}><div className="between"><strong>{n}</strong><span className="muted">{v}% of required level</span></div><Meter value={v} tone={t} label={`${n} example`} /></div>
            ))}
          </div>
          <p className="stat--warn" style={{ margin: '1rem 0 0', fontWeight: 600 }}>Next step: practise JavaScript for about two weeks.</p>
        </div>
      </section>

      <section className="container section" aria-labelledby="how">
        <h2 id="how">How SkillBridge works</h2>
        <ol className="grid grid--4 steps">
          {STEPS.map(([t, d], i) => (
            <li key={t} className="surface"><span className="step-no" aria-hidden="true">{i + 1}</span><h3>{t}</h3><p className="muted">{d}</p></li>
          ))}
        </ol>
      </section>

      <section className="container section" aria-labelledby="why">
        <h2 id="why">What you get</h2>
        <div className="grid grid--2">
          {FEATURES.map(([t, d]) => <article key={t} className="surface"><h3>{t}</h3><p className="muted" style={{ margin: 0 }}>{d}</p></article>)}
        </div>
      </section>

      {careers.length > 0 && (
        <section className="container section" aria-labelledby="careers">
          <h2 id="careers">Careers you can explore</h2>
          <div className="grid grid--3">
            {careers.map((c) => (
              <Link key={c.slug} to={`/career/${c.slug}`} className="surface career-link">
                <span className="icon well" aria-hidden="true">{c.icon}</span>
                <span><strong>{c.name}</strong><br /><span className="muted">{c.tagline}</span></span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="container section">
        <div className="surface cta">
          <h2>Ready to see where you stand?</h2>
          <p className="muted">It takes about five minutes to check your first career.</p>
          <Link className="button button--primary" to={user ? '/dashboard' : '/auth?mode=signup'}>{user ? 'Open dashboard' : 'Get started free'}</Link>
        </div>
      </section>
    </>
  );
}
