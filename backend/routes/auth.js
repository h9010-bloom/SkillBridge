import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import auth from '../middleware/auth.js';
import wrap from '../utils/wrap.js';

const router = Router();
const sign = (u) => jwt.sign({ id: u._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
const pub = (u) => ({ id: u._id, name: u.name, email: u.email, education: u.education });

router.post('/register', wrap(async (req, res) => {
  const { name, email, password, education } = req.body || {};
  if (typeof name !== 'string' || name.trim().length < 2)
    return res.status(400).json({ message: 'Enter your name (at least 2 characters).' });
  if (typeof email !== 'string' || !/^\S+@\S+\.\S+$/.test(email))
    return res.status(400).json({ message: 'Enter a valid email address.' });
  if (typeof password !== 'string' || password.length < 8)
    return res.status(400).json({ message: 'Use a password with at least 8 characters.' });
  if (await User.findOne({ email: email.toLowerCase() }))
    return res.status(409).json({ message: 'An account with this email already exists. Try logging in.' });
  const user = await User.create({
    name: name.trim(),
    email,
    password: await bcrypt.hash(password, 10),
    education: typeof education === 'string' ? education : '',
  });
  res.status(201).json({ token: sign(user), user: pub(user) });
}));

router.post('/login', wrap(async (req, res) => {
  const { email, password } = req.body || {};
  const user = typeof email === 'string' ? await User.findOne({ email: email.toLowerCase() }) : null;
  if (!user || typeof password !== 'string' || !(await bcrypt.compare(password, user.password)))
    return res.status(401).json({ message: 'Email or password is incorrect.' });
  res.json({ token: sign(user), user: pub(user) });
}));

router.get('/me', auth, wrap(async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) return res.status(401).json({ message: 'Please log in again.' });
  res.json({ user: pub(user) });
}));

export default router;
