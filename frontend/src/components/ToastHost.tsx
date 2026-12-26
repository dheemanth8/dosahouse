import type { ToastItem } from '../types';

export function ToastHost({ toasts }: { toasts: ToastItem[] }) {
  return (
    <div id="toast-root" className="toast-root" aria-live="polite" aria-atomic="true">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`toast ${t.kind === 'success' ? 'toast--success' : t.kind === 'error' ? 'toast--error' : ''}`}
        >
          {t.message}
        </div>
      ))}
    </div>
  );
}
