import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../auth.js';
import { searchRawgGames } from '../rawg.js';

const router = Router();

router.get('/search', requireAuth, async (req, res, next) => {
  try {
    const { q } = z.object({ q: z.string().trim().min(1) }).parse(req.query);
    const games = await searchRawgGames(q);
    res.json({ games });
  } catch (error) {
    next(error);
  }
});

export default router;
