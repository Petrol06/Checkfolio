import { Gamepad2, Library, Search, Star } from 'lucide-react';
import { Link, Navigate } from 'react-router-dom';
import React from 'react';
import { useState } from 'react';
import heroCollage from '../assets/checkfolio-hero-collage.png';

export default function AuthPage({ mode, app }) {
  const isRegister = mode === 'register';
  const [form, setForm] = useState({ name: '', email: '', password: '', remember: true });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (app.user) {
    return <Navigate to="/" replace />;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      await app.login(isRegister ? form : { email: form.email, password: form.password, remember: form.remember }, mode);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="auth-screen grid min-h-screen overflow-hidden md:grid-cols-[1.08fr_0.92fr]">
      <section className="auth-hero-panel relative flex items-center overflow-hidden px-6 py-10 md:px-12">
        <img src={heroCollage} alt="" className="auth-hero-image" aria-hidden="true" />
        <div className="auth-grid" aria-hidden="true" />
        <div className="relative z-10 max-w-2xl">
          <div className="mb-7 inline-flex h-14 w-14 items-center justify-center rounded-md border border-white/15 bg-black/35 text-[var(--amber)] shadow-2xl">
            <Gamepad2 size={26} aria-hidden="true" />
          </div>
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.28em] text-[var(--amber)]">Checkfolio</p>
          <h1 className="max-w-2xl text-4xl font-semibold leading-tight text-white drop-shadow-sm md:text-6xl">
            Organize o que voce joga, zera e ainda quer encarar.
          </h1>
          <p className="mt-6 max-w-xl text-lg font-medium leading-8 text-[#d9fff1]">
            Um painel pessoal para acompanhar sua colecao, notas e observacoes sem depender de planilha.
          </p>
          <div className="mt-8 grid max-w-xl gap-3 sm:grid-cols-3">
            <Feature icon={Search} label="Busca de jogos" />
            <Feature icon={Star} label="Notas pessoais" />
            <Feature icon={Library} label="Progresso refinado" />
          </div>
        </div>
      </section>

      <section className="auth-form-panel flex items-center px-6 py-10 md:px-10">
        <form onSubmit={handleSubmit} className="surface-panel animate-pop-in w-full max-w-md space-y-4 rounded-md p-5 md:p-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[var(--teal-dark)]">Checkpoint</p>
            <h2 className="mt-1 text-3xl font-semibold">{isRegister ? 'Criar conta' : 'Entrar'}</h2>
            <p className="mt-1 text-sm text-stone-600">
              {isRegister ? 'Comece sua biblioteca pessoal.' : 'Continue de onde parou.'}
            </p>
          </div>

          {isRegister && (
            <label className="block space-y-1">
              <span className="text-sm font-medium text-stone-700">Nome</span>
              <input
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                className="focus-ring h-11 w-full rounded-md border border-stone-300 bg-white px-3 outline-none"
                required
              />
            </label>
          )}

          <label className="block space-y-1">
            <span className="text-sm font-medium text-stone-700">Email</span>
            <input
              type="email"
              value={form.email}
              onChange={(event) => setForm({ ...form, email: event.target.value })}
              className="focus-ring h-11 w-full rounded-md border border-stone-300 bg-white px-3 outline-none"
              required
            />
          </label>

          <label className="block space-y-1">
            <span className="text-sm font-medium text-stone-700">Senha</span>
            <input
              type="password"
              value={form.password}
              onChange={(event) => setForm({ ...form, password: event.target.value })}
              className="focus-ring h-11 w-full rounded-md border border-stone-300 bg-white px-3 outline-none"
              minLength={8}
              required
            />
          </label>

          <label className="flex items-center gap-3 rounded-md border border-stone-300 bg-white/70 px-3 py-2 text-sm font-medium text-stone-700">
            <input
              type="checkbox"
              checked={form.remember}
              onChange={(event) => setForm({ ...form, remember: event.target.checked })}
              className="h-4 w-4 accent-[var(--teal)]"
            />
            Manter conectado neste navegador
          </label>

          {error && <p className="rounded-md border border-[var(--coral-soft)] bg-[var(--coral-soft)] p-3 text-sm text-[#a92f29]">{error}</p>}

          <button type="submit" className="action-button h-11 w-full rounded-md bg-[var(--teal)] font-bold text-white shadow-sm hover:bg-[var(--teal-dark)]">
            {submitting ? 'Aguarde...' : isRegister ? 'Cadastrar' : 'Entrar'}
          </button>

          <p className="text-sm text-stone-600">
            {isRegister ? 'Ja tem conta?' : 'Ainda nao tem conta?'}{' '}
            <Link className="font-semibold text-[var(--teal-dark)] hover:text-[var(--coral)]" to={isRegister ? '/login' : '/register'}>
              {isRegister ? 'Entrar' : 'Criar conta'}
            </Link>
          </p>
        </form>
      </section>
    </main>
  );
}

function Feature({ icon: Icon, label }) {
  return (
    <div className="rounded-md border border-white/15 bg-white/10 p-3 text-white shadow-2xl backdrop-blur">
      <Icon className="mb-2 text-[var(--amber)]" size={20} aria-hidden="true" />
      <p className="text-sm font-semibold">{label}</p>
    </div>
  );
}
