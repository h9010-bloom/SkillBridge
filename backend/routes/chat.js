import { Router } from 'express';
import auth from '../middleware/auth.js';
import wrap from '../utils/wrap.js';
import User from '../models/User.js';
import Assessment from '../models/Assessment.js';

const router = Router();
router.use(auth);

async function askClaude(system, messages) {
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': process.env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({ model: process.env.CHAT_MODEL || 'claude-sonnet-5-5', max_tokens: 600, system, messages }),
  });
  if (!r.ok) throw new Error(`Anthropic API ${r.status}`);
  const d = await r.json();
  return d.content.filter((b) => b.type === 'text').map((b) => b.text).join('\n').trim();
}

// Simple fallback used when no API key is set or the AI call fails.
function offlineReply(question, recent, name) {
  const t = question.toLowerCase();
  const first = String(name || 'there').split(' ')[0];
  const a = recent[0];
  if (!a) return `Hi ${first}! I don't have a skill check from you yet. Search for a career on your dashboard, open it and fill in the skill check, and I can talk through your exact gaps. Which career are you curious about?`;
  const r = a.result;
  const next = r.roadmap[0];
  if (/project|portfolio/.test(t)) return `For ${a.careerName}, good projects right now are: ${r.projects.map((p) => p.title).join('; ')}. Pick one and build a small version first, then improve it.`;
  if (/how long|weeks|hours|time/.test(t)) return `Your ${a.careerName} plan is about ${r.totalWeeks} weeks at ${a.hoursPerWeek} hours a week. It's a rough estimate, so use it as a guide, not a deadline.`;
  if (/resource|course|learn|where|study/.test(t) && next) return `Start with ${next.skill}. A good free place is ${next.resource.title}: ${next.resource.url}. Aim to go from level ${next.from} to ${next.to}.`;
  if (/ready|eligible|chance|job|fit/.test(t)) return `Your ${a.careerName} readiness is ${r.readiness}%. That's an estimate of how much of the required skills you cover, not a guarantee. ${r.verdict.label}.`;
  return `From your ${a.careerName} check (${r.readiness}% readiness), your next step is ${next ? next.skill : 'building projects that prove your skills'}. Ask me about resources, projects or how long it will take. (Offline coach: add an API key on the server for fuller answers.)`;
}

router.post('/', wrap(async (req, res) => {
  const raw = Array.isArray(req.body?.messages) ? req.body.messages : [];
  const messages = raw
    .filter((m) => m && ['user', 'assistant'].includes(m.role) && typeof m.content === 'string' && m.content.trim())
    .map((m) => ({ role: m.role, content: m.content.slice(0, 2000) }))
    .slice(-12);
  while (messages.length && messages[0].role !== 'user') messages.shift();
  if (!messages.length || messages.at(-1).role !== 'user')
    return res.status(400).json({ message: 'Type a question first.' });

  const [user, recent] = await Promise.all([
    User.findById(req.user.id).select('name education').lean(),
    Assessment.find({ user: req.user.id }).sort({ createdAt: -1 }).limit(3).lean(),
  ]);

  if (process.env.ANTHROPIC_API_KEY) {
    const context = recent.length
      ? recent.map((a) => `- ${a.careerName}: readiness ${a.result.readiness}%. Next skills: ${a.result.roadmap.slice(0, 3).map((m) => `${m.skill} (level ${m.from} of ${m.to})`).join(', ') || 'none'}. Study time: ${a.hoursPerWeek} h/week.`).join('\n')
      : 'The student has not completed a skill check yet.';
    const system = `You are the SkillBridge career coach for students. Be warm, practical and concise (under 180 words). Write plain text with no markdown. Student: ${user?.name || 'a student'}${user?.education ? `, studying ${user.education}` : ''}.\nTheir recent skill checks:\n${context}\nGround advice in this data. Readiness scores are estimates, never promise jobs. Suggest one concrete next step. If asked about something unrelated to skills or careers, gently steer back.`;
    try {
      return res.json({ reply: await askClaude(system, messages), mode: 'ai' });
    } catch (e) {
      console.error('Chat AI error:', e.message);
    }
  }
  res.json({ reply: offlineReply(messages.at(-1).content, recent, user?.name), mode: 'offline' });
}));

export default router;
