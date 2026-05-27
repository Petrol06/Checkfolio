import { Link } from 'react-router-dom';
import React from 'react';
import { CheckCircle2, Star } from 'lucide-react';
import { statusLabel, statusTone } from '../status.js';

export default function GameCard({ entry }) {
  const notesPreview = entry.notes?.trim();
  const accent = statusAccent(entry.status);

  return (
    <Link
      to={`/game/${entry.id}`}
      className="interactive-card group relative grid grid-cols-[86px_1fr] gap-4 overflow-hidden rounded-md border border-stone-300/80 bg-white/90 p-3 pl-4 shadow-sm hover:border-[var(--teal)] hover:shadow-xl"
    >
      <span className={`absolute bottom-0 left-0 top-0 w-1.5 ${accent}`} />
      {entry.coverUrl ? (
        <span className="cover-sheen relative block h-36 w-[86px] rounded shadow-sm">
          <img src={entry.coverUrl} alt="" className="h-full w-full rounded object-cover transition duration-300 group-hover:scale-105 group-hover:brightness-105" />
          {entry.status === 'done' && (
            <span className="absolute -right-2 -top-2 inline-flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-[var(--sky)] text-white shadow-xl">
              <CheckCircle2 size={22} aria-hidden="true" />
            </span>
          )}
        </span>
      ) : (
        <div className="cover-fallback cover-sheen relative h-36 w-[86px] rounded">
          {entry.status === 'done' && (
            <span className="absolute -right-2 -top-2 inline-flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-[var(--sky)] text-white shadow-xl">
              <CheckCircle2 size={22} aria-hidden="true" />
            </span>
          )}
        </div>
      )}
      <div className="min-w-0">
        <div className="mb-2 flex items-start justify-between gap-3">
          <h3 className="truncate text-lg font-semibold text-stone-950 transition group-hover:text-[var(--teal-dark)]">{entry.title}</h3>
          <span className={`shrink-0 rounded px-2.5 py-1 text-xs font-bold shadow-sm ${statusTone(entry.status)}`}>
            {entry.status === 'done' && <CheckCircle2 className="mr-1 inline" size={14} aria-hidden="true" />}
            {statusLabel(entry.status)}
          </span>
        </div>
        <p className="truncate text-sm text-stone-600">
          {[entry.developer, entry.genre, entry.releaseYear].filter(Boolean).join(' • ') || 'Sem metadados'}
        </p>
        <p className={`mt-3 line-clamp-2 rounded-md border-l-4 px-3 py-2 text-sm leading-6 transition group-hover:translate-x-1 ${notesPreview ? 'border-[var(--amber)] bg-[var(--amber-soft)] text-stone-700' : 'border-stone-200 bg-stone-50 text-stone-400'}`}>
          {notesPreview || 'Sem observacoes ainda.'}
        </p>
        <div className="mt-3 flex items-center gap-1 text-sm font-medium text-stone-600">
          <Star size={16} className={entry.rating ? 'fill-amber-400 text-amber-500' : 'text-stone-300'} />
          <span>{entry.rating ? `${entry.rating}/5` : 'Sem nota'}</span>
        </div>
      </div>
    </Link>
  );
}

function statusAccent(status) {
  const accents = {
    playing: 'bg-[var(--teal)]',
    done: 'bg-[var(--sky)]',
    dropped: 'bg-[var(--coral)]',
    wishlist: 'bg-[var(--amber)]'
  };

  return accents[status] || 'bg-stone-300';
}
