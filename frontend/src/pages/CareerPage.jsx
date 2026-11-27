import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { LEVELS } from '../levels.js';

const EDU = ['High school', 'Diploma', 'B.Tech / B.E.', 'BCA / B.Sc', 'MCA / M.Tech', 'Other'];

export default function CareerPage() {
  const { slug } = useParams();
  const { user } = useAuth();
  const nav = useNavigate();
  const [career, setCareer] = useState(null);
  const [error, setError] = useState('');
  const [levels, setLevels] = useState({});
  const [education, setEducation] = useState(user.education || EDU[2]);
  const [hours, setHours] = useState(8);
  const [interests, setInterests] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api(`/careers/${slug}`).then((d) => {
      setCareer(d.career);
      setLevels(Object.fromEntries(d.career.requiredSkills.map((s) => [s.skill, 0])));
    }).catch((e) => setError(e.message));
  }, [slug]);

  async function submit(e) {
    e.preventDefault();
    setBusy(true); setError('');
    try {
      const d = await api('/assessments', {
        method: 'POST',
        body: { careerSlug: slug, education, hoursPerWeek: hours, interests, skills: Object.entries(levels).map(([skill, level]) => ({ skill, level })) },
      });
      nav(`/result/${d.assessment._id}`);
    } catch (ex) { setError(ex.message); setBusy(false); }
  }

  if (error && !career) return <div className="container section"><p className="error" role="alert">{error}</p><Link className="button" to="/dashboard">Back to dashboard</Link></div>;
  if (!career) return <p className="container section muted" role="status">Loading career…</p>;

  return (
    <div className="container section">
      <Link to="/dashboard">← Back to dashboard</Link>
      <header className="surface career-head">
        <span className="icon icon--lg well" aria-hidden="true">{career.icon}</span>
        <div>
          <h1 className="h1-sm">{career.name}</h1>
          <p className="lead" style={{ margin: 0 }}>{career.description}</p>
        </div>
      </header>

      <div className="grid grid--2" style={{ marginTop: '1.5rem' }}>
        <section className="surface" aria-labelledby="day"><h2 id="day" className="h3">A typical week</h2><p className="muted" style={{ margin: 0 }}>{career.dayToDay}</p></section>
        <section className="surface" aria-labelledby="need"><h2 id="need" className="h3">Skills this career asks for</h2>
          <ul className="plain">{career.requiredSkills.map((s) => <li key={s.skill}><strong>{s.skill}</strong> <span className="muted">needs {LEVELS[s.level].toLowerCase()} level{s.importance === 3 ? ' (core)' : ''}</span></li>)}</ul>
        </section>
      </div>

      <form className="surface stack" style={{ marginTop: '1.5rem' }} onSubmit={submit}>
        <div>
          <h2>Skill check</h2>
          <p className="muted" style={{ margin: 0 }}>Rate yourself honestly from 0 (never used) to 5 (expert). SkillBridge uses this to check whether {career.name} fits you today and to build your plan.</p>
        </div>
        <div className="grid grid--3">
          <div className="field"><label htmlFor="edu">Education level</label>
            <select id="edu" value={education} onChange={(e) => setEducation(e.target.value)}>{EDU.map((x) => <option key={x}>{x}</option>)}</select></div>
          <div className="field"><label htmlFor="hrs">Hours you can study each week</label>
            <input id="hrs" type="number" min="1" max="60" value={hours} onChange={(e) => setHours(e.target.value)} /></div>
          <div className="field"><label htmlFor="int">Your interests (comma separated)</label>
            <input id="int" value={interests} onChange={(e) => setInterests(e.target.value)} placeholder="web, design, data" /></div>
        </div>

        <div className="well stack">
          {career.requiredSkills.map((s) => {
            const key = s.skill.replace(/\W+/g, '-');
            return (
              <fieldset key={s.skill} className="level">
                <legend>{s.skill}</legend>
                <div className="seg">
                  {LEVELS.map((l, i) => (
                    <span key={i}>
                      <input type="radio" id={`${key}-${i}`} name={s.skill} checked={levels[s.skill] === i} onChange={() => setLevels({ ...levels, [s.skill]: i })} />
                      <label htmlFor={`${key}-${i}`}><span className="sr-only">{l}, </span>{i}</label>
                    </span>
                  ))}
                </div>
                <p className="muted level__hint">You: {LEVELS[levels[s.skill] ?? 0]}. This career needs: {LEVELS[s.level]}.</p>
              </fieldset>
            );
          })}
        </div>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="button button--primary" disabled={busy}>{busy ? 'Checking…' : 'Check my fit'}</button>
      </form>
    </div>
  );
}
