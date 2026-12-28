import { Component, inject, viewChild } from '@angular/core';
import { Notifier } from './notifications/notifier';
import { Toast } from './notifications/toast';
import { NewTask, STATUS_LABELS, Task } from './tasks/task';
import { StatusChange, TaskBoard } from './tasks/task-board/task-board';
import { TaskForm } from './tasks/task-form/task-form';
import { TaskStore } from './tasks/task-store';

/** Connects the presentational components to the store and reports each result to the user. */
@Component({
  selector: 'app-root',
  imports: [TaskBoard, TaskForm, Toast],
  templateUrl: './app.html',
})
export class App {
  protected readonly store = inject(TaskStore);
  private readonly notifier = inject(Notifier);
  private readonly board = viewChild.required(TaskBoard);

  protected create(task: NewTask): void {
    this.store.add(task);
    this.notifier.show(`Added “${task.name.trim()}”.`);
  }

  protected changeStatus({ task, status }: StatusChange): void {
    this.store.setStatus(task.id, status);
    this.notifier.show(`Moved “${task.name}” to ${STATUS_LABELS[status]}.`);
  }

  protected remove(task: Task): void {
    this.store.remove(task.id);
    this.notifier.show(`Deleted “${task.name}”.`, () => this.restore(task));
  }

  private restore(task: Task): void {
    this.store.restore(task);
    this.notifier.show(`Restored “${task.name}”.`);
    // The Undo button that had focus is gone now.
    this.board().focusHeading();
  }
}
