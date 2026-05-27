import bcrypt from 'bcryptjs';
import { Router } from 'express';
import { z } from 'zod';
import { clearAuthCookie, createToken, requireAuth, setAuthCookie } from '../auth.js';
import { query } from '../db.js';
import { HttpError } from '../errors.js';

const router = Router();

const authSchema = z.object({
  email: z.string().email().max(255).transform((value) => value.toLowerCase()),
  password: z.string().min(8).max(120),
  remember: z.boolean().default(true)
});

const registerSchema = authSchema.extend({
  name: z.string().min(2).max(120)
});

function publicUser(user) {
  return {
    id: user.id,
    email: user.email,
    name: user.name
  };
}

router.post('/register', async (req, res, next) => {
  try {
    const input = registerSchema.parse(req.body);
    const passwordHash = await bcrypt.hash(input.password, 10);

    const result = await query(
      `INSERT INTO users (email, name, password_hash)
       VALUES ($1, $2, $3)
       RETURNING id, email, name`,
      [input.email, input.name, passwordHash]
    );

    const user = result.rows[0];
    setAuthCookie(res, createToken(user), input.remember);
    res.status(201).json({ user });
  } catch (error) {
    if (error.code === '23505') {
      return next(new HttpError(400, 'Email ja cadastrado'));
    }

    return next(error);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const input = authSchema.parse(req.body);
    const result = await query('SELECT * FROM users WHERE email = $1', [input.email]);
    const user = result.rows[0];

    if (!user || !(await bcrypt.compare(input.password, user.password_hash))) {
      throw new HttpError(401, 'Email ou senha invalidos');
    }

    setAuthCookie(res, createToken(user), input.remember);
    res.json({ user: publicUser(user) });
  } catch (error) {
    next(error);
  }
});

router.post('/logout', (_req, res) => {
  clearAuthCookie(res);
  res.status(204).send();
});

router.get('/me', requireAuth, (req, res) => {
  res.json({
    user: {
      id: req.user.sub,
      email: req.user.email,
      name: req.user.name
    }
  });
});

export default router;
