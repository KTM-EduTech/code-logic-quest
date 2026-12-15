import fs from 'node:fs';
import path from 'node:path';
import type { QuestId, Scenario } from '../src/types.ts';

const REQUIRED_QUESTS: QuestId[] = [
  'logic-explorers',
  'code-breakers',
  'digital-citizenship-junior',
  'digital-citizenship-senior',
];

const FORBIDDEN_TERMS = [
  'google',
  'youtube',
  'tiktok',
  'roblox',
  'minecraft',
  'instagram',
  'whatsapp',
  'facebook',
  'snapchat',
  'scratch',
  'ipad',
  'iphone',
  'gemini',
  'api_key',
];

// Options are shuffled on screen, so text must not refer to an option by letter or position.
const OPTION_POSITION_PATTERN =
  /\b(?:option|answer|choice)s?\s+(?:[A-D]|[1-4])\b|\b(?:first|second|third|fourth|last|top|bottom)\s+(?:option|answer|choice)\b|\b(?:all|none|both) of the above\b|\b[A-D] is (?:right|correct|wrong)\b/i;

function countWords(text: string): number {
  return text
    .trim()
    .split(/\s+/)
    .filter((word) => word.length > 0).length;
}

function fail(errors: string[]): never {
  console.error('\nContent validation failed:');
  for (const err of errors) {
    console.error(`  - ${err}`);
  }
  console.error('');
  process.exit(1);
}

