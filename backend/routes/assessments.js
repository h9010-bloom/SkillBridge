import { Router } from 'express';
import auth from '../middleware/auth.js';
import wrap from '../utils/wrap.js';
import Career from '../models/Career.js';
import User from '../models/User.js';
import Assessment from '../models/Assessment.js';
import { analyze } from '../services/analyzer.js';

const router = Router();
router.use(auth);

router.post('/', wrap(async (req, res) => {
  const { careerSlug, education, hoursPerWeek, interests, skills } = req.body || {};
  const career = await Career.findOne({ slug: careerSlug }).lean();
  if (!career) return res.status(404).json({ message: 'We could not find that career.' });
  if (!Array.isArray(skills) || !skills.length)
    return res.status(400).json({ message: 'Rate your skills before checking your fit.' });

  const allowed = new Set(career.requiredSkills.map((r) => r.skill));
  const clean = skills
    .filter((s) => s && allowed.has(s.skill))
    .map((s) => ({ skill: s.skill, level: Math.max(0, Math.min(5, Math.round(Number(s.level) || 0))) }));
  const hours = Math.max(1, Math.min(60, Number(hoursPerWeek) || 8));
  const list = (Array.isArray(interests) ? interests : String(interests || '').split(','))
    .map((i) => String(i).trim().slice(0, 40)).filter(Boolean).slice(0, 8);

  const user = await User.findById(req.user.id).select('name');
  const result = analyze(career, clean, { hoursPerWeek: hours, interests: list, name: user?.name });
  const assessment = await Assessment.create({
    user: req.user.id, careerSlug: career.slug, careerName: career.name,
    education: String(education || '').slice(0, 60), hoursPerWeek: hours,
    interests: list, skills: clean, result,
  });
  res.status(201).json({ assessment });
}));

router.get('/', wrap(async (req, res) => {
  const rows = await Assessment.find({ user: req.user.id }).sort({ createdAt: -1 }).lean();
  res.json({
    assessments: rows.map((a) => ({
      _id: a._id, careerSlug: a.careerSlug, careerName: a.careerName, createdAt: a.createdAt,
      readiness: a.result.readiness, verdict: a.result.verdict,
      totalMilestones: a.result.roadmap.length, doneCount: a.completed.length,
    })),
  });
}));

router.get('/:id', wrap(async (req, res) => {
  const assessment = await Assessment.findOne({ _id: req.params.id, user: req.user.id }).lean();
  if (!assessment) return res.status(404).json({ message: 'We could not find that result.' });
  res.json({ assessment });
}));

// Tick or untick a roadmap milestone. The user filter makes sure you can only edit your own data.
router.put('/:id/milestone', wrap(async (req, res) => {
  const { skill, done } = req.body || {};
  const a = await Assessment.findOne({ _id: req.params.id, user: req.user.id });
  if (!a) return res.status(404).json({ message: 'We could not find that result.' });
  if (!a.result.roadmap.some((m) => m.skill === skill))
    return res.status(400).json({ message: 'That skill is not in this roadmap.' });
  const set = new Set(a.completed);
  done ? set.add(skill) : set.delete(skill);
  a.completed = [...set];
  await a.save();
  res.json({ completed: a.completed });
}));

export default router;
