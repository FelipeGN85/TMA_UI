import { inject, Injectable, signal } from '@angular/core';
import { NewTask, Task, TaskStatus } from './task';
import { TaskStorage } from './task-storage';

/** Single source of truth for tasks. Components read signals and call methods. */
@Injectable({ providedIn: 'root' })
export class TaskStore {
  private readonly storage = inject(TaskStorage);
  private readonly _tasks = signal<readonly Task[]>(this.storage.load());
  private readonly _saveFailed = signal(false);

  /** Newest first. */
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

  setStatus(id: string, status: TaskStatus): void {
    this.commit(this._tasks().map((task) => (task.id === id ? { ...task, status } : task)));
  }

  remove(id: string): void {
    this.commit(this._tasks().filter((task) => task.id !== id));
  }

  /** Puts a removed task back in its original position. */
  restore(task: Task): void {
    this.commit(
      [...this._tasks(), task].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)),
    );
  }

  private commit(tasks: readonly Task[]): void {
    this._tasks.set(tasks);
    this._saveFailed.set(!this.storage.save(tasks));
  }
}
