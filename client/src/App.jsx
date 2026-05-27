import { Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import React from 'react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { api } from './api.js';
import AuthPage from './pages/AuthPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import GameDetailPage from './pages/GameDetailPage.jsx';
import ToastViewport from './components/ToastViewport.jsx';

export default function App() {
  const [user, setUser] = useState(null);
  const [entries, setEntries] = useState([]);
  const [toast, setToast] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const notify = useCallback((nextToast) => {
    setToast({ type: 'info', ...nextToast, id: Date.now() });
    window.setTimeout(() => setToast(null), 3200);
  }, []);

  useEffect(() => {
    api
      .me()
      .then(({ user: currentUser }) => {
        setUser(currentUser);
        return api.backlog();
      })
      .then(({ entries: currentEntries }) => setEntries(currentEntries))
      .catch(() => {
        setUser(null);
        setEntries([]);
      })
      .finally(() => setLoading(false));
  }, []);

  const value = useMemo(
    () => ({
      user,
      entries,
      setEntries,
      notify,
      login: async (payload, mode) => {
        const response = mode === 'register' ? await api.register(payload) : await api.login(payload);
        setUser(response.user);
        const backlog = await api.backlog();
        setEntries(backlog.entries);
        notify({ type: 'success', title: mode === 'register' ? 'Conta criada' : 'Bem-vindo de volta' });
        navigate('/');
      },
      logout: async () => {
        await api.logout();
        setUser(null);
        setEntries([]);
        navigate('/login');
      }
    }),
    [entries, navigate, notify, user]
  );

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center bg-[var(--canvas)] text-[var(--muted)]">Carregando...</div>;
  }

  return (
    <>
      <Routes>
        <Route path="/login" element={<AuthPage mode="login" app={value} />} />
        <Route path="/register" element={<AuthPage mode="register" app={value} />} />
        <Route path="/" element={user ? <DashboardPage app={value} /> : <Navigate to="/login" replace />} />
        <Route path="/game/:entryId" element={user ? <GameDetailPage app={value} /> : <Navigate to="/login" replace />} />
      </Routes>
      <ToastViewport toast={toast} />
    </>
  );
}
