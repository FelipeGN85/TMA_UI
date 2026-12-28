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

  /** Moves a task to a position within the given status column, by default the top. */
  move(task: Task, status: TaskStatus, index = 0): void {
    const others = this._tasks().filter(({ id }) => id !== task.id);
    const next = others.filter((other) => other.status === status).at(index);
    const position = next ? others.indexOf(next) : others.length;
    this.commit(insert(others, { ...task, status }, position));
  }

  remove(id: string): void {
    this.commit(this._tasks().filter((task) => task.id !== id));
  }

  /** Puts a removed task back at the given position in the full list. */
  restore(task: Task, position: number): void {
    this.commit(insert(this._tasks(), task, position));
  }

  private commit(tasks: readonly Task[]): void {
    this._tasks.set(tasks);
    this._saveFailed.set(!this.storage.save(tasks));
  }
}

function insert(tasks: readonly Task[], task: Task, position: number): readonly Task[] {
  return [...tasks.slice(0, position), task, ...tasks.slice(position)];
}
