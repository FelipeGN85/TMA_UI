import { inject, Injectable, signal } from '@angular/core';
import { NewTask, Task, TaskStatus } from './task';
import { TaskStorage } from './task-storage';

/** Single source of truth for tasks. Components read signals and call methods. */
@Injectable({ providedIn: 'root' })
export class TaskStore {
  private readonly storage = inject(TaskStorage);
  private readonly _tasks = signal<readonly Task[]>(this.storage.load());
  private readonly _saveFailed = signal(false);

  /** In display order; new tasks go first. */
  readonly tasks = this._tasks.asReadonly();
  readonly saveFailed = this._saveFailed.asReadonly();

  add({ name, description }: NewTask): void {
    const task: Task = {
      id: crypto.randomUUID(),
      name: name.trim(),
      description: description.trim(),
      status: 'todo',
      createdAt: new Date().toISOString(),
    };
    this.commit([task, ...this._tasks()]);
  }

  /** Changes the status and puts the task at the top of its new column. */
  setStatus(task: Task, status: TaskStatus): void {
    this.commit([{ ...task, status }, ...this.without(task.id)]);
  }

  /** Moves a task directly above the task with id `nextId`, or to the end without one. */
  move(task: Task, status: TaskStatus, nextId?: string): void {
    const others = this.without(task.id);
    const next = others.findIndex(({ id }) => id === nextId);
    this.commit(insert(others, { ...task, status }, next === -1 ? others.length : next));
  }

  remove(id: string): void {
    this.commit(this.without(id));
  }

  /** Puts a removed task back at the given position in the full list. */
  restore(task: Task, position: number): void {
    this.commit(insert(this._tasks(), task, position));
  }

  private without(id: string): readonly Task[] {
    return this._tasks().filter((task) => task.id !== id);
  }

  private commit(tasks: readonly Task[]): void {
    this._tasks.set(tasks);
    this._saveFailed.set(!this.storage.save(tasks));
  }
}

function insert(tasks: readonly Task[], task: Task, position: number): readonly Task[] {
  return [...tasks.slice(0, position), task, ...tasks.slice(position)];
}
