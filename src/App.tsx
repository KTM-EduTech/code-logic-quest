import { useEffect, useMemo, useRef, useState } from 'react';
import { ConfirmResetBanner } from './components/ConfirmResetBanner.tsx';
import { Footer } from './components/Footer.tsx';
import { Header, type ActivePage } from './components/Header.tsx';
import { HomeView } from './components/HomeView.tsx';
import { QuestCompleteView } from './components/QuestCompleteView.tsx';
import { QuestView } from './components/QuestView.tsx';
import { TeacherGuideView } from './components/TeacherGuideView.tsx';
import { QUESTS } from './data/quests.ts';
import scenariosData from './data/scenarios.json';
import { useProgress } from './hooks/useProgress.ts';
import { useTheme } from './hooks/useTheme.ts';
import type { QuestId, Scenario } from './types.ts';
import { scrollToTop } from './utils/scroll.ts';

const ALL_SCENARIOS = scenariosData as Scenario[];

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const {
    quests: progressByQuest,
    recordScenarioCompletion,
    resetAllProgress,
    getQuestStats,
  } = useProgress();

  const [activePage, setActivePage] = useState<ActivePage>('home');
  const [activeQuestId, setActiveQuestId] = useState<QuestId>('logic-explorers');
  const [questStartIndex, setQuestStartIndex] = useState<number>(0);
  const [showResetConfirm, setShowResetConfirm] = useState<boolean>(false);
  const [statusAnnouncement, setStatusAnnouncement] = useState<string>('');

  const mainRef = useRef<HTMLElement>(null);

  // Show every new page from the top, and move focus off the button that has just gone
  const previousPageRef = useRef<ActivePage>(activePage);
  useEffect(() => {
    if (previousPageRef.current === activePage) return;
    previousPageRef.current = activePage;
    // The completion page moves focus to its own heading
    if (activePage !== 'complete') {
      mainRef.current?.focus({ preventScroll: true });
    }
    scrollToTop();
  }, [activePage]);

  const activeQuest = useMemo(
    () => QUESTS.find((q) => q.id === activeQuestId) ?? QUESTS[0],
    [activeQuestId]
  );

  const activeQuestScenarios = useMemo(
    () => ALL_SCENARIOS.filter((s) => s.quest === activeQuestId),
    [activeQuestId]
  );

  const handleSelectQuest = (questId: QuestId) => {
    const questScenarios = ALL_SCENARIOS.filter((s) => s.quest === questId);
    const completedIds = new Set(progressByQuest[questId].completedScenarioIds);
    const firstIncompleteIndex = questScenarios.findIndex(
      (s) => !completedIds.has(s.id)
    );

    setActiveQuestId(questId);
    setQuestStartIndex(firstIncompleteIndex >= 0 ? firstIncompleteIndex : 0);
    setShowResetConfirm(false);
    setActivePage('quest');
  };

  const handleReplayQuest = () => {
    setQuestStartIndex(0);
    setShowResetConfirm(false);
    setActivePage('quest');
  };

  const handleConfirmNewPlayer = () => {
    resetAllProgress();
    setShowResetConfirm(false);
    setActivePage('home');
    setStatusAnnouncement('Progress cleared. Ready for a new player.');
    // Needed here too, because the page does not change when resetting from home
    mainRef.current?.focus({ preventScroll: true });
    scrollToTop();
  };

  const handleNavigateHome = () => {
    setShowResetConfirm(false);
    setActivePage('home');
  };

  const handleNavigateTeacher = () => {
    setShowResetConfirm(false);
    setActivePage('teacher');
  };

  return (
    <div className="flex min-h-full flex-col bg-[var(--ktm-bg)] text-[var(--ktm-text)]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:border focus:border-[var(--ktm-btn-border)] focus:bg-[var(--ktm-btn-bg)] focus:px-4 focus:py-2 focus:text-base focus:font-semibold focus:text-[var(--ktm-btn-text)]"
      >
        Skip to main content
      </a>

      <Header
        activePage={activePage}
        theme={theme}
        onNavigateHome={handleNavigateHome}
        onNavigateTeacher={handleNavigateTeacher}
        onToggleTheme={toggleTheme}
        onRequestNewPlayer={() => setShowResetConfirm(true)}
      />

      <div className="sr-only" aria-live="polite">
        {statusAnnouncement}
      </div>

      {showResetConfirm ? (
        <ConfirmResetBanner
          onConfirm={handleConfirmNewPlayer}
          onCancel={() => setShowResetConfirm(false)}
        />
      ) : null}

      <main ref={mainRef} id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        {activePage === 'home' && (
          <HomeView
            quests={QUESTS}
            getQuestStats={(questId) => {
              const count = ALL_SCENARIOS.filter((s) => s.quest === questId).length;
              return getQuestStats(questId, count);
            }}
            onSelectQuest={handleSelectQuest}
            onOpenTeacherGuide={handleNavigateTeacher}
          />
        )}

        {activePage === 'quest' && (
          <QuestView
            key={activeQuestId}
            quest={activeQuest}
            scenarios={activeQuestScenarios}
            initialIndex={questStartIndex}
            starsByScenario={progressByQuest[activeQuestId].starsByScenario}
            onCompleteScenario={(scenarioId, starsEarned) =>
              recordScenarioCompletion(
                activeQuestId,
                scenarioId,
                starsEarned,
                activeQuestScenarios.length
              )
            }
            onFinishQuest={() => setActivePage('complete')}
            onBackHome={handleNavigateHome}
          />
        )}

        {activePage === 'complete' && (
          <QuestCompleteView
            quest={activeQuest}
            scenarios={activeQuestScenarios}
            starsByScenario={progressByQuest[activeQuestId].starsByScenario}
            onBackHome={handleNavigateHome}
            onReplayQuest={handleReplayQuest}
          />
        )}

        {activePage === 'teacher' && (
          <TeacherGuideView
            quests={QUESTS}
            scenarios={ALL_SCENARIOS}
            onBackHome={handleNavigateHome}
          />
        )}
      </main>

      <Footer />
    </div>
  );
}
