// src/config/tasks.js
import primena from '@/data/tasks/primena.json';
import veb from '@/data/tasks/veb.json';
import javascript from '@/data/tasks/javascript.json';
import php from '@/data/tasks/php.json';
import python from '@/data/tasks/python.json';
import java from '@/data/tasks/java.json';
import sql from '@/data/tasks/sql.json';
import cCsharp from '@/data/tasks/c_csharp.json';
import paradigme from '@/data/tasks/paradigme.json';

export { TASK_CATEGORIES, TOTAL_TASKS_COUNT } from './tasksMeta';

export const TASKS_BY_CATEGORY = {
  Primena: primena,
  'Veb Razvoj': veb,
  JavaScript: javascript,
  PHP: php,
  Python: python,
  Java: java,
  SQL: sql,
  'C / C#': cCsharp,
  Paradigme: paradigme,
};

export const codingTasks = [
  ...veb,
  ...javascript,
  ...php,
  ...python,
  ...java,
  ...sql,
  ...cCsharp,
  ...primena,
  ...paradigme,
];
