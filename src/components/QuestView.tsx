import { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  Compass,
  Lightbulb,
} from 'lucide-react';
import type { QuestMeta, Scenario } from '../types.ts';
import { scrollToTop } from '../utils/scroll.ts';
import { shuffle } from '../utils/shuffle.ts';
import { StarRating } from './QuestIcons.tsx';

interface QuestViewProps {
  quest: QuestMeta;
  scenarios: Scenario[];
  initialIndex: number;
  starsByScenario: Record<string, number>;
  onCompleteScenario: (scenarioId: string, starsEarned: number) => void;
  onFinishQuest: () => void;
  onBackHome: () => void;
  backLabel?: string;
  finishLabel?: string;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

function getDisplayOptions(scenario: Scenario): string[] {
  if (scenario.type !== 'choice') return [];
  return scenario.fixedOrder ? scenario.options : shuffle(scenario.options);
}

function getStarsForAttempts(attempts: number): number {
  if (attempts <= 1) return 3;
  if (attempts === 2) return 2;
  return 1;
}

function getStarLabel(stars: number): string {
  if (stars === 3) return '3 stars — First try!';
  if (stars === 2) return '2 stars — Second try!';
  return '1 star — You solved it!';
}

export function QuestView({
  quest,
  scenarios,
  initialIndex,
  starsByScenario,
  onCompleteScenario,
  onFinishQuest,
  onBackHome,
  backLabel = 'Back to quests',
  finishLabel = 'Finish quest',
}: QuestViewProps) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const scenario = scenarios[currentIndex];

  // Shuffle once each time a challenge opens. Keeping the order in state means that hints,
  // feedback and theme changes never move the options.
  const [display, setDisplay] = useState(() => ({
    scenarioId: scenario.id,
    options: getDisplayOptions(scenario),
  }));
  if (display.scenarioId !== scenario.id) {
    setDisplay({ scenarioId: scenario.id, options: getDisplayOptions(scenario) });
  }

  const [selectedOption, setSelectedOption] = useState<string>('');
  const [orderedSteps, setOrderedSteps] = useState<string[]>(() =>
    scenario.type === 'order' ? [...scenario.steps] : []
  );
  const [revealedHints, setRevealedHints] = useState<number>(0);
  const [attempts, setAttempts] = useState<number>(0);
  const [feedback, setFeedback] = useState<{
    status: 'idle' | 'wrong' | 'correct' | 'incomplete';
    message: string;
    starsEarned?: number;
  }>({ status: 'idle', message: '' });
  const [orderAnnouncement, setOrderAnnouncement] = useState<string>('');

  const scenarioHeadingRef = useRef<HTMLHeadingElement>(null);
  const feedbackRef = useRef<HTMLDivElement>(null);

  // Reset local interaction state whenever switching scenarios
  useEffect(() => {
    const active = scenarios[currentIndex];
    setSelectedOption('');
    setOrderedSteps(active.type === 'order' ? [...active.steps] : []);
    setRevealedHints(0);
    setAttempts(0);
    setFeedback({ status: 'idle', message: '' });
    setOrderAnnouncement('');
  }, [currentIndex, scenarios]);

  // Move focus sensibly to the scenario heading when advancing to a new scenario
  const prevIndexRef = useRef<number>(initialIndex);
  useEffect(() => {
    if (prevIndexRef.current !== currentIndex) {
      prevIndexRef.current = currentIndex;
      scenarioHeadingRef.current?.focus({ preventScroll: true });
      scrollToTop();
    }
  }, [currentIndex]);

  const handleRevealHint = () => {
    if (revealedHints < 3) {
      setRevealedHints((prev) => prev + 1);
    }
  };

  const handleMoveStep = (index: number, direction: -1 | 1) => {
    if (feedback.status === 'correct') return;
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= orderedSteps.length) return;

