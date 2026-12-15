import { useCallback, useState } from 'react';
import type { QuestId, QuestProgress } from '../types.ts';
import {
  clearQuestProgressInStorage,
  readStoredState,
  writeStoredState,
} from '../utils/storage.ts';

export function useProgress() {
  const [quests, setQuests] = useState<Record<QuestId, QuestProgress>>(
    () => readStoredState().quests
  );

  const recordScenarioCompletion = useCallback(
    (questId: QuestId, scenarioId: string, starsEarned: number, totalInQuest: number) => {
      const nextState = writeStoredState((current) => {
        const existing = current.quests[questId];
        const completedSet = new Set(existing.completedScenarioIds);
        completedSet.add(scenarioId);
        const completedScenarioIds = Array.from(completedSet);

        const prevStars = existing.starsByScenario[scenarioId] ?? 0;
        const bestStars = Math.max(prevStars, Math.min(3, Math.max(1, starsEarned)));

        const starsByScenario = {
          ...existing.starsByScenario,
          [scenarioId]: bestStars,
        };

        const badgeEarned =
          existing.badgeEarned || completedScenarioIds.length >= totalInQuest;

        return {
          ...current,
          quests: {
            ...current.quests,
            [questId]: {
              completedScenarioIds,
              starsByScenario,
              badgeEarned,
            },
          },
        };
      });

      setQuests(nextState.quests);
    },
    []
  );

  const resetAllProgress = useCallback(() => {
    const nextState = clearQuestProgressInStorage();
    setQuests(nextState.quests);
  }, []);

  const getQuestStats = useCallback(
    (questId: QuestId, totalInQuest = 8) => {
      const progress = quests[questId];
      const completedCount = progress.completedScenarioIds.length;
      const totalStars = Object.values(progress.starsByScenario).reduce(
        (sum, val) => sum + val,
        0
      );
      return {
        completedCount,
        totalInQuest,
        totalStars,
        maxStars: totalInQuest * 3,
        badgeEarned: progress.badgeEarned,
        starsByScenario: progress.starsByScenario,
        completedScenarioIds: progress.completedScenarioIds,
      };
    },
    [quests]
  );

  const hasAnyProgress = Object.values(quests).some(
    (q) => q.completedScenarioIds.length > 0 || q.badgeEarned
  );

  return {
    quests,
    hasAnyProgress,
    recordScenarioCompletion,
    resetAllProgress,
    getQuestStats,
  };
}
