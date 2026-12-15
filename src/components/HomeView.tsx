import { ArrowRight, CheckCircle2 } from 'lucide-react';
import type { QuestId, QuestMeta } from '../types.ts';
import { QuestBadge, QuestIcon, StarRating } from './QuestIcons.tsx';

interface QuestCardStats {
  completedCount: number;
  totalInQuest: number;
  totalStars: number;
  maxStars: number;
  badgeEarned: boolean;
}

interface HomeViewProps {
  quests: QuestMeta[];
  getQuestStats: (questId: QuestId) => QuestCardStats;
  onSelectQuest: (questId: QuestId) => void;
  onOpenTeacherGuide: () => void;
}

export function HomeView({
  quests,
  getQuestStats,
  onSelectQuest,
  onOpenTeacherGuide,
}: HomeViewProps) {
  const totalBadges = quests.filter((q) => getQuestStats(q.id).badgeEarned).length;

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
      <section className="mb-8 border-b border-[var(--ktm-border)] pb-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <h1 className="text-2xl font-bold tracking-tight text-[var(--ktm-heading)] sm:text-3xl">
              Choose your quest
            </h1>
            <p className="mt-2 text-base text-[var(--ktm-text)]">
              Solve 8 short challenges in any quest to earn your badge. Hints are always free and never take away stars.
            </p>
          </div>
          <div className="text-base font-medium text-[var(--ktm-text)] tabular-nums shrink-0">
            Badges earned: <span className="font-bold">{totalBadges} of {quests.length}</span>
          </div>
        </div>
      </section>

      <section aria-label="Available quests">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {quests.map((quest) => {
            const stats = getQuestStats(quest.id);
            const progressPercent = Math.round(
              (stats.completedCount / stats.totalInQuest) * 100
            );
            const actionLabel =
              stats.completedCount === 0
                ? 'Start quest'
                : stats.completedCount < stats.totalInQuest
                  ? 'Continue quest'
                  : 'Play again';

            return (
              <article
                key={quest.id}
                className="flex flex-col justify-between rounded-xl border-2 border-[var(--ktm-border)] bg-[var(--ktm-surface)] p-5 transition-colors hover:border-[var(--ktm-gold)] sm:p-6"
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3.5">
                      <QuestIcon questId={quest.id} className="mt-0.5 h-11 w-11 shrink-0" />
                      <div>
                        <p className="text-sm font-medium text-[var(--ktm-text-muted)]">
                          {quest.category} · {quest.yearGroup}
                        </p>
                        <h2 className="mt-0.5 text-xl font-bold text-[var(--ktm-heading)]">
                          {quest.title}
                        </h2>
                      </div>
                    </div>

                    <div className="shrink-0" title={stats.badgeEarned ? `${quest.badgeName} earned` : 'Badge not yet earned'}>
                      <QuestBadge questId={quest.id} earned={stats.badgeEarned} size="sm" />
                    </div>
                  </div>

                  <p className="mt-3 text-base text-[var(--ktm-text)]">
                    {quest.description}
                  </p>
                </div>

                <div className="mt-5 border-t border-[var(--ktm-border)] pt-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-medium text-[var(--ktm-text)] tabular-nums">
                    <span>
                      {stats.completedCount} of {stats.totalInQuest} challenges done
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <StarRating
                        stars={stats.totalStars > 0 ? 1 : 0}
                        maxStars={1}
                        label={`${stats.totalStars} out of ${stats.maxStars} stars earned`}
                      />
                      <span>
                        {stats.totalStars} / {stats.maxStars} stars
                      </span>
                    </span>
                  </div>

                  <div
                    role="progressbar"
                    aria-label={`${quest.title} progress`}
                    aria-valuemin={0}
                    aria-valuemax={stats.totalInQuest}
                    aria-valuenow={stats.completedCount}
                    className="mt-2 h-3 w-full overflow-hidden rounded-full border border-[var(--ktm-border-control)] bg-[var(--ktm-surface)]"
                  >
                    <div
                      className="h-full transition-all duration-200"
                      style={{
                        width: `${progressPercent}%`,
                        backgroundColor: 'var(--ktm-gold)',
                      }}
                    />
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-sm font-semibold text-[var(--ktm-text)]">
                      {stats.badgeEarned ? (
                        <>
                          <CheckCircle2
                            className="h-5 w-5 shrink-0 text-[#166534] dark:text-[#86EFAC]"
                            aria-hidden="true"
                          />
                          <span>{quest.badgeName} earned</span>
                        </>
                      ) : (
                        <span className="text-[var(--ktm-text-muted)] font-normal">
                          Finish all 8 to earn badge
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectQuest(quest.id)}
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[var(--ktm-btn-border)] bg-[var(--ktm-btn-bg)] px-5 py-2.5 text-base font-semibold text-[var(--ktm-btn-text)] hover:bg-[var(--ktm-btn-hover)] whitespace-nowrap cursor-pointer transition-colors"
                    >
                      <span>{actionLabel}</span>
                      <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="mt-8 rounded-xl border border-[var(--ktm-border)] bg-[var(--ktm-surface)] p-5 sm:flex sm:items-center sm:justify-between sm:gap-6">
        <div>
          <h2 className="text-lg font-bold text-[var(--ktm-heading)]">
            For teachers and helpers
          </h2>
          <p className="mt-1 text-base text-[var(--ktm-text)]">
            View curriculum topics, learning aims, and class discussion questions without showing answers.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenTeacherGuide}
          className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[var(--ktm-btn-border)] bg-[var(--ktm-btn-bg)] px-5 py-2.5 text-base font-semibold text-[var(--ktm-btn-text)] hover:bg-[var(--ktm-btn-hover)] whitespace-nowrap shrink-0 cursor-pointer transition-colors sm:mt-0"
        >
          Open teacher guide
        </button>
      </section>
    </div>
  );
}
