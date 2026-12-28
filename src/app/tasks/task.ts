export const TASK_STATUSES = ['todo', 'in-progress', 'completed'] as const;

export type TaskStatus = (typeof TASK_STATUSES)[number];

export const STATUS_LABELS: Record<TaskStatus, string> = {
  todo: 'Todo',
  'in-progress': 'In Progress',
  completed: 'Completed',
};

export interface Task {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly status: TaskStatus;
  /** ISO 8601 timestamp, so a task survives JSON serialisation unchanged. */
  readonly createdAt: string;
}

export type NewTask = Pick<Task, 'name' | 'description'>;
