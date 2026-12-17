import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Mail, Moon, RotateCcw, Sun } from 'lucide-react';
import { ConfirmResetBanner } from '../src/components/ConfirmResetBanner.tsx';
import { QuestCompleteView } from '../src/components/QuestCompleteView.tsx';
import { QuestBadge, QuestIcon } from '../src/components/QuestIcons.tsx';
import { QuestView } from '../src/components/QuestView.tsx';
import { useProgress } from '../src/hooks/useProgress.ts';
import { useTheme } from '../src/hooks/useTheme.ts';
import type { Scenario } from '../src/types.ts';
import { scrollToTop } from '../src/utils/scroll.ts';
import caseData from './case1.json';
import { CASE_META } from './caseMeta.ts';

type Page = 'home' | 'case' | 'complete';

const SCENARIOS = caseData as Scenario[];

const PRIMARY_BUTTON =
  'inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[var(--ktm-btn-border)] bg-[var(--ktm-btn-bg)] px-5 py-2.5 text-base font-semibold text-[var(--ktm-btn-text)] hover:bg-[var(--ktm-btn-hover)] whitespace-nowrap cursor-pointer transition-colors';

export default function CaseApp() {
  const { theme, toggleTheme } = useTheme();
  const { quests, recordScenarioCompletion, resetAllProgress } = useProgress();
  const progress = quests[CASE_META.id];

  const [page, setPage] = useState<Page>('home');
  const [startIndex, setStartIndex] = useState(0);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [announcement, setAnnouncement] = useState('');

  const mainRef = useRef<HTMLElement>(null);
  const previousPageRef = useRef<Page>(page);
  useEffect(() => {
    if (previousPageRef.current === page) return;
    previousPageRef.current = page;
    // The completion page moves focus to its own heading
    if (page !== 'complete') {
      mainRef.current?.focus({ preventScroll: true });
    }
    scrollToTop();
  }, [page]);

  const solvedCount = SCENARIOS.filter((s) => progress.starsByScenario[s.id]).length;
  const goTo = (next: Page) => {
    setShowResetConfirm(false);
    setPage(next);
  };

  const openCase = () => {
    const firstUnsolved = SCENARIOS.findIndex((s) => !progress.starsByScenario[s.id]);
    setStartIndex(Math.max(0, firstUnsolved));
    goTo('case');
  };

  const handleNewPlayer = () => {
    resetAllProgress();
    goTo('home');
    setAnnouncement('Progress cleared. Ready for a new player.');
    mainRef.current?.focus({ preventScroll: true });
    scrollToTop();
  };

  return (
    <div className="flex min-h-screen flex-col bg-[var(--ktm-bg)] text-[var(--ktm-text)]">
      <header className="border-b border-[var(--ktm-border)] bg-[var(--ktm-surface)]">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <button
            type="button"
            onClick={() => goTo('home')}
            className="inline-flex min-h-[44px] items-center gap-2.5 text-left text-lg font-bold tracking-tight text-[var(--ktm-heading)] cursor-pointer"
          >
            <QuestIcon questId={CASE_META.id} className="h-11 w-11 shrink-0" />
            <span>Digital Citizenship Detective</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={() => setShowResetConfirm(true)} className={PRIMARY_BUTTON}>
              <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>New player</span>
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
              className={PRIMARY_BUTTON}
            >
              {theme === 'light' ? (
                <Moon className="h-4 w-4 shrink-0" aria-hidden="true" />
              ) : (
                <Sun className="h-4 w-4 shrink-0" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </header>

      <div className="sr-only" aria-live="polite">
        {announcement}
      </div>

      {showResetConfirm ? (
        <ConfirmResetBanner
          onConfirm={handleNewPlayer}
          onCancel={() => setShowResetConfirm(false)}
        />
      ) : null}

      <main ref={mainRef} id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        {page === 'home' && (
          <CaseHome
            solvedCount={solvedCount}
            badgeEarned={progress.badgeEarned}
            onOpenCase={openCase}
          />
        )}

        {page === 'case' && (
          <QuestView
            quest={CASE_META}
            scenarios={SCENARIOS}
            initialIndex={startIndex}
            starsByScenario={progress.starsByScenario}
            onCompleteScenario={(scenarioId, stars) =>
              recordScenarioCompletion(CASE_META.id, scenarioId, stars, SCENARIOS.length)
            }
            onFinishQuest={() => goTo('complete')}
            onBackHome={() => goTo('home')}
            backLabel="Back to case file"
            finishLabel="Close the case"
          />
        )}

        {page === 'complete' && (
          <QuestCompleteView
            quest={CASE_META}
            scenarios={SCENARIOS}
            starsByScenario={progress.starsByScenario}
            onBackHome={() => goTo('home')}
            onReplayQuest={() => {
              setStartIndex(0);
              goTo('case');
            }}
            headingPrefix="Case closed"
            shareTitle="Share what you learnt"
            shareText="Stop, look, ask, report. Explain these four steps to someone you know."
            homeLabel="Back to case file"
          />
        )}
      </main>

      <footer className="border-t border-[var(--ktm-border)] bg-[var(--ktm-surface)]">
        {/* The right padding keeps this text clear of itch.io's fullscreen button. */}
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-4 gap-y-1 py-4 pl-4 pr-16 text-sm text-[var(--ktm-text-muted)] sm:pl-6">
          <span>No sign-in. Progress stays in this browser.</span>
          <span className="font-semibold text-[var(--ktm-text)]">KTM EduTech</span>
        </div>
      </footer>
    </div>
  );
}

interface CaseHomeProps {
  solvedCount: number;
  badgeEarned: boolean;
  onOpenCase: () => void;
}

function CaseHome({ solvedCount, badgeEarned, onOpenCase }: CaseHomeProps) {
  const actionLabel =
    solvedCount === 0
      ? 'Open the case'
      : solvedCount < SCENARIOS.length
        ? 'Continue the case'
        : 'Play again';

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
      <section className="grid grid-cols-1 gap-6 md:grid-cols-2 md:items-center">
        <div>
          <p className="text-sm font-medium text-[var(--ktm-text-muted)]">
            Case 1 · {CASE_META.yearGroup}
          </p>
          <h1 className="mt-1 text-2xl font-bold text-[var(--ktm-heading)] sm:text-3xl">
            {CASE_META.title}
          </h1>
          <p className="mt-3 text-base leading-relaxed">{CASE_META.description}</p>
          <div className="mt-5 flex flex-wrap items-center gap-4">
            <button type="button" onClick={onOpenCase} className={PRIMARY_BUTTON}>
              <span>{actionLabel}</span>
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </button>
            <span className="inline-flex items-center gap-2 text-sm font-medium">
              <QuestBadge questId={CASE_META.id} earned={badgeEarned} size="sm" />
              {badgeEarned
                ? 'Case Closed Badge earned'
                : `${solvedCount} of ${SCENARIOS.length} challenges solved`}
            </span>
          </div>
        </div>

        <figure className="m-0 rounded-xl border-2 border-[var(--ktm-gold)] bg-[var(--ktm-surface-subtle)] p-5 sm:p-6">
          <figcaption className="flex items-center gap-2 text-sm font-semibold text-[var(--ktm-text-muted)]">
            <Mail className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span>New message for Chloe</span>
          </figcaption>
          <p className="mt-3 text-lg font-bold text-[var(--ktm-heading)]">
            URGENT! Your school tablet account will close in 1 hour!
          </p>
          <p className="mt-2 text-base">Is it real, or is it a trap?</p>
        </figure>
      </section>

      <details className="mt-8 rounded-xl border border-[var(--ktm-border)] bg-[var(--ktm-surface)] p-5">
        <summary className="min-h-[44px] cursor-pointer text-lg font-bold text-[var(--ktm-heading)]">
          Notes for teachers
        </summary>
        <div className="mt-3 grid grid-cols-1 gap-6 md:grid-cols-2">
          <NoteList title="Learning aims" items={CASE_META.learningAims} />
          <NoteList title="Discussion questions" items={CASE_META.discussionQuestions} />
        </div>
        <p className="mt-5 text-base">
          Hints never reduce stars. On shared devices, choose New player to clear the last
          player's progress.
        </p>
      </details>
    </div>
  );
}

function NoteList({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <h2 className="text-base font-bold text-[var(--ktm-heading)]">{title}</h2>
      <ul className="mt-2 list-disc space-y-1.5 pl-5 text-base">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}
