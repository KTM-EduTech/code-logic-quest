import { useEffect, useRef } from 'react';
import { AlertCircle } from 'lucide-react';

interface ConfirmResetBannerProps {
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmResetBanner({ onConfirm, onCancel }: ConfirmResetBannerProps) {
  const cancelButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    cancelButtonRef.current?.focus();
  }, []);

  return (
    <section
      role="region"
      aria-labelledby="new-player-heading"
      className="mx-auto mt-4 max-w-5xl px-4 sm:px-6"
    >
      <div className="rounded-xl border-2 border-[var(--ktm-gold)] bg-[var(--ktm-surface)] p-4 shadow-sm sm:p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <AlertCircle
              className="mt-0.5 h-6 w-6 shrink-0 text-[var(--ktm-gold)]"
              aria-hidden="true"
            />
            <div>
              <h2
                id="new-player-heading"
                className="text-lg font-bold text-[var(--ktm-heading)]"
              >
                Start as a new player?
              </h2>
              <p className="mt-1 text-base text-[var(--ktm-text)]">
                This will clear all stars and badges saved on this device so the next pupil can start fresh.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              ref={cancelButtonRef}
              type="button"
              onClick={onCancel}
              className="min-h-[44px] rounded-lg border-2 border-[var(--ktm-border-control)] bg-[var(--ktm-surface)] px-4 py-2 text-base font-semibold text-[var(--ktm-text)] hover:bg-[var(--ktm-surface-subtle)] whitespace-nowrap cursor-pointer transition-colors"
            >
              Keep progress
            </button>
            <button
              type="button"
              onClick={onConfirm}
              className="min-h-[44px] rounded-lg border border-[var(--ktm-btn-border)] bg-[var(--ktm-btn-bg)] px-4 py-2 text-base font-semibold text-[var(--ktm-btn-text)] hover:bg-[var(--ktm-btn-hover)] whitespace-nowrap cursor-pointer transition-colors"
            >
              Yes, clear progress
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
