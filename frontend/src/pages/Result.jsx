import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api.js';
import Meter, { Ring, toneClass } from '../components/Meter.jsx';

const askCoach = (text) => window.dispatchEvent(new CustomEvent('sb:chat', { detail: text }));

export default function Result() {
  const { id } = useParams();
  const [a, setA] = useState(null);
  const [error, setError] = useState('');
  const [done, setDone] = useState([]);

  useEffect(() => {
    api(`/assessments/${id}`).then((d) => { setA(d.assessment); setDone(d.assessment.completed); }).catch((e) => setError(e.message));
  }, [id]);

  async function toggle(skill, checked) {
    setDone(checked ? [...done, skill] : done.filter((s) => s !== skill)); // optimistic update
    try {
      const d = await api(`/assessments/${id}/milestone`, { method: 'PUT', body: { skill, done: checked } });
      setDone(d.completed);
    } catch (e) { setError(e.message); setDone(a.completed); }
  }

  if (error && !a) return <div className="container section"><p className="error" role="alert">{error}</p><Link className="button" to="/dashboard">Back to dashboard</Link></div>;
  if (!a) return <p className="container section muted" role="status">Loading your result…</p>;

  const r = a.result;
  const pct = r.roadmap.length ? Math.round((done.length / r.roadmap.length) * 100) : 100;

  return (
    <div className="container section">
      <Link to="/dashboard">← Back to dashboard</Link>
      <h1 className="h1-sm" style={{ marginTop: '.75rem' }}>Your {a.careerName} result</h1>

      <section className="surface verdict" aria-labelledby="verdict">
        <Ring value={r.readiness} tone={r.verdict.tone} />
        <div>
          <h2 id="verdict" className={toneClass(r.verdict.tone)}>{r.verdict.label}</h2>
          <p className="muted" style={{ margin: 0 }}>Readiness is the share of the required skill levels you already cover. It is an estimate, not a prediction about getting a job.</p>
        </div>
      </section>

      <section className="surface" style={{ marginTop: '1.5rem' }} aria-labelledby="talk">
        <h2 id="talk">Here's what I see</h2>
        <div className="well stack">{r.narrative.map((t, i) => <p key={i} style={{ margin: 0 }}>{t}</p>)}</div>
        <p style={{ margin: '1rem 0 0' }}><button className="button" onClick={() => askCoach(`I got ${r.readiness}% for ${a.careerName}. What should I focus on this week?`)}>Ask the coach about this result</button></p>
      </section>

      <section className="surface" style={{ marginTop: '1.5rem' }} aria-labelledby="gap">
        <h2 id="gap">Your skills against the career</h2>
        <div className="stack">
          {r.analysis.map((s) => (
            <div key={s.skill}>
              <div className="between">
                <strong>{s.skill}</strong>
                <span className={s.gap === 0 ? 'stat--up' : s.current === 0 ? 'stat--warn' : 'stat--mid'}>{s.status}: you {s.current}/5, needs {s.required}/5</span>
              </div>
              <Meter value={(Math.min(s.current, s.required) / s.required) * 100} tone={s.gap === 0 ? 'up' : s.current === 0 ? 'warn' : 'mid'} label={`${s.skill} progress towards required level`} />
            </div>
          ))}
        </div>
      </section>

      <section className="surface" style={{ marginTop: '1.5rem' }} aria-labelledby="road">
        <h2 id="road">Your roadmap</h2>
        {r.roadmap.length === 0 ? <p className="muted">Nothing left to learn for the skills I check. Build the projects below to prove it.</p> : (
          <>
            <p className="muted">About {r.totalWeeks} weeks at {a.hoursPerWeek} hours a week. Tick a step when you finish it.</p>
            <div style={{ marginBottom: '1.25rem' }}>
              <div className="between"><span>Roadmap progress</span><strong>{done.length} of {r.roadmap.length}</strong></div>
              <Meter value={pct} tone="up" label="Roadmap progress" />
            </div>
            <ol className="plain stack">
              {r.roadmap.map((m) => (
                <li key={m.skill} className="well milestone">
                  <input id={`m-${m.skill}`} type="checkbox" checked={done.includes(m.skill)} onChange={(e) => toggle(m.skill, e.target.checked)} />
                  <div>
                    <label htmlFor={`m-${m.skill}`}><strong>{m.skill}</strong>: level {m.from} to {m.to}</label>
                    <p className="muted" style={{ margin: '.25rem 0' }}>Weeks {m.startWeek === m.endWeek ? m.startWeek : `${m.startWeek} to ${m.endWeek}`} · about {m.hours} hours. {m.why}</p>
                    <a href={m.resource.url} target="_blank" rel="noopener noreferrer">{m.resource.title} (opens in a new tab)</a>
                  </div>
                </li>
              ))}
            </ol>
          </>
        )}
        {error && <p className="error" role="alert">{error}</p>}
      </section>

      <section className="surface" style={{ marginTop: '1.5rem' }} aria-labelledby="proj">
        <h2 id="proj">Projects to build</h2>
        <div className="grid grid--3">
          {r.projects.map((p) => (
            <article key={p.title} className="well"><h3 className="h3">{p.title}</h3><p className="pills" style={{ margin: 0 }}>{p.skills.map((s) => <span key={s} className="pill">{s}</span>)}</p></article>
          ))}
        </div>
      </section>
    </div>
  );
}
