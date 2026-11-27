import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import Meter from '../components/Meter.jsx';

export default function Dashboard() {
  const { user } = useAuth();
  const [q, setQ] = useState('');
  const [careers, setCareers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mine, setMine] = useState([]);

  useEffect(() => { api('/assessments').then((d) => setMine(d.assessments)).catch(() => {}); }, []);
  useEffect(() => {
    setLoading(true);
    const t = setTimeout(() => {
      api(`/careers?q=${encodeURIComponent(q)}`).then((d) => setCareers(d.careers)).catch(() => setCareers([])).finally(() => setLoading(false));
    }, 250);
    return () => clearTimeout(t);
  }, [q]);

  const steps = [
    ['Search for a career', 'Use the search bar below to find a career that interests you.', q.length > 0 || mine.length > 0],
    ['Fill in the skill check', 'Open a career and rate your skills honestly. It takes about five minutes.', mine.length > 0],
    ['Follow your roadmap', 'Read your result, then tick off milestones as you finish them.', mine.some((a) => a.doneCount > 0)],
  ];

  return (
    <div className="container section">
      <h1 className="h1-sm">Hi {user.name.split(' ')[0]}, here's what to do next</h1>
      <p className="muted lead">Follow these three steps to find out which career fits you and how to get there.</p>

      <ol className="grid grid--3 steps" aria-label="Your steps">
        {steps.map(([t, d, done], i) => (
          <li key={t} className="surface">
            <span className={`step-no ${done ? 'step-no--done' : ''}`} aria-hidden="true">{done ? '✓' : i + 1}</span>
            <h2 className="h3">{t}</h2>
            <p className="muted" style={{ margin: 0 }}>{d}{done && <span className="stat--up"> Done.</span>}</p>
          </li>
        ))}
      </ol>

      <section className="section" aria-labelledby="find">
        <h2 id="find">Find a career</h2>
        <div className="field search">
          <label htmlFor="search" className="sr-only">Search careers</label>
          <input id="search" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by career or skill, for example “design” or “SQL”" />
        </div>
        <p className="muted" role="status">{loading ? 'Searching…' : `${careers.length} career${careers.length === 1 ? '' : 's'} found`}</p>
        {!loading && careers.length === 0 ? (
          <div className="well"><p style={{ margin: 0 }}>No careers match “{q}”. Try a broader word such as “web”, “data” or “design”.</p></div>
        ) : (
          <div className="grid grid--3">
            {careers.map((c) => (
              <article key={c.slug} className="surface stack">
                <span className="icon well" aria-hidden="true">{c.icon}</span>
                <h3 style={{ margin: 0 }}>{c.name}</h3>
                <p className="muted" style={{ margin: 0 }}>{c.tagline}</p>
                <p className="pills">{c.requiredSkills.slice(0, 4).map((s) => <span key={s.skill} className="pill">{s.skill}</span>)}</p>
                <Link className="button" to={`/career/${c.slug}`}>Check my fit<span className="sr-only"> for {c.name}</span></Link>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="section" aria-labelledby="mine">
        <h2 id="mine">Your skill checks</h2>
        {mine.length === 0 ? (
          <div className="well"><p style={{ margin: 0 }}>You haven't checked a career yet. Pick one above and your results will appear here.</p></div>
        ) : (
          <div className="grid grid--3">
            {mine.map((a) => (
              <article key={a._id} className="surface stack">
                <h3 style={{ margin: 0 }}>{a.careerName}</h3>
                <p className="muted" style={{ margin: 0 }}>{new Date(a.createdAt).toLocaleDateString()} · {a.verdict.label}</p>
                <div><div className="between"><span>Readiness</span><strong className={a.verdict.tone === 'warn' ? 'stat--warn' : a.verdict.tone === 'up' ? 'stat--up' : 'stat--mid'}>{a.readiness}%</strong></div>
                  <Meter value={a.readiness} tone={a.verdict.tone} label={`${a.careerName} readiness`} /></div>
                <p className="muted" style={{ margin: 0 }}>{a.doneCount} of {a.totalMilestones} milestones done</p>
                <Link className="button" to={`/result/${a._id}`}>Open result<span className="sr-only"> for {a.careerName}</span></Link>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
