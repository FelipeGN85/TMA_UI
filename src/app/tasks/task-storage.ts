import { Injectable } from '@angular/core';
import { Task, TASK_STATUSES } from './task';

export const STORAGE_KEY = 'task-manager.tasks';

/** The only place that knows where tasks are persisted. */
@Injectable({ providedIn: 'root' })
export class TaskStorage {
  load(): Task[] {
    try {
      const data: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
      return Array.isArray(data) ? data.filter(isTask) : [];
    } catch {
      return [];
    }
  }

  /** Returns false when the browser refuses the write (storage full or blocked). */
  save(tasks: readonly Task[]): boolean {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
      return true;
    } catch {
      return false;
    }
  }
}

/** Stored data can be edited by hand or left by an older version, so check it before use. */
function isTask(value: unknown): value is Task {
  if (typeof value !== 'object' || value === null) return false;
  const task = value as Record<keyof Task, unknown>;
  return (
    typeof task.id === 'string' &&
    typeof task.name === 'string' &&
    typeof task.description === 'string' &&
    TASK_STATUSES.some((status) => status === task.status) &&
    typeof task.createdAt === 'string' &&
    !Number.isNaN(Date.parse(task.createdAt))
  );
}
