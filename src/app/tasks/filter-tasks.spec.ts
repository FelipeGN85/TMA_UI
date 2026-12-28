import { filterTasks, StatusFilter } from './filter-tasks';
import { Task } from './task';

const base = { description: 'Call the bank', createdAt: '2026-01-01T10:00:00.000Z' };
const milk: Task = { ...base, id: 'milk', name: 'Buy milk', status: 'todo' };
const bread: Task = { ...base, id: 'bread', name: 'Buy bread', status: 'completed' };
const report: Task = { ...base, id: 'report', name: 'Write report', status: 'todo' };

describe('filterTasks', () => {
  it.each<[string, StatusFilter, Task[]]>([
    ['', 'all', [milk, bread, report]],
    ['   ', 'all', [milk, bread, report]],
    [' BUY ', 'all', [milk, bread]],
    ['', 'todo', [milk, report]],
    ['buy', 'completed', [bread]],
    ['bank', 'all', []], // Only in the description, which is not searched.
  ])('finds the right tasks for "%s" in %s', (query, status, expected) => {
    expect(filterTasks([milk, bread, report], query, status)).toEqual(expected);
  });
});
