import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../auth.js';
import { query } from '../db.js';
import { HttpError, notFound } from '../errors.js';
import { getRawgGame } from '../rawg.js';

const router = Router();

const statuses = ['playing', 'done', 'dropped', 'wishlist'];

const addSchema = z.object({
  rawgId: z.string().min(1),
  status: z.enum(statuses).default('wishlist')
});

const patchSchema = z.object({
  status: z.enum(statuses).optional(),
  rating: z.number().int().min(1).max(5).nullable().optional(),
  notes: z.string().max(4000).nullable().optional()
});

function entrySelect() {
  return `
    SELECT
      be.id,
      be.status,
      be.rating,
      be.notes,
      be.updated_at AS "updatedAt",
      g.id AS "gameId",
      g.rawg_id AS "rawgId",
      g.title,
      g.cover_url AS "coverUrl",
      g.genre,
      g.developer,
      g.release_year AS "releaseYear"
    FROM backlog_entries be
    JOIN games g ON g.id = be.game_id
  `;
}

function entrySelectFromCte(cteName) {
  return `
    SELECT
      be.id,
      be.status,
      be.rating,
      be.notes,
      be.updated_at AS "updatedAt",
      g.id AS "gameId",
      g.rawg_id AS "rawgId",
      g.title,
      g.cover_url AS "coverUrl",
      g.genre,
      g.developer,
      g.release_year AS "releaseYear"
    FROM ${cteName} be
    JOIN games g ON g.id = be.game_id
  `;
}

async function upsertGame(rawgId) {
  const cached = await query(
    `SELECT *, cached_at > now() - interval '30 days' AS fresh
     FROM games
     WHERE rawg_id = $1`,
    [rawgId]
  );

  if (cached.rows[0]?.fresh) {
    return cached.rows[0];
  }

  const game = await getRawgGame(rawgId);

  const result = await query(
    `INSERT INTO games (rawg_id, title, cover_url, genre, developer, release_year, cached_at)
     VALUES ($1, $2, $3, $4, $5, $6, now())
     ON CONFLICT (rawg_id) DO UPDATE SET
       title = excluded.title,
       cover_url = excluded.cover_url,
       genre = excluded.genre,
       developer = excluded.developer,
       release_year = excluded.release_year,
       cached_at = now()
     RETURNING *`,
    [game.rawgId, game.title, game.coverUrl, game.genre, game.developer, game.releaseYear]
  );

  return result.rows[0];
}

router.use(requireAuth);

router.get('/', async (req, res, next) => {
  try {
    const result = await query(
      `${entrySelect()}
       WHERE be.user_id = $1
       ORDER BY be.updated_at DESC`,
      [req.user.sub]
    );

    res.json({ entries: result.rows });
  } catch (error) {
    next(error);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const input = addSchema.parse(req.body);
    const game = await upsertGame(input.rawgId);

    const result = await query(
      `WITH inserted AS (
         INSERT INTO backlog_entries (user_id, game_id, status)
         VALUES ($1, $2, $3)
         RETURNING *
       )
       ${entrySelectFromCte('inserted')}`,
      [req.user.sub, game.id, input.status]
    );

    if (result.rowCount === 0) {
      throw new HttpError(500, 'Jogo adicionado, mas nao foi possivel carregar a entrada');
    }

    res.status(201).json({ entry: result.rows[0] });
  } catch (error) {
    if (error.code === '23505') {
      return next(new HttpError(400, 'Jogo ja esta no backlog'));
    }

    return next(error);
  }
});

router.patch('/:id', async (req, res, next) => {
  try {
    const input = patchSchema.parse(req.body);

    if (Object.keys(input).length === 0) {
      throw new HttpError(400, 'Informe ao menos um campo para atualizar');
    }

    const result = await query(
      `WITH updated AS (
         UPDATE backlog_entries
         SET
           status = COALESCE($3, status),
           rating = CASE WHEN $4 THEN $5 ELSE rating END,
           notes = CASE WHEN $6 THEN $7 ELSE notes END
         WHERE id = $1 AND user_id = $2
         RETURNING *
       )
       ${entrySelectFromCte('updated')}`,
      [
        req.params.id,
        req.user.sub,
        input.status ?? null,
        Object.hasOwn(input, 'rating'),
        input.rating ?? null,
        Object.hasOwn(input, 'notes'),
        input.notes ?? null
      ]
    );

    if (result.rowCount === 0) {
      throw notFound('Entrada nao encontrada');
    }

    res.json({ entry: result.rows[0] });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const result = await query(
      'DELETE FROM backlog_entries WHERE id = $1 AND user_id = $2 RETURNING id',
      [req.params.id, req.user.sub]
    );

    if (result.rowCount === 0) {
      throw notFound('Entrada nao encontrada');
    }

    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

export default router;