    const updated = [...orderedSteps];
    const [moved] = updated.splice(index, 1);
    updated.splice(targetIndex, 0, moved);
    setOrderedSteps(updated);
    setOrderAnnouncement(
      `Moved "${moved}" to position ${targetIndex + 1} of ${updated.length}.`
    );
    if (feedback.status === 'wrong' || feedback.status === 'incomplete') {
      setFeedback({ status: 'idle', message: '' });
    }
  };

  const handleCheckAnswer = () => {
    if (feedback.status === 'correct') return;

    if (scenario.type === 'choice') {
      if (!selectedOption) {
        setFeedback({
          status: 'incomplete',
          message: 'Please choose one of the options before checking your answer.',
        });
        return;
      }

      const nextAttempts = attempts + 1;
      setAttempts(nextAttempts);

      if (selectedOption === scenario.correctAnswer) {
        const starsEarned = getStarsForAttempts(nextAttempts);
        onCompleteScenario(scenario.id, starsEarned);
        setFeedback({
          status: 'correct',
          message: scenario.explanation,
          starsEarned,
        });
        window.requestAnimationFrame(() => {
          feedbackRef.current?.focus();
        });
      } else {
        const specificFeedback =
          scenario.wrongFeedback[selectedOption] ??
          'Have another look at the story and try a different option.';
        setFeedback({
          status: 'wrong',
          message: specificFeedback,
        });
      }
      return;
    }

    // Order scenario
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);

    const isAllCorrect = orderedSteps.every(
      (step, idx) => step === scenario.correctAnswer[idx]
    );

    if (isAllCorrect) {
      const starsEarned = getStarsForAttempts(nextAttempts);
      onCompleteScenario(scenario.id, starsEarned);
      setFeedback({
        status: 'correct',
        message: scenario.explanation,
        starsEarned,
      });
      window.requestAnimationFrame(() => {
        feedbackRef.current?.focus();
      });
    } else {
      const firstWrongIndex = orderedSteps.findIndex(
        (step, idx) => step !== scenario.correctAnswer[idx]
      );
      const wrongStep = orderedSteps[firstWrongIndex];
      const correctIndexForStep = scenario.correctAnswer.indexOf(wrongStep);
      const directionHint =
        correctIndexForStep > firstWrongIndex
          ? 'Think about what needs to happen before this step.'
          : 'This step belongs closer to the start.';

      const customFeedback = scenario.wrongFeedback?.[wrongStep];
      setFeedback({
        status: 'wrong',
        message:
          customFeedback ??
          `Check step ${firstWrongIndex + 1} ("${wrongStep}"). ${directionHint}`,
      });
    }
  };

  // Replaying a finished quest goes through all challenges in order. Otherwise, go to the
  // next unsolved challenge, so a quest can only finish once every challenge is solved.
  const [isReplay] = useState(() => scenarios.every((s) => starsByScenario[s.id]));

  const getNextIndex = (): number | null => {
    if (isReplay) {
      return currentIndex + 1 < scenarios.length ? currentIndex + 1 : null;
    }
    const isUnsolved = (s: Scenario) => !starsByScenario[s.id];
    const later = scenarios.findIndex((s, idx) => idx > currentIndex && isUnsolved(s));
    const next = later >= 0 ? later : scenarios.findIndex(isUnsolved);
    return next >= 0 ? next : null;
  };
  const nextIndex = getNextIndex();

  const handleNext = () => {
    if (nextIndex === null) {
      onFinishQuest();
    } else {
      setCurrentIndex(nextIndex);
    }
  };

  const existingBestStars = starsByScenario[scenario.id];
  const progressPercent = Math.round(((currentIndex + 1) / scenarios.length) * 100);

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border-2 border-[var(--ktm-border-control)] bg-[var(--ktm-surface)] px-3.5 py-2 text-base font-semibold text-[var(--ktm-text)] hover:bg-[var(--ktm-surface-subtle)] whitespace-nowrap cursor-pointer transition-colors"
        >
          <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{backLabel}</span>
        </button>

        <div className="text-right">
          <p className="text-sm font-medium text-[var(--ktm-text-muted)]">
            {quest.yearGroup} · {quest.title}
          </p>
          <p className="text-base font-bold text-[var(--ktm-heading)] tabular-nums">
            Challenge {currentIndex + 1} of {scenarios.length}
          </p>
        </div>
      </div>

      {/* Challenge Stepper & Progress Bar */}
      <div className="mb-6">
        <div
          role="progressbar"
          aria-label="Quest progress"
          aria-valuemin={1}
          aria-valuemax={scenarios.length}
          aria-valuenow={currentIndex + 1}
          className="h-3 w-full overflow-hidden rounded-full border border-[var(--ktm-border-control)] bg-[var(--ktm-surface)]"
        >
          <div
            className="h-full transition-all duration-200"
            style={{
              width: `${progressPercent}%`,
              backgroundColor: 'var(--ktm-gold)',
            }}
          />
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5" aria-label="Jump to challenge">
            {scenarios.map((item, idx) => {
              const isCurrent = idx === currentIndex;
              const isDone = Boolean(starsByScenario[item.id]);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setCurrentIndex(idx)}
                  aria-current={isCurrent ? 'step' : undefined}
                  aria-label={`Challenge ${idx + 1}: ${item.title}${isDone ? ' (completed)' : ''}`}
                  className={`flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border text-sm font-bold tabular-nums cursor-pointer transition-colors ${
                    isCurrent
                      ? 'border-2 border-[var(--ktm-btn-border)] bg-[var(--ktm-btn-bg)] text-[var(--ktm-btn-text)]'
                      : isDone
                        ? 'border-2 border-[var(--ktm-gold)] bg-[var(--ktm-surface)] text-[var(--ktm-text)] hover:bg-[var(--ktm-surface-subtle)]'
                        : 'border border-[var(--ktm-border-control)] bg-[var(--ktm-surface)] text-[var(--ktm-text)] hover:bg-[var(--ktm-surface-subtle)]'
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          {existingBestStars ? (
            <div className="flex items-center gap-2 text-sm font-medium text-[var(--ktm-text)]">
              <span>Best score:</span>
              <StarRating stars={existingBestStars} />
            </div>
          ) : null}
        </div>
      </div>

      {/* Active Scenario Card */}
      <article className="rounded-xl border-2 border-[var(--ktm-border)] bg-[var(--ktm-surface)] p-5 sm:p-7">
        <p className="text-sm font-medium text-[var(--ktm-text-muted)]">
          Topic: {scenario.topic} · {scenario.type === 'choice' ? 'Pick the best answer' : 'Put the steps in order'}
        </p>

        <h2
          ref={scenarioHeadingRef}
          tabIndex={-1}
          className="mt-1 text-xl font-bold text-[var(--ktm-heading)] sm:text-2xl focus:outline-none"
        >
          {scenario.title}
        </h2>

        <p className="mt-3 text-base leading-relaxed text-[var(--ktm-text)]">
          {scenario.story}
        </p>

        {scenario.codeSnippet ? (
          <div className="mt-4 rounded-lg border border-[var(--ktm-border-control)] bg-[var(--ktm-code-bg)] p-4">
            <p className="mb-1.5 text-sm font-semibold text-[var(--ktm-text-muted)]">
              {scenario.snippetLabel ?? 'Code script'}
            </p>
            <pre className="overflow-x-auto whitespace-pre-wrap break-words font-mono text-base leading-relaxed text-[var(--ktm-text)]">
              <code>{scenario.codeSnippet}</code>
            </pre>
          </div>
        ) : null}

        <p className="mt-5 text-lg font-semibold text-[var(--ktm-heading)]">
          {scenario.question}
        </p>

        {/* Interaction Area */}
        <div className="mt-4">
          {scenario.type === 'choice' ? (
            <fieldset className="min-w-0" disabled={feedback.status === 'correct'}>
              <legend className="sr-only">{scenario.question}</legend>
              <div className="space-y-3">
                {display.options.map((option, idx) => {
                  const isSelected = selectedOption === option;
                  const inputId = `${scenario.id}-opt-${idx}`;
                  return (
                    <label
                      key={option}
                      htmlFor={inputId}
                      className={`flex min-h-[52px] items-center gap-3.5 rounded-xl border-2 p-3.5 text-base transition-colors ${
                        feedback.status === 'correct'
                          ? isSelected
                            ? 'border-[#166534] dark:border-[#86EFAC] bg-[#F0FDF4] dark:bg-[#0D2818] text-[var(--ktm-text)]'
                            : 'border-[var(--ktm-border)] bg-[var(--ktm-surface)] text-[var(--ktm-text-muted)] opacity-75'
                          : isSelected
                            ? 'border-[var(--ktm-gold)] bg-[var(--ktm-surface-subtle)] text-[var(--ktm-text)] cursor-pointer'
                            : 'border-[var(--ktm-border-control)] bg-[var(--ktm-surface)] text-[var(--ktm-text)] hover:border-[var(--ktm-gold)] cursor-pointer'
                      }`}
                    >
                      <input
                        id={inputId}
                        type="radio"
                        name={`scenario-${scenario.id}`}
                        value={option}
                        checked={isSelected}
                        onChange={() => {
                          setSelectedOption(option);
                          if (feedback.status !== 'idle') {
                            setFeedback({ status: 'idle', message: '' });
                          }
                        }}
                        className="sr-only"
                      />
                      <span
                        aria-hidden="true"
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border-2 text-sm font-bold ${
                          isSelected
                            ? 'border-[var(--ktm-btn-border)] bg-[var(--ktm-btn-bg)] text-[var(--ktm-btn-text)]'
                            : 'border-[var(--ktm-border-control)] bg-[var(--ktm-surface)] text-[var(--ktm-text)]'
                        }`}
                      >
                        {OPTION_LETTERS[idx]}
                      </span>
                      <span className="min-w-0 flex-1 font-medium leading-snug [overflow-wrap:anywhere]">{option}</span>
                      {isSelected ? (
                        <span className="text-sm font-bold text-[var(--ktm-text)] shrink-0">
                          Selected
                        </span>
                      ) : null}
                    </label>
                  );
                })}
              </div>
            </fieldset>
          ) : (
            <div>
              <p className="mb-3 text-sm font-medium text-[var(--ktm-text-muted)]">
                Use Move up and Move down buttons to place step 1 at the top.
              </p>
              <div className="sr-only" aria-live="polite">
                {orderAnnouncement}
              </div>
              <ol className="space-y-3">
                {orderedSteps.map((step, idx) => {
                  const isFirst = idx === 0;
                  const isLast = idx === orderedSteps.length - 1;
                  const isSolved = feedback.status === 'correct';
                  return (
                    <li
                      key={step}
                      className={`flex flex-col gap-3 rounded-xl border-2 p-3.5 sm:flex-row sm:items-center sm:justify-between ${
                        isSolved
                          ? 'border-[#166534] dark:border-[#86EFAC] bg-[#F0FDF4] dark:bg-[#0D2818]'
                          : 'border-[var(--ktm-border-control)] bg-[var(--ktm-surface)]'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <span
                          aria-hidden="true"
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--ktm-btn-border)] bg-[var(--ktm-btn-bg)] text-sm font-bold text-[var(--ktm-btn-text)] tabular-nums"
                        >
                          {idx + 1}
                        </span>
                        <span className="pt-0.5 text-base font-medium leading-snug text-[var(--ktm-text)]">
                          <span className="sr-only">Step {idx + 1}: </span>
                          {step}
                        </span>
                      </div>

                      {!isSolved ? (
                        <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                          <button
                            type="button"
                            disabled={isFirst}
                            onClick={() => handleMoveStep(idx, -1)}
                            aria-label={`Move step ${idx + 1} up: ${step}`}
                            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1 rounded-lg border border-[var(--ktm-btn-border)] bg-[var(--ktm-btn-bg)] px-3 py-2 text-sm font-semibold text-[var(--ktm-btn-text)] hover:bg-[var(--ktm-btn-hover)] disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap cursor-pointer transition-colors"
                          >
                            <ArrowUp className="h-4 w-4 shrink-0" aria-hidden="true" />
                            <span>Move up</span>
                          </button>
                          <button
                            type="button"
                            disabled={isLast}
                            onClick={() => handleMoveStep(idx, 1)}
                            aria-label={`Move step ${idx + 1} down: ${step}`}
                            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1 rounded-lg border border-[var(--ktm-btn-border)] bg-[var(--ktm-btn-bg)] px-3 py-2 text-sm font-semibold text-[var(--ktm-btn-text)] hover:bg-[var(--ktm-btn-hover)] disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap cursor-pointer transition-colors"
                          >
                            <ArrowDown className="h-4 w-4 shrink-0" aria-hidden="true" />
                            <span>Move down</span>
                          </button>
                        </div>
                      ) : null}
                    </li>
                  );
                })}
              </ol>
            </div>
          )}
        </div>

        {/* Action Buttons: Hint & Check */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--ktm-border)] pt-5">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleRevealHint}
              disabled={revealedHints >= 3 || feedback.status === 'correct'}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border-2 border-[var(--ktm-border-control)] bg-[var(--ktm-surface)] px-4 py-2 text-base font-semibold text-[var(--ktm-text)] hover:bg-[var(--ktm-surface-subtle)] disabled:cursor-not-allowed disabled:opacity-55 whitespace-nowrap cursor-pointer transition-colors"
            >
              <Lightbulb
                className="h-5 w-5 shrink-0 text-[var(--ktm-gold)]"
                aria-hidden="true"
              />
              <span>
                {revealedHints === 0
                  ? 'Show a hint'
                  : revealedHints < 3
                    ? `Show hint ${revealedHints + 1} of 3`
                    : 'All 3 hints shown'}
              </span>
            </button>
            <span className="text-sm text-[var(--ktm-text-muted)]">
              Hints never lower your stars.
            </span>
          </div>

          {feedback.status !== 'correct' ? (
            <button
              type="button"
              onClick={handleCheckAnswer}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[var(--ktm-btn-border)] bg-[var(--ktm-btn-bg)] px-6 py-2.5 text-base font-semibold text-[var(--ktm-btn-text)] hover:bg-[var(--ktm-btn-hover)] whitespace-nowrap cursor-pointer transition-colors"
            >
              <span>Check answer</span>
            </button>
          ) : null}
        </div>

        {/* Hints Live Region */}
        <div aria-live="polite" className="mt-4 space-y-2.5">
          {revealedHints > 0 &&
            scenario.hints.slice(0, revealedHints).map((hint, hIdx) => (
              <div
                key={hIdx}
                className="flex items-start gap-3 rounded-lg border border-[var(--ktm-gold)] bg-[var(--ktm-surface-subtle)] p-3.5 text-base text-[var(--ktm-text)]"
              >
                <Lightbulb
                  className="mt-0.5 h-5 w-5 shrink-0 text-[var(--ktm-gold)]"
                  aria-hidden="true"
                />
                <div>
                  <span className="font-bold">Hint {hIdx + 1}: </span>
                  <span>{hint}</span>
                </div>
              </div>
            ))}
        </div>

        {/* Feedback Live Region */}
        <div aria-live="polite" className="mt-4">
          {feedback.status === 'incomplete' && (
            <div
              role="status"
              className="flex items-start gap-3 rounded-xl border-2 border-[var(--ktm-gold)] bg-[#FFFBEB] p-4 text-[#78350F] dark:bg-[#241D0B] dark:text-[#FDE68A]"
            >
              <Compass className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
              <p className="text-base font-medium">{feedback.message}</p>
            </div>
          )}

          {feedback.status === 'wrong' && (
            <div
              role="status"
              className="flex items-start gap-3 rounded-xl border-2 border-[var(--ktm-gold)] bg-[#FFFBEB] p-4 text-[#78350F] dark:bg-[#241D0B] dark:text-[#FDE68A]"
            >
              <Compass className="mt-0.5 h-6 w-6 shrink-0" aria-hidden="true" />
              <div>
                <p className="text-base font-bold">Not quite — try again!</p>
                <p className="mt-1 text-base">{feedback.message}</p>
              </div>
            </div>
          )}

          {feedback.status === 'correct' && (
            <div
              ref={feedbackRef}
              tabIndex={-1}
              className="rounded-xl border-2 border-[#166534] bg-[#F0FDF4] p-5 text-[#14532D] dark:border-[#4ADE80] dark:bg-[#0D2818] dark:text-[#DCFCE7] focus:outline-none"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-6 w-6 shrink-0" aria-hidden="true" />
                  <h3 className="text-lg font-bold text-[#14532D] dark:text-[#86EFAC]">
                    Well done!
                  </h3>
                </div>

                {feedback.starsEarned ? (
                  <div className="flex items-center gap-2 rounded-lg border border-[#166534] bg-[#FFFFFF] px-3 py-1.5 text-sm font-bold text-[#1C2B42] dark:border-[#4ADE80] dark:bg-[#1C2B42] dark:text-[#F8FAFC]">
                    <StarRating stars={feedback.starsEarned} />
                    <span>{getStarLabel(feedback.starsEarned)}</span>
                  </div>
                ) : null}
              </div>

              <p className="mt-3 text-base leading-relaxed">{feedback.message}</p>

              <div className="mt-5 flex justify-end">
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[var(--ktm-btn-border)] bg-[var(--ktm-btn-bg)] px-6 py-2.5 text-base font-semibold text-[var(--ktm-btn-text)] hover:bg-[var(--ktm-btn-hover)] whitespace-nowrap cursor-pointer transition-colors"
                >
                  <span>{nextIndex === null ? finishLabel : 'Next challenge'}</span>
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}
        </div>
      </article>
    </div>
  );
}
