import { HttpError } from './errors.js';
import { config } from './config.js';

const baseUrl = 'https://api.rawg.io/api';

function pickYear(released) {
  if (!released) return null;
  const year = Number(String(released).slice(0, 4));
  return Number.isFinite(year) ? year : null;
}

function normalizeGame(game) {
  return {
    rawgId: String(game.id),
    title: game.name,
    coverUrl: game.background_image || null,
    genre: game.genres?.[0]?.name || null,
    developer: game.developers?.[0]?.name || game.publishers?.[0]?.name || null,
    releaseYear: pickYear(game.released)
  };
}

export async function searchRawgGames(query) {
  const url = new URL(`${baseUrl}/games`);
  url.searchParams.set('key', config.rawgApiKey);
  url.searchParams.set('search', query);
  url.searchParams.set('page_size', '12');

  const response = await fetch(url);

  if (!response.ok) {
    throw new HttpError(502, 'Falha ao consultar a RAWG');
  }

  const data = await response.json();
  return data.results.map(normalizeGame);
}

export async function getRawgGame(rawgId) {
  const url = new URL(`${baseUrl}/games/${rawgId}`);
  url.searchParams.set('key', config.rawgApiKey);

  const response = await fetch(url);

  if (response.status === 404) {
    throw new HttpError(404, 'Jogo nao encontrado na RAWG');
  }

  if (!response.ok) {
    throw new HttpError(502, 'Falha ao consultar detalhes na RAWG');
  }

  return normalizeGame(await response.json());
}
