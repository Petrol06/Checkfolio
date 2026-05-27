import React from 'react';
import { Gamepad2, LogOut, Plus } from 'lucide-react';

export default function AppShell({ user, onLogout, onAdd, children }) {
  return (
    <div className="min-h-screen text-stone-950">
      <header className="glass-header animate-pop-in">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-5">
          <div className="flex min-w-0 items-center gap-3">
            <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-md border border-white/15 bg-white/12 text-amber-200 shadow-inner sm:inline-flex">
              <Gamepad2 size={25} aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-[0.26em] text-amber-200">Checkfolio</p>
              <h1 className="truncate text-xl font-semibold text-white md:text-2xl">Colecao de {user.name}</h1>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onAdd}
              className="action-button inline-flex h-11 items-center gap-2 rounded-md bg-[var(--amber)] px-4 text-sm font-bold text-[var(--night)] shadow-sm hover:bg-[#ffd56f]"
            >
              <Plus size={18} aria-hidden="true" />
              Adicionar
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="action-button inline-flex h-11 w-11 items-center justify-center rounded-md border border-white/20 bg-white/10 text-white hover:bg-white/20"
              title="Sair"
            >
              <LogOut size={18} aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>
      <main className="animate-rise-in mx-auto max-w-6xl px-4 py-6">{children}</main>
    </div>
  );
}
