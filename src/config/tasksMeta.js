// src/config/tasksMeta.js
export const TASK_CATEGORIES = [
  { key: 'Primena', label: 'Primena (I)', count: 100 },
  { key: 'Veb Razvoj', label: 'Veb Razvoj', count: 100 },
  { key: 'JavaScript', label: 'JavaScript', count: 100 },
  { key: 'PHP', label: 'PHP', count: 100 },
  { key: 'Python', label: 'Python', count: 100 },
  { key: 'Java', label: 'Java', count: 100 },
  { key: 'SQL', label: 'SQL', count: 100 },
  { key: 'C / C#', label: 'C / C#', count: 100 },
  { key: 'Paradigme', label: 'Paradigme / AI', count: 100 },
];

export const TOTAL_TASKS_COUNT = TASK_CATEGORIES.reduce((sum, c) => sum + c.count, 0);
