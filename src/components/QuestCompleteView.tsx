import { useEffect, useRef } from 'react';
import { Award, Home, RotateCcw } from 'lucide-react';
import type { QuestMeta, Scenario } from '../types.ts';
import { QuestBadge, StarRating } from './QuestIcons.tsx';

interface QuestCompleteViewProps {
  quest: QuestMeta;
  scenarios: Scenario[];
  starsByScenario: Record<string, number>;
  onBackHome: () => void;
  onReplayQuest: () => void;
  headingPrefix?: string;
  shareTitle?: string;
  shareText?: string;
  homeLabel?: string;
}

export function QuestCompleteView({
  quest,
  scenarios,
  starsByScenario,
  onBackHome,
  onReplayQuest,
  headingPrefix = 'Quest complete',
  shareTitle = 'Show your teacher!',
  shareText = 'Raise your hand or show this screen to your teacher so they can see your badge and stars.',
  homeLabel = 'Back to all quests',
}: QuestCompleteViewProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
  }, []);

  const totalStars = scenarios.reduce(
    (sum, s) => sum + (starsByScenario[s.id] ?? 0),
    0
  );
  const maxStars = scenarios.length * 3;

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6 sm:py-8">
      <section className="rounded-xl border-2 border-[var(--ktm-gold)] bg-[var(--ktm-surface)] p-6 text-center sm:p-8">
        <div className="flex justify-center">
          <QuestBadge questId={quest.id} earned={true} size="lg" />
        </div>

        <p className="mt-4 text-sm font-semibold text-[var(--ktm-text-muted)]">
          {quest.yearGroup} · {quest.badgeName} earned
        </p>

        <h1
          ref={headingRef}
          tabIndex={-1}
          className="mt-1 text-2xl font-bold text-[var(--ktm-heading)] sm:text-3xl focus:outline-none"
        >
          {headingPrefix}: {quest.title}
        </h1>

        <p className="mx-auto mt-3 max-w-xl text-base text-[var(--ktm-text)]">
          You finished all {scenarios.length} challenges and earned{' '}
          <span className="font-bold tabular-nums">
            {totalStars} out of {maxStars} stars
          </span>
          .
        </p>

        <div className="mx-auto mt-6 max-w-md rounded-xl border-2 border-[var(--ktm-gold)] bg-[var(--ktm-surface-subtle)] p-4">
          <div className="flex items-center justify-center gap-2.5 text-lg font-bold text-[var(--ktm-heading)]">
            <Award className="h-6 w-6 shrink-0 text-[var(--ktm-gold)]" aria-hidden="true" />
            <span>{shareTitle}</span>
          </div>
          <p className="mt-1 text-base text-[var(--ktm-text)]">
            {shareText}
          </p>
        </div>

        <div className="mt-7 text-left">
          <h2 className="text-lg font-bold text-[var(--ktm-heading)]">
            Your challenge stars
          </h2>
          <ul className="mt-3 divide-y divide-[var(--ktm-border)] rounded-xl border border-[var(--ktm-border)] bg-[var(--ktm-surface)]">
            {scenarios.map((scenario, idx) => {
              const stars = starsByScenario[scenario.id] ?? 0;
              return (
                <li
                  key={scenario.id}
                  className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-base"
                >
                  <span className="font-medium text-[var(--ktm-text)]">
                    <span className="mr-2 font-bold tabular-nums">{idx + 1}.</span>
                    {scenario.title}
                  </span>
                  <StarRating
                    stars={stars}
                    label={`Challenge ${idx + 1}: ${stars} out of 3 stars`}
                  />
                </li>
              );
            })}
          </ul>
        </div>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[var(--ktm-btn-border)] bg-[var(--ktm-btn-bg)] px-6 py-2.5 text-base font-semibold text-[var(--ktm-btn-text)] hover:bg-[var(--ktm-btn-hover)] whitespace-nowrap cursor-pointer transition-colors"
          >
            <Home className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{homeLabel}</span>
          </button>

          <button
            type="button"
            onClick={onReplayQuest}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border-2 border-[var(--ktm-border-control)] bg-[var(--ktm-surface)] px-5 py-2.5 text-base font-semibold text-[var(--ktm-text)] hover:bg-[var(--ktm-surface-subtle)] whitespace-nowrap cursor-pointer transition-colors"
          >
            <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Practise again</span>
          </button>
        </div>
      </section>
    </div>
  );
}
