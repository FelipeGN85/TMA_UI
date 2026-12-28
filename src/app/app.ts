import { Component, inject, viewChild } from '@angular/core';
import { ChangeAnimator } from './change-animator';
import { Notifier } from './notifications/notifier';
import { Toast } from './notifications/toast';
import { NewTask, STATUS_LABELS, Task, TaskStatus } from './tasks/task';
import { StatusChange, TaskBoard, TaskDrop } from './tasks/task-board/task-board';
import { TaskForm } from './tasks/task-form/task-form';
import { TaskProgress } from './tasks/task-progress/task-progress';
import { TaskStore } from './tasks/task-store';

/** Connects the presentational components to the store and reports each result to the user. */
@Component({
  selector: 'app-root',
  imports: [TaskBoard, TaskForm, TaskProgress, Toast],
  templateUrl: './app.html',
})
export class App {
  protected readonly store = inject(TaskStore);
  private readonly notifier = inject(Notifier);
  private readonly animator = inject(ChangeAnimator);
  private readonly board = viewChild.required(TaskBoard);

  protected create(task: NewTask): void {
    this.animator.run(() => this.store.add(task));
    this.notifier.show(`Added “${task.name.trim()}”.`);
  }

  protected changeStatus({ task, status }: StatusChange): void {
    this.animator.run(() => {
      this.store.move(task, status);
      this.board().focusTask(task.id);
    });
    this.notifyMoved(task, status);
  }

  /** Not animated here: the drag has already moved the card on screen. */
  protected drop({ task, status, index }: TaskDrop): void {
    this.store.move(task, status, index);
    if (status !== task.status) this.notifyMoved(task, status);
  }

  protected remove(task: Task): void {
    const position = this.store.tasks().indexOf(task);
    this.animator.run(() => this.store.remove(task.id));
    this.notifier.show(`Deleted “${task.name}”.`, () => this.restore(task, position));
    this.board().focusHeading();
  }

  private restore(task: Task, position: number): void {
    this.animator.run(() => this.store.restore(task, position));
    this.notifier.show(`Restored “${task.name}”.`);
    this.board().focusHeading();
  }

  private notifyMoved(task: Task, status: TaskStatus): void {
    this.notifier.show(`Moved “${task.name}” to ${STATUS_LABELS[status]}.`);
  }
}
