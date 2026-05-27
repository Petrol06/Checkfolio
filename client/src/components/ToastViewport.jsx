import { CheckCircle2, Info, XCircle } from 'lucide-react';
import React from 'react';

const icons = {
  success: CheckCircle2,
  error: XCircle,
  info: Info
};

export default function ToastViewport({ toast }) {
  if (!toast) return null;

  const Icon = icons[toast.type] || Info;
  const tone =
    toast.type === 'error'
      ? 'border-[var(--coral)] bg-[var(--coral-soft)] text-[#8f2c27]'
      : toast.type === 'success'
        ? 'border-[var(--teal)] bg-[#e0f6f0] text-[var(--teal-dark)]'
        : 'border-[var(--sky)] bg-[var(--sky-soft)] text-[var(--sky)]';

  return (
    <div className="pointer-events-none fixed bottom-5 right-5 z-[70] max-w-sm">
      <div className={`animate-pop-in flex items-start gap-3 rounded-md border p-4 shadow-2xl ${tone}`}>
        <Icon className="mt-0.5 shrink-0" size={20} aria-hidden="true" />
        <div>
          <p className="font-bold">{toast.title}</p>
          {toast.message && <p className="mt-1 text-sm opacity-85">{toast.message}</p>}
        </div>
      </div>
    </div>
  );
}
