import { Router } from 'express';
import Career from '../models/Career.js';
import wrap from '../utils/wrap.js';

const router = Router();
const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Search by career name, tagline, tags or a required skill.
router.get('/', wrap(async (req, res) => {
  const q = String(req.query.q || '').trim().slice(0, 60);
  const filter = q
    ? { $or: ['name', 'tagline', 'tags', 'requiredSkills.skill'].map((f) => ({ [f]: new RegExp(escape(q), 'i') })) }
    : {};
  const careers = await Career.find(filter).select('-dayToDay -projects').lean();
  res.json({ careers });
}));

router.get('/:slug', wrap(async (req, res) => {
  const career = await Career.findOne({ slug: req.params.slug }).lean();
  if (!career) return res.status(404).json({ message: 'We could not find that career.' });
  res.json({ career });
}));

export default router;
