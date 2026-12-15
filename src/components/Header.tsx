import { Moon, RotateCcw, Sun } from 'lucide-react';
import type { ThemeMode } from '../types.ts';

export type ActivePage = 'home' | 'quest' | 'complete' | 'teacher';

interface HeaderProps {
  activePage: ActivePage;
  theme: ThemeMode;
  onNavigateHome: () => void;
  onNavigateTeacher: () => void;
  onToggleTheme: () => void;
  onRequestNewPlayer: () => void;
}

export function Header({
  activePage,
  theme,
  onNavigateHome,
  onNavigateTeacher,
  onToggleTheme,
  onRequestNewPlayer,
}: HeaderProps) {
  const isHomeActive = activePage === 'home' || activePage === 'quest' || activePage === 'complete';
  const isTeacherActive = activePage === 'teacher';

  return (
    <header className="border-b border-[var(--ktm-border)] bg-[var(--ktm-surface)]">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <button
          type="button"
          onClick={onNavigateHome}
          className="min-h-[44px] text-left text-lg font-bold tracking-tight text-[var(--ktm-heading)] hover:opacity-85 sm:text-xl whitespace-nowrap shrink-0 cursor-pointer"
        >
          Code &amp; Logic Quest
        </button>

        <nav
          aria-label="Main navigation"
          className="flex flex-wrap items-center gap-2 sm:gap-4"
        >
          <button
            type="button"
            onClick={onNavigateHome}
            aria-current={isHomeActive ? 'page' : undefined}
            className={`min-h-[44px] px-2.5 py-2 text-base font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              isHomeActive
                ? 'underline decoration-2 underline-offset-4 text-[var(--ktm-heading)]'
                : 'text-[var(--ktm-text-muted)] hover:text-[var(--ktm-heading)]'
            }`}
          >
            Quests
          </button>

          <button
            type="button"
            onClick={onNavigateTeacher}
            aria-current={isTeacherActive ? 'page' : undefined}
            className={`min-h-[44px] px-2.5 py-2 text-base font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              isTeacherActive
                ? 'underline decoration-2 underline-offset-4 text-[var(--ktm-heading)]'
                : 'text-[var(--ktm-text-muted)] hover:text-[var(--ktm-heading)]'
            }`}
          >
            Teacher guide
          </button>

          <button
            type="button"
            onClick={onRequestNewPlayer}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[var(--ktm-btn-border)] bg-[var(--ktm-btn-bg)] px-3.5 py-2 text-sm font-semibold text-[var(--ktm-btn-text)] hover:bg-[var(--ktm-btn-hover)] whitespace-nowrap shrink-0 cursor-pointer transition-colors sm:text-base"
          >
            <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>New player</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
            aria-pressed={theme === 'dark'}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-lg border border-[var(--ktm-btn-border)] bg-[var(--ktm-btn-bg)] px-3 py-2 text-sm font-semibold text-[var(--ktm-btn-text)] hover:bg-[var(--ktm-btn-hover)] whitespace-nowrap shrink-0 cursor-pointer transition-colors sm:text-base"
          >
            {theme === 'light' ? (
              <>
                <Moon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="hidden sm:inline">Dark mode</span>
              </>
            ) : (
              <>
                <Sun className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="hidden sm:inline">Light mode</span>
              </>
            )}
          </button>
        </nav>
      </div>
    </header>
  );
}
