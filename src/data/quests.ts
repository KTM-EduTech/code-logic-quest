import type { QuestMeta } from '../types.ts';

export const QUESTS: QuestMeta[] = [
  {
    id: 'logic-explorers',
    title: 'Logic Explorers',
    subtitle: 'Computer Science Foundations',
    category: 'Computer Science',
    yearGroup: 'Years 3–4',
    badgeName: 'Logic Explorer Badge',
    description:
      'Practise clear step-by-step thinking, patterns, simple loops, and fixing bugs in short coding puzzles.',
    learningAims: [
      'Sequence instructions in a clear, logical order to complete a task.',
      'Spot patterns and use simple repeat loops to shorten instructions.',
      'Find and fix simple bugs in short algorithms and block-style code.',
      'Use conditions, variables, and trace code to predict what happens next.',
    ],
    discussionQuestions: [
      'Why does the order of steps matter when giving instructions to a computer?',
      'Where do we see repeating loops in everyday classroom routines?',
      'When your code does something unexpected, how can you test it step by step to find the bug?',
    ],
  },
  {
    id: 'code-breakers',
    title: 'Code Breakers',
    subtitle: 'Algorithmic Thinking & Pseudocode',
    category: 'Computer Science',
    yearGroup: 'Years 5–6',
    badgeName: 'Code Breaker Badge',
    description:
      'Solve multi-step algorithms, trace variables and conditions, and predict outputs from block-style pseudocode.',
    learningAims: [
      'Design and order efficient multi-step algorithms for real-world classroom problems.',
      'Trace how variables change inside loops and conditional statements.',
      'Debug logical errors in selection (if / else) and iteration blocks.',
      'Predict the exact output of block-style pseudocode before running it.',
    ],
    discussionQuestions: [
      'How does changing the order of lines inside a loop change the final variable value?',
      'What is the difference between a syntax mistake and a logic bug?',
      'Why is it useful to predict a program’s output on paper before testing it on screen?',
    ],
  },
  {
    id: 'digital-citizenship-junior',
    title: 'Digital Citizenship Detective: Junior',
    subtitle: 'Safe & Kind Choices Online',
    category: 'Digital Citizenship',
    yearGroup: 'Years 3–4',
    badgeName: 'Junior Detective Badge',
    description:
      'Build safe habits for passwords, private details, kind messages, balanced screen time, and asking trusted adults for help.',
    learningAims: [
      'Keep personal details private and choose strong, memorable passwords.',
      'Practise kindness and respectful language when playing or chatting online.',
      'Recognise unexpected pop-ups or messages and ask a trusted adult before clicking.',
      'Balance screen time with offline play and give fair credit for others’ work.',
    ],
    discussionQuestions: [
      'Who are the trusted adults you can talk to if something online feels confusing or wrong?',
      'Why should we keep our full name, school name, and home address private online?',
      'How can we tell if someone is being kind and fair in an online game?',
    ],
  },
  {
    id: 'digital-citizenship-senior',
    title: 'Digital Citizenship Detective: Senior',
    subtitle: 'Critical Thinking & Online Safety',
    category: 'Digital Citizenship',
    yearGroup: 'Years 5–6',
    badgeName: 'Senior Detective Badge',
    description:
      'Evaluate suspicious links, check online facts, protect account security, respect creative credit, and support peers safely.',
    learningAims: [
      'Create strong passphrases and protect accounts without sharing login details.',
      'Spot suspicious messages or fake prize offers and report them to a trusted adult.',
      'Check online claims using reliable sources before believing or sharing them.',
      'Respect copyright by giving credit, manage healthy screen habits, and act kindly.',
    ],
    discussionQuestions: [
      'What clues help you spot whether an online article or message is trying to trick you?',
      'Why is it important to ask a friend’s permission before sharing their photo or project?',
      'What practical steps can you take if a screen habit starts affecting your sleep or homework?',
    ],
  },
];
