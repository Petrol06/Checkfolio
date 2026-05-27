import { Search, X } from 'lucide-react';
import React from 'react';
import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { statusOptions } from '../status.js';

export default function SearchModal({ onClose, onAdded }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [status, setStatus] = useState('wishlist');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [suggestionsHovered, setSuggestionsHovered] = useState(false);

  useEffect(() => {
    const searchTerm = query.trim();

    if (searchTerm.length < 1) {
      setResults([]);
      return;
    }

    const timeout = window.setTimeout(async () => {
      setLoading(true);
      setError('');

      try {
        const data = await api.searchGames(searchTerm);
        setResults(data.games);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }, 350);

    return () => window.clearTimeout(timeout);
  }, [query]);

  async function handleSearch(event) {
    event.preventDefault();
    if (query.trim().length < 1) return;

    setLoading(true);
    setError('');

    try {
      const data = await api.searchGames(query);
      setResults(data.games);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function addGame(rawgId) {
    setError('');

    try {
      const data = await api.addEntry({ rawgId, status });
      if (!data?.entry) {
        throw new Error('Jogo adicionado, mas a API nao retornou a entrada completa. Recarregue a pagina.');
      }
      onAdded(data.entry);
      onClose();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-stone-950/60 p-4 backdrop-blur-sm">
      <div className="surface-panel animate-pop-in mx-auto mt-4 flex max-h-[92vh] max-w-5xl flex-col overflow-hidden rounded-md shadow-2xl">
        <div className="glass-header flex items-center justify-between border-b border-white/10 p-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-amber-200">Catalogo de jogos</p>
            <h2 className="text-xl font-semibold text-white">Buscar jogo</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="action-button inline-flex h-10 w-10 items-center justify-center rounded-md border border-white/20 bg-white/10 text-white hover:bg-white/20"
            title="Fechar"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        <div className="modal-scroll min-h-0 flex-1 space-y-4 overflow-y-auto p-4">
          <form onSubmit={handleSearch} className="grid gap-3 md:grid-cols-[1fr_180px_auto]">
            <label
              className="relative block"
              onMouseEnter={() => setSuggestionsHovered(true)}
              onMouseLeave={() => setSuggestionsHovered(false)}
            >
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" size={18} />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Nome do jogo"
                className="focus-ring h-11 w-full rounded-md border border-stone-300 bg-white pl-10 pr-3 outline-none"
              />
              {suggestionsHovered && query.trim().length > 0 && results.length > 0 && (
                <div className="absolute left-0 right-0 top-12 z-20 max-h-72 overflow-y-auto rounded-md border border-stone-300 bg-white shadow-xl">
                  {results.slice(0, 7).map((game) => (
                    <button
                      key={game.rawgId}
                      type="button"
                      onClick={() => {
                        setQuery(game.title);
                        setSuggestionsHovered(false);
                      }}
                      className="grid w-full grid-cols-[48px_1fr] items-center gap-3 border-b border-stone-100 px-3 py-2 text-left last:border-b-0 hover:bg-[var(--amber-soft)]"
                    >
                      {game.coverUrl ? (
                        <img src={game.coverUrl} alt="" className="h-12 w-12 rounded object-cover" />
                      ) : (
                        <div className="cover-fallback h-12 w-12 rounded" />
                      )}
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-semibold text-stone-950">{game.title}</span>
                        <span className="block truncate text-xs text-stone-600">
                          {[game.genre, game.releaseYear].filter(Boolean).join(' - ') || 'Sem metadados'}
                        </span>
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </label>
            <select
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              className="focus-ring h-11 rounded-md border border-stone-300 bg-white px-3 outline-none"
            >
              {statusOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <button type="submit" className="action-button h-11 rounded-md bg-[var(--teal)] px-5 font-bold text-white shadow-sm hover:bg-[var(--teal-dark)]">
              {loading ? 'Buscando...' : 'Buscar'}
            </button>
          </form>

          {error && <p className="rounded-md border border-[var(--coral-soft)] bg-[var(--coral-soft)] p-3 text-sm text-[#a92f29]">{error}</p>}

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {results.map((game) => (
              <article key={game.rawgId} className="interactive-card overflow-hidden rounded-md border border-stone-300/80 bg-white shadow-sm hover:border-[var(--teal)] hover:shadow-xl">
                {game.coverUrl ? (
                  <div className="cover-sheen h-36 w-full">
                    <img src={game.coverUrl} alt="" className="h-full w-full object-cover transition duration-300 hover:scale-105" />
                  </div>
                ) : (
                  <div className="cover-fallback h-36 w-full" />
                )}
                <div className="space-y-3 p-3">
                  <div>
                    <h3 className="line-clamp-2 font-semibold">{game.title}</h3>
                    <p className="mt-1 text-sm text-stone-600">{[game.genre, game.releaseYear].filter(Boolean).join(' • ')}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => addGame(game.rawgId)}
                    className="action-button h-10 w-full rounded-md border border-[var(--teal)] font-bold text-[var(--teal-dark)] hover:bg-[#e0f6f0]"
                  >
                    Adicionar
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
