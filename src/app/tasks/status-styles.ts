import { TaskStatus } from './task';

export const STATUS_STYLES: Record<TaskStatus, string> = {
  todo: 'bg-todo text-todo-ink',
  'in-progress': 'bg-in-progress text-in-progress-ink',
  completed: 'bg-completed text-completed-ink',
};
