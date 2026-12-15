import { ArrowLeft } from 'lucide-react';
import type { QuestMeta, Scenario } from '../types.ts';
import { QuestIcon } from './QuestIcons.tsx';

interface TeacherGuideViewProps {
  quests: QuestMeta[];
  scenarios: Scenario[];
  onBackHome: () => void;
}

export function TeacherGuideView({
  quests,
  scenarios,
  onBackHome,
}: TeacherGuideViewProps) {
  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-[var(--ktm-border)] pb-5">
        <div>
          <h1 className="text-2xl font-bold text-[var(--ktm-heading)] sm:text-3xl">
            Teacher guide
          </h1>
          <p className="mt-1.5 max-w-2xl text-base text-[var(--ktm-text)]">
            Topics, learning aims, and discussion questions for every quest. Answers are hidden so this page can be displayed on a classroom board.
          </p>
        </div>

        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[var(--ktm-btn-border)] bg-[var(--ktm-btn-bg)] px-5 py-2.5 text-base font-semibold text-[var(--ktm-btn-text)] hover:bg-[var(--ktm-btn-hover)] whitespace-nowrap shrink-0 cursor-pointer transition-colors"
        >
          <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Back to quests</span>
        </button>
      </div>

      <section
        aria-label="How classroom scoring and privacy work"
        className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-3"
      >
        <div className="rounded-xl border border-[var(--ktm-border)] bg-[var(--ktm-surface)] p-5">
          <h2 className="text-lg font-bold text-[var(--ktm-heading)]">
            Encouraging scoring
          </h2>
          <p className="mt-2 text-base text-[var(--ktm-text)]">
            Pupils earn 3 stars on the first try, 2 on the second try, and 1 after that. Hints never reduce stars, and finishing all 8 challenges always earns the badge.
          </p>
        </div>

        <div className="rounded-xl border border-[var(--ktm-border)] bg-[var(--ktm-surface)] p-5">
          <h2 className="text-lg font-bold text-[var(--ktm-heading)]">
            Shared devices
          </h2>
          <p className="mt-2 text-base text-[var(--ktm-text)]">
            Use the <span className="font-semibold">New player</span> button in the top bar between lessons or pupils to clear local stars and badges safely.
          </p>
        </div>

        <div className="rounded-xl border border-[var(--ktm-border)] bg-[var(--ktm-surface)] p-5">
          <h2 className="text-lg font-bold text-[var(--ktm-heading)]">
            Privacy by design
          </h2>
          <p className="mt-2 text-base text-[var(--ktm-text)]">
            No logins, no names, no servers, and no tracking. Progress stays in the browser on this device only.
          </p>
        </div>
      </section>

      <section aria-label="Quest curriculum overview" className="space-y-6">
        {quests.map((quest) => {
          const questTopics = Array.from(
            new Set(
              scenarios
                .filter((s) => s.quest === quest.id)
                .map((s) => s.topic)
            )
          );

          return (
            <article
              key={quest.id}
              className="rounded-xl border-2 border-[var(--ktm-border)] bg-[var(--ktm-surface)] p-5 sm:p-6"
            >
              <div className="flex items-start gap-3.5 border-b border-[var(--ktm-border)] pb-4">
                <QuestIcon questId={quest.id} className="mt-0.5 h-11 w-11 shrink-0" />
                <div>
                  <p className="text-sm font-medium text-[var(--ktm-text-muted)]">
                    {quest.category} · {quest.yearGroup} · 8 challenges
                  </p>
                  <h2 className="mt-0.5 text-xl font-bold text-[var(--ktm-heading)]">
                    {quest.title}
                  </h2>
                </div>
              </div>

              <div className="mt-4">
                <h3 className="text-base font-bold text-[var(--ktm-heading)]">
                  Topics covered
                </h3>
                <p className="mt-1 text-base text-[var(--ktm-text)]">
                  {questTopics.join(' · ')}
                </p>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-2">
                <div>
                  <h3 className="text-base font-bold text-[var(--ktm-heading)]">
                    Learning aims
                  </h3>
                  <ul className="mt-2 list-disc space-y-1.5 pl-5 text-base text-[var(--ktm-text)]">
                    {quest.learningAims.map((aim) => (
                      <li key={aim}>{aim}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className="text-base font-bold text-[var(--ktm-heading)]">
                    Classroom discussion questions
                  </h3>
                  <ul className="mt-2 list-disc space-y-1.5 pl-5 text-base text-[var(--ktm-text)]">
                    {quest.discussionQuestions.map((question) => (
                      <li key={question}>{question}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}
