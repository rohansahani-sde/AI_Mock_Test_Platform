export const ROLES = [
  {
    id: 'AI Engineer',
    title: 'AI Engineer',
    description: 'LLMs, PyTorch, model fine-tuning, and Python pipelines.',
  },
  {
    id: 'Software Engineer',
    title: 'Software Engineer',
    description: 'Data structures, algorithms, OOP, and system design.',
  },
  {
    id: 'Full Stack',
    title: 'Full Stack Developer',
    description: 'React, Node.js, Express, databases, and REST APIs.',
  },
  {
    id: 'Backend Developer',
    title: 'Backend Developer',
    description: 'Services, database queries, concurrency, and APIs.',
  },
  {
    id: 'Frontend Developer',
    title: 'Frontend Developer',
    description: 'React, state management, DOM performance, and layouts.',
  },
  {
    id: 'Data Scientist',
    title: 'Data Scientist',
    description: 'Statistical inference, Pandas, NumPy, and modeling.',
  },
];

export const DIFFICULTIES = [
  {
    id: 'EASY',
    title: 'Easy',
    description: 'Core syntax, fundamental algorithms, and direct concepts.',
  },
  {
    id: 'MEDIUM',
    title: 'Medium',
    description: 'Standard interview bar with trade-offs and edge cases.',
  },
  {
    id: 'HARD',
    title: 'Hard',
    description: 'Complex algorithms, tight constraints, and deep architecture.',
  },
];

export const TEST_TYPES = [
  {
    id: 'MCQ',
    title: 'Only MCQ',
    description: 'Concept checks, debugging, and trivia.',
    mcqCount: 5,
    dsaCount: 0,
    totalQuestions: 5,
    durationMinutes: 15,
  },
  {
    id: 'MCQ_DSA',
    title: 'MCQ + DSA',
    description: 'Conceptual MCQs paired with coding.',
    mcqCount: 5,
    dsaCount: 2,
    totalQuestions: 7,
    durationMinutes: 50,
  },
  {
    id: 'DSA',
    title: 'Only DSA',
    description: 'Algorithmic coding with hidden tests.',
    mcqCount: 0,
    dsaCount: 3,
    totalQuestions: 3,
    durationMinutes: 60,
  },
];

export const DEFAULT_DIFFICULTY = 'MEDIUM';
export const DEFAULT_TEST_TYPE = 'MCQ_DSA';
