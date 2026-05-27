import { ArrowLeft, CheckCircle2, ChevronRight, Save, Star, Trash2 } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import React from 'react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import AppShell from '../components/AppShell.jsx';
import { api } from '../api.js';
import { statusOptions } from '../status.js';

export default function GameDetailPage({ app }) {
  const { entryId } = useParams();
  const navigate = useNavigate();
  const entry = app.entries.find((item) => item.id === entryId);
  const [notes, setNotes] = useState(entry?.notes || '');
  const [noteStatus, setNoteStatus] = useState('idle');
  const [error, setError] = useState('');
  const hasUnsavedNotes = entry ? notes !== (entry.notes || '') : false;
  const entries = app.entries.filter(Boolean);
  const currentIndex = entries.findIndex((item) => item.id === entryId);
  const nextEntry = currentIndex >= 0 ? entries[currentIndex + 1] : null;

  useEffect(() => {
    setNotes(entry?.notes || '');
    setNoteStatus('idle');
  }, [entry?.id, entry?.notes]);

  const saveNotes = useCallback(
    async (nextNotes) => {
      if (!entry || nextNotes === (entry.notes || '')) return true;

      setNoteStatus('saving');
      setError('');

      try {
        const data = await api.updateEntry(entry.id, { notes: nextNotes });
        if (!data?.entry) {
          throw new Error('A API nao retornou a entrada atualizada.');
        }
        replaceEntry(app.setEntries, data.entry);
        setNoteStatus('saved');
        app.notify({ type: 'success', title: 'Observacoes salvas', message: entry.title });
        return true;
      } catch (err) {
        setError(err.message);
        setNoteStatus('error');
        return false;
      }
    },
    [app, entry]
  );

  useEffect(() => {
    if (!hasUnsavedNotes || noteStatus === 'saving') return;
    setNoteStatus('dirty');
  }, [hasUnsavedNotes, noteStatus]);

  useEffect(() => {
    if (!hasUnsavedNotes) return;

    const handleBeforeUnload = (event) => {
      event.preventDefault();
      event.returnValue = '';
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [hasUnsavedNotes]);

  const metadata = useMemo(() => {
    if (!entry) return '';
    return [entry.developer, entry.genre, entry.releaseYear].filter(Boolean).join(' • ');
  }, [entry]);

  if (!entry) {
    return (
      <AppShell user={app.user} onLogout={app.logout} onAdd={() => navigate('/')}>
        <div className="rounded-md border border-stone-300 bg-white p-8 text-center">Entrada nao encontrada.</div>
      </AppShell>
    );
  }

  async function updateEntry(payload) {
    setError('');
    try {
      const data = await api.updateEntry(entry.id, payload);
      replaceEntry(app.setEntries, data.entry);
      app.notify({ type: 'success', title: 'Jogo atualizado', message: entry.title });
    } catch (err) {
      setError(err.message);
      app.notify({ type: 'error', title: 'Nao foi possivel atualizar', message: err.message });
    }
  }

  async function deleteEntry() {
    await api.deleteEntry(entry.id);
    app.setEntries((entries) => entries.filter((item) => item.id !== entry.id));
    app.notify({ type: 'success', title: 'Jogo removido', message: entry.title });
    navigate('/');
  }

  async function goToNextEntry() {
    if (!nextEntry) return;

    if (hasUnsavedNotes) {
      const saved = await saveNotes(notes);
      if (!saved) return;
    }

    navigate(`/game/${nextEntry.id}`);
  }

  async function advanceToLibrary() {
    if (hasUnsavedNotes) {
      const saved = await saveNotes(notes);
      if (!saved) return;
    }

    navigate('/');
  }

  return (
    <AppShell user={app.user} onLogout={app.logout} onAdd={() => navigate('/')}>
      <Link
        to="/"
        onClick={(event) => {
          if (hasUnsavedNotes && !window.confirm('Voce tem observacoes nao salvas. Deseja sair mesmo assim?')) {
            event.preventDefault();
          }
        }}
        className="action-button mb-4 inline-flex items-center gap-2 rounded-md bg-white/70 px-3 py-2 text-sm font-semibold text-[var(--teal-dark)] shadow-sm hover:bg-[var(--amber-soft)]"
      >
        <ArrowLeft size={17} aria-hidden="true" />
        Voltar
      </Link>

      <section className="surface-panel animate-rise-in relative grid gap-6 overflow-hidden rounded-md p-4 md:p-5 lg:grid-cols-[340px_1fr]">
        {entry.coverUrl && (
          <div
            aria-hidden="true"
            className="absolute inset-0 opacity-20 blur-2xl"
            style={{
              backgroundImage: `linear-gradient(90deg, rgba(255,250,239,0.18), rgba(255,250,239,0.92)), url(${entry.coverUrl})`,
              backgroundPosition: 'center',
              backgroundSize: 'cover'
            }}
          />
        )}
        <div className="relative z-10">
          {entry.coverUrl ? (
            <div className="cover-sheen aspect-[3/4] w-full rounded-md shadow-xl">
              <img src={entry.coverUrl} alt="" className="h-full w-full rounded-md object-cover transition duration-500 hover:scale-105" />
            </div>
          ) : (
            <div className="cover-fallback aspect-[3/4] w-full rounded-md" />
          )}
        </div>

        <div className="relative z-10 space-y-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[var(--teal-dark)]">Detalhes do jogo</p>
            <div className="mt-1 flex flex-wrap items-center gap-3">
              <h2 className="text-4xl font-semibold leading-tight">{entry.title}</h2>
              {entry.status === 'done' && (
                <span className="inline-flex items-center gap-2 rounded-full bg-[var(--sky)] px-3 py-1.5 text-sm font-bold text-white shadow-lg">
                  <CheckCircle2 size={18} aria-hidden="true" />
                  Jogo zerado
                </span>
              )}
            </div>
            <p className="mt-2 text-stone-600">{metadata || 'Sem metadados'}</p>
          </div>

          <section className="space-y-3">
            <h3 className="text-sm font-semibold uppercase tracking-[0.14em] text-stone-500">Status</h3>
            <div className="flex flex-wrap gap-2">
              {statusOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => updateEntry({ status: option.value })}
                  className={`tab-button h-10 rounded-md border px-3 text-sm font-semibold ${
                    entry.status === option.value
                      ? 'border-[var(--teal)] bg-[var(--teal)] text-white shadow-sm'
                      : 'border-stone-300 bg-white text-stone-700 hover:border-[var(--amber)] hover:bg-[var(--amber-soft)]'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </section>

          <section className="space-y-3">
            <h3 className="text-sm font-semibold uppercase tracking-[0.14em] text-stone-500">Nota</h3>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((rating) => (
                <button
                  key={rating}
                  type="button"
                  onClick={() => updateEntry({ rating })}
                  className="tab-button inline-flex h-10 w-10 items-center justify-center rounded-md bg-white/70 shadow-sm hover:bg-[var(--amber-soft)]"
                  title={`${rating} estrelas`}
                >
                  <Star
                    size={24}
                    className={rating <= (entry.rating || 0) ? 'fill-amber-400 text-amber-500' : 'text-stone-300'}
                  />
                </button>
              ))}
              {entry.rating && (
                <button
                  type="button"
                  onClick={() => updateEntry({ rating: null })}
                  className="tab-button ml-2 h-9 rounded-md border border-stone-300 bg-white px-3 text-sm font-semibold text-stone-700 hover:bg-stone-100"
                >
                  Limpar
                </button>
              )}
            </div>
          </section>

          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold uppercase tracking-[0.14em] text-stone-500">Observacoes</h3>
              <span className={`text-sm ${noteStatus === 'error' ? 'text-[var(--coral)]' : 'text-stone-500'}`}>
                {noteStatus === 'dirty' && 'Alteracoes pendentes'}
                {noteStatus === 'saving' && 'Salvando...'}
                {noteStatus === 'saved' && 'Salvo'}
                {noteStatus === 'error' && 'Erro ao salvar'}
                {noteStatus === 'idle' && 'Salvo'}
              </span>
            </div>
            <textarea
              value={notes}
              onChange={(event) => {
                setNotes(event.target.value);
                setNoteStatus('dirty');
              }}
              rows={8}
              className="focus-ring w-full resize-y rounded-md border border-stone-300 bg-white p-3 outline-none"
              placeholder="Anote onde parou, o que achou, builds, finais..."
            />
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => saveNotes(notes)}
                disabled={!hasUnsavedNotes || noteStatus === 'saving'}
                className="action-button inline-flex h-10 items-center gap-2 rounded-md bg-[var(--teal)] px-4 text-sm font-bold text-white shadow-sm hover:bg-[var(--teal-dark)] disabled:translate-y-0 disabled:cursor-not-allowed disabled:bg-stone-300 disabled:text-stone-600"
              >
                <Save size={17} aria-hidden="true" />
                {noteStatus === 'saving' ? 'Salvando...' : 'Salvar observacoes'}
              </button>
              <button
                type="button"
                onClick={advanceToLibrary}
                disabled={noteStatus === 'saving'}
                className="action-button inline-flex h-10 items-center gap-2 rounded-md border border-[var(--amber)] bg-[var(--amber)] px-4 text-sm font-bold text-[var(--night)] shadow-sm hover:bg-[#ffd56f] disabled:translate-y-0 disabled:cursor-not-allowed disabled:border-stone-300 disabled:bg-stone-200 disabled:text-stone-500"
                title="Salvar se necessario e voltar para a biblioteca"
              >
                Avancar
                <ChevronRight size={17} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={goToNextEntry}
                disabled={!nextEntry || noteStatus === 'saving'}
                className="action-button inline-flex h-10 items-center gap-2 rounded-md border border-[var(--sky)] bg-white px-4 text-sm font-bold text-[var(--sky)] shadow-sm hover:bg-[var(--sky-soft)] disabled:translate-y-0 disabled:cursor-not-allowed disabled:border-stone-300 disabled:bg-stone-200 disabled:text-stone-500"
                title={nextEntry ? `Ir para ${nextEntry.title}` : 'Nenhum proximo jogo'}
              >
                Proximo jogo
                <ChevronRight size={17} aria-hidden="true" />
              </button>
              {hasUnsavedNotes && <span className="text-sm font-medium text-[#9b6500]">Voce tem texto nao salvo.</span>}
            </div>
          </section>

          {error && <p className="rounded-md border border-[var(--coral-soft)] bg-[var(--coral-soft)] p-3 text-sm text-[#a92f29]">{error}</p>}

          <button
            type="button"
            onClick={deleteEntry}
            className="action-button inline-flex h-10 items-center gap-2 rounded-md border border-[var(--coral)] bg-white px-3 text-sm font-semibold text-[#b9342d] shadow-sm hover:bg-[var(--coral-soft)]"
          >
            <Trash2 size={17} aria-hidden="true" />
            Remover do backlog
          </button>
        </div>
      </section>
    </AppShell>
  );
}

function replaceEntry(setEntries, nextEntry) {
  if (!nextEntry) return;
  setEntries((entries) => entries.map((item) => (item.id === nextEntry.id ? nextEntry : item)));
}