function validate(): void {
  const filePath = path.resolve(process.cwd(), 'src/data/scenarios.json');
  if (!fs.existsSync(filePath)) {
    fail([`Missing scenarios file at ${filePath}`]);
  }

  const raw = fs.readFileSync(filePath, 'utf8');
  let scenarios: Scenario[];
  try {
    scenarios = JSON.parse(raw) as Scenario[];
  } catch (err) {
    fail([`Invalid JSON in scenarios.json: ${(err as Error).message}`]);
  }

  const errors: string[] = [];

  if (!Array.isArray(scenarios)) {
    fail(['scenarios.json must contain a JSON array.']);
  }

  if (scenarios.length !== 32) {
    errors.push(`Expected exactly 32 scenarios, found ${scenarios.length}.`);
  }

  const seenIds = new Set<string>();
  const questCounts: Record<QuestId, number> = {
    'logic-explorers': 0,
    'code-breakers': 0,
    'digital-citizenship-junior': 0,
    'digital-citizenship-senior': 0,
  };
  const questTypes: Record<QuestId, Set<string>> = {
    'logic-explorers': new Set(),
    'code-breakers': new Set(),
    'digital-citizenship-junior': new Set(),
    'digital-citizenship-senior': new Set(),
  };

  scenarios.forEach((scenario, idx) => {
    const label = scenario.id ? `Scenario "${scenario.id}"` : `Scenario at index ${idx}`;

    if (typeof scenario.id !== 'string' || scenario.id.trim().length === 0) {
      errors.push(`${label} is missing a valid id.`);
    } else if (seenIds.has(scenario.id)) {
      errors.push(`Duplicate scenario id "${scenario.id}".`);
    } else {
      seenIds.add(scenario.id);
    }

    if (!REQUIRED_QUESTS.includes(scenario.quest)) {
      errors.push(`${label} has unknown quest "${scenario.quest}".`);
    } else {
      questCounts[scenario.quest] += 1;
      questTypes[scenario.quest].add(scenario.type);
    }

    for (const field of ['topic', 'title', 'story', 'question', 'explanation'] as const) {
      const value = scenario[field];
      if (typeof value !== 'string' || value.trim().length === 0) {
        errors.push(`${label} is missing a non-empty "${field}".`);
      }
    }

    if (typeof scenario.story === 'string') {
      const words = countWords(scenario.story);
      if (words >= 45) {
        errors.push(`${label} story has ${words} words (must be under 45 words).`);
      }
    }

    if (!Array.isArray(scenario.hints) || scenario.hints.length !== 3) {
      errors.push(`${label} must have exactly 3 hints.`);
    } else {
      scenario.hints.forEach((hint, hIdx) => {
        if (typeof hint !== 'string' || hint.trim().length === 0) {
          errors.push(`${label} hint ${hIdx + 1} must be a non-empty string.`);
        }
      });
    }

    if (scenario.type === 'choice') {
      if (!Array.isArray(scenario.options) || scenario.options.length < 3 || scenario.options.length > 4) {
        errors.push(`${label} (choice) must have 3 or 4 options.`);
      } else {
        const optionSet = new Set(scenario.options);
        if (optionSet.size !== scenario.options.length) {
          errors.push(`${label} (choice) has duplicate options.`);
        }
        if (typeof scenario.correctAnswer !== 'string' || !optionSet.has(scenario.correctAnswer)) {
          errors.push(`${label} (choice) correctAnswer must match one of its options.`);
        }
        if (!scenario.wrongFeedback || typeof scenario.wrongFeedback !== 'object') {
          errors.push(`${label} (choice) is missing wrongFeedback.`);
        } else {
          for (const opt of scenario.options) {
            if (opt === scenario.correctAnswer) continue;
            const fb = scenario.wrongFeedback[opt];
            if (typeof fb !== 'string' || fb.trim().length === 0) {
              errors.push(`${label} (choice) is missing wrongFeedback for option "${opt}".`);
            }
          }
        }
      }
    } else if (scenario.type === 'order') {
      if (!Array.isArray(scenario.steps) || scenario.steps.length < 3 || scenario.steps.length > 5) {
        errors.push(`${label} (order) must have 3 to 5 steps.`);
      } else if (!Array.isArray(scenario.correctAnswer) || scenario.correctAnswer.length !== scenario.steps.length) {
        errors.push(`${label} (order) correctAnswer must match steps length.`);
      } else {
        const stepSet = new Set(scenario.steps);
        const answerSet = new Set(scenario.correctAnswer);
        if (stepSet.size !== scenario.steps.length || answerSet.size !== scenario.correctAnswer.length) {
          errors.push(`${label} (order) contains duplicate steps.`);
        }
        for (const step of scenario.steps) {
          if (!answerSet.has(step)) {
            errors.push(`${label} (order) step "${step}" is missing from correctAnswer.`);
          }
        }
        const alreadyOrdered = scenario.steps.every((s, i) => s === scenario.correctAnswer[i]);
        if (alreadyOrdered) {
          errors.push(`${label} (order) initial steps must not already be in correctAnswer order.`);
        }
      }
    } else {
      errors.push(`${label} has invalid type "${String((scenario as { type?: unknown }).type)}".`);
    }

    if (scenario.type === 'choice') {
      const texts = [
        scenario.story,
        scenario.question,
        scenario.explanation,
        ...(scenario.hints ?? []),
        ...(scenario.options ?? []),
        ...Object.values(scenario.wrongFeedback ?? {}),
      ];
      for (const text of texts) {
        if (OPTION_POSITION_PATTERN.test(text)) {
          errors.push(`${label} refers to an option by letter or position: "${text}"`);
        }
      }
    }

    const combinedText = [
      scenario.title,
      scenario.story,
      scenario.question,
      scenario.explanation,
      ...(scenario.hints ?? []),
      ...(scenario.type === 'choice' ? scenario.options : scenario.steps),
    ]
      .join(' ')
      .toLowerCase();

    for (const term of FORBIDDEN_TERMS) {
      const regex = new RegExp(`\\b${term}\\b`, 'i');
      if (regex.test(combinedText)) {
        errors.push(`${label} contains forbidden brand or technical term "${term}".`);
      }
    }
  });

  for (const quest of REQUIRED_QUESTS) {
    if (questCounts[quest] !== 8) {
      errors.push(`Quest "${quest}" has ${questCounts[quest]} scenarios (expected 8).`);
    }
    if (!questTypes[quest].has('choice') || !questTypes[quest].has('order')) {
      errors.push(`Quest "${quest}" must include both "choice" and "order" interaction types.`);
    }
  }

  if (errors.length > 0) {
    fail(errors);
  }

  console.log('Content validation passed: 32 valid scenarios across 4 quests (8 per quest).');
}

validate();
