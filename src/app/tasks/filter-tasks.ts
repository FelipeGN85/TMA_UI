import { Task, TaskStatus } from './task';

export type StatusFilter = TaskStatus | 'all';

/** Keeps tasks whose name contains the query, ignoring case, and whose status matches. */
export function filterTasks(
  tasks: readonly Task[],
  query: string,
  status: StatusFilter,
): readonly Task[] {
  const text = query.trim().toLowerCase();
  return tasks.filter(
    (task) =>
      task.name.toLowerCase().includes(text) && (status === 'all' || task.status === status),
  );
}
