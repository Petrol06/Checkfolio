import { CheckCircle2, Flame, Library, Plus, Search, Sparkles } from 'lucide-react';
import React from 'react';
import { useMemo, useState } from 'react';
import AppShell from '../components/AppShell.jsx';
import GameCard from '../components/GameCard.jsx';
import SearchModal from '../components/SearchModal.jsx';
import { statusOptions } from '../status.js';

const tabs = [{ value: 'all', label: 'Todos' }, ...statusOptions];

export default function DashboardPage({ app }) {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');
  const [showSearch, setShowSearch] = useState(false);
  const entries = app.entries.filter(Boolean);

  const stats = useMemo(() => {
    const base = { total: entries.length, playing: 0, done: 0, dropped: 0, wishlist: 0 };
    return entries.reduce((acc, entry) => {
      acc[entry.status] += 1;
      return acc;
    }, base);
  }, [entries]);

  const visibleEntries = entries.filter((entry) => {
    const matchesStatus = status === 'all' || entry.status === status;
    const haystack = `${entry.title} ${entry.developer || ''} ${entry.genre || ''}`.toLowerCase();
    return matchesStatus && haystack.includes(query.toLowerCase());
  });

  const tabCounts = {
    all: entries.length,
    playing: stats.playing,
    done: stats.done,
    dropped: stats.dropped,
    wishlist: stats.wishlist
  };

  const hasFilters = query.trim().length > 0 || status !== 'all';

  return (
    <AppShell user={app.user} onLogout={app.logout} onAdd={() => setShowSearch(true)}>
      <section className="surface-panel animate-rise-in rounded-md p-4 md:p-5">
        <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[var(--teal-dark)]">Painel</p>
            <h2 className="mt-1 text-2xl font-semibold text-stone-950">Sua colecao em foco</h2>
          </div>
          <p className="max-w-xl text-sm leading-6 text-stone-600">
            Filtre por status, abra um jogo para editar nota e registre impressões sem perder o contexto da sua biblioteca.
          </p>
        </div>
      </section>

      <section className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Total" value={stats.total} icon={Library} tone="bg-stone-900 text-white" />
        <Stat label="Jogando" value={stats.playing} icon={Flame} tone="bg-[var(--teal)] text-white" />
        <Stat label="Zerados" value={stats.done} icon={CheckCircle2} tone="bg-[var(--sky)] text-white" />
        <Stat label="Lista de desejos" value={stats.wishlist} icon={Sparkles} tone="bg-[var(--amber)] text-[var(--night)]" />
      </section>

      <section className="surface-panel animate-rise-in mt-5 flex flex-col gap-3 rounded-md p-3 md:flex-row md:items-center md:justify-between">
        <label className="relative block w-full md:max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" size={18} />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Filtrar biblioteca"
            className="focus-ring h-11 w-full rounded-md border border-stone-300 bg-white/90 pl-10 pr-3 outline-none"
          />
        </label>
        <div className="flex gap-2 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => setStatus(tab.value)}
              className={`tab-button h-10 shrink-0 rounded-md border px-3 text-sm font-semibold ${
                status === tab.value
                  ? 'border-[var(--teal)] bg-[var(--teal)] text-white shadow-sm'
                  : 'border-stone-300 bg-white/90 text-stone-700 hover:border-[var(--amber)] hover:bg-[var(--amber-soft)]'
              }`}
            >
              {tab.label}
              <span className={`ml-2 rounded px-1.5 py-0.5 text-xs ${status === tab.value ? 'bg-white/20' : 'bg-stone-100 text-stone-600'}`}>
                {tabCounts[tab.value] ?? 0}
              </span>
            </button>
          ))}
        </div>
      </section>

      <section className="mt-5 grid gap-4 lg:grid-cols-2">
        {visibleEntries.map((entry) => (
          <GameCard key={entry.id} entry={entry} />
        ))}
      </section>

      {visibleEntries.length === 0 && (
        <EmptyState
          hasFilters={hasFilters}
          onAdd={() => setShowSearch(true)}
          onClear={() => {
            setQuery('');
            setStatus('all');
          }}
        />
      )}

      {showSearch && (
        <SearchModal
          onClose={() => setShowSearch(false)}
          onAdded={(entry) => {
            app.setEntries((currentEntries) => [entry, ...currentEntries.filter(Boolean)]);
            app.notify({ type: 'success', title: 'Jogo adicionado', message: `${entry.title} entrou na sua colecao.` });
          }}
        />
      )}
    </AppShell>
  );
}

function EmptyState({ hasFilters, onAdd, onClear }) {
  return (
    <div className="surface-panel animate-pop-in mt-12 rounded-md border border-dashed border-[var(--teal)] p-8 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-md bg-[var(--amber)] text-[var(--night)] shadow-sm">
        <Library size={26} aria-hidden="true" />
      </div>
      <h3 className="mt-4 text-xl font-semibold text-stone-950">
        {hasFilters ? 'Nada encontrado nesse filtro' : 'Sua colecao ainda esta vazia'}
      </h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-stone-600">
        {hasFilters
          ? 'Tente limpar a busca ou mudar o status para encontrar outros jogos.'
          : 'Adicione seu primeiro jogo e comece a montar uma timeline com status, nota e observacoes.'}
      </p>
      <div className="mt-5 flex flex-wrap justify-center gap-3">
        {hasFilters && (
          <button
            type="button"
            onClick={onClear}
            className="action-button h-10 rounded-md border border-stone-300 bg-white px-4 text-sm font-bold text-stone-700 hover:bg-stone-100"
          >
            Limpar filtros
          </button>
        )}
        <button
          type="button"
          onClick={onAdd}
          className="action-button inline-flex h-10 items-center gap-2 rounded-md bg-[var(--teal)] px-4 text-sm font-bold text-white hover:bg-[var(--teal-dark)]"
        >
          <Plus size={17} aria-hidden="true" />
          Adicionar jogo
        </button>
      </div>
    </div>
  );
}

function Stat({ label, value, icon: Icon, tone }) {
  return (
    <article className="surface-panel interactive-card rounded-md p-4">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-semibold text-stone-600">{label}</p>
        <span className={`inline-flex h-9 w-9 items-center justify-center rounded-md ${tone}`}>
          <Icon size={18} aria-hidden="true" />
        </span>
      </div>
      <p className="mt-3 text-4xl font-semibold tracking-normal">{value}</p>
    </article>
  );
}
