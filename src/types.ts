export type QuestId =
  | 'logic-explorers'
  | 'code-breakers'
  | 'digital-citizenship-junior'
  | 'digital-citizenship-senior';

export type ScenarioType = 'choice' | 'order';

export type ThemeMode = 'light' | 'dark';

export interface QuestMeta {
  id: QuestId;
  title: string;
  subtitle: string;
  category: 'Computer Science' | 'Digital Citizenship';
  yearGroup: 'Years 3–4' | 'Years 5–6' | 'Ages 9–11';
  badgeName: string;
  description: string;
  learningAims: string[];
  discussionQuestions: string[];
}

export interface BaseScenario {
  id: string;
  quest: QuestId;
  topic: string;
  type: ScenarioType;
  title: string;
  story: string;
  codeSnippet?: string;
  /** Heading above codeSnippet. Defaults to "Code script". */
  snippetLabel?: string;
  question: string;
  hints: [string, string, string];
  explanation: string;
}

export interface ChoiceScenario extends BaseScenario {
  type: 'choice';
  options: string[];
  /** Keep options in the written order, for example for Yes / No / Not sure. */
  fixedOrder?: boolean;
  correctAnswer: string;
  wrongFeedback: Record<string, string>;
}

export interface OrderScenario extends BaseScenario {
  type: 'order';
  steps: string[];
  correctAnswer: string[];
  wrongFeedback?: Record<string, string>;
}

export type Scenario = ChoiceScenario | OrderScenario;

export interface QuestProgress {
  completedScenarioIds: string[];
  starsByScenario: Record<string, number>;
  badgeEarned: boolean;
}

export interface StoredAppState {
  version: 1;
  theme: ThemeMode;
  quests: Record<QuestId, QuestProgress>;
}
