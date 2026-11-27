import { useEffect, useRef, useState } from 'react';
import { api } from '../api.js';

const GREETING = "Hi, I'm your SkillBridge coach. Ask me about your skills, what to learn first or which career fits you.";
const IDEAS = ['What should I learn first?', 'Which projects should I build?', 'How long will this take?'];

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState([{ role: 'assistant', content: GREETING }]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const endRef = useRef(null);
  const inputRef = useRef(null);

  // Other pages can prefill a question: window.dispatchEvent(new CustomEvent('sb:chat', { detail: '...' }))
  useEffect(() => {
    const h = (e) => { setOpen(true); setText(e.detail || ''); };
    window.addEventListener('sb:chat', h);
    return () => window.removeEventListener('sb:chat', h);
  }, []);
  useEffect(() => { if (open) inputRef.current?.focus(); }, [open]);
  useEffect(() => { endRef.current?.scrollIntoView({ block: 'end' }); }, [msgs, busy]);

  async function send(question) {
    const q = question.trim();
    if (!q || busy) return;
    const next = [...msgs, { role: 'user', content: q }];
    setMsgs(next); setText(''); setBusy(true);
    try {
      const d = await api('/chat', { method: 'POST', body: { messages: next } });
      setMsgs([...next, { role: 'assistant', content: d.reply }]);
    } catch (e) {
      setMsgs([...next, { role: 'assistant', content: `I couldn't answer just now. ${e.message}` }]);
    } finally { setBusy(false); }
  }

  return (
    <>
      {open && (
        <section className="chat surface" role="dialog" aria-label="Career coach chat" onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}>
          <div className="chat__head">
            <h2>Career coach</h2>
            <button className="button button--sm" onClick={() => setOpen(false)} aria-label="Close chat">✕</button>
          </div>
          <div className="chat__log well" aria-live="polite">
            {msgs.map((m, i) => <p key={i} className={`bubble ${m.role === 'user' ? 'bubble--me' : 'bubble--bot'}`}>{m.content}</p>)}
            {busy && <p className="bubble bubble--bot muted">Thinking…</p>}
            {msgs.length === 1 && (
              <div className="chat__ideas">
                {IDEAS.map((i) => <button key={i} className="button button--sm" onClick={() => send(i)}>{i}</button>)}
              </div>
            )}
            <div ref={endRef} />
          </div>
          <form className="chat__form" onSubmit={(e) => { e.preventDefault(); send(text); }}>
            <label className="sr-only" htmlFor="chat-input">Your question</label>
            <input id="chat-input" ref={inputRef} value={text} maxLength={500} onChange={(e) => setText(e.target.value)} placeholder="Ask about your skills or career" autoComplete="off" />
            <button className="button button--primary" disabled={busy || !text.trim()}>Send</button>
          </form>
        </section>
      )}
      <button className="button button--primary chat-fab" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label={open ? 'Close career coach chat' : 'Open career coach chat'}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z" /></svg>
      </button>
    </>
  );
}
