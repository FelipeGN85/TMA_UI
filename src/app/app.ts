import { Component, computed, inject, signal, viewChild } from '@angular/core';
import { ChangeAnimator } from './change-animator';
import { Notifier } from './notifications/notifier';
import { Toast } from './notifications/toast';
import { DeleteDialog } from './tasks/delete-dialog/delete-dialog';
import { filterTasks, StatusFilter } from './tasks/filter-tasks';
import { NewTask, STATUS_LABELS, Task, TaskStatus } from './tasks/task';
import { StatusChange, TaskBoard, TaskDrop } from './tasks/task-board/task-board';
import { TaskFilters } from './tasks/task-filters/task-filters';
import { TaskForm } from './tasks/task-form/task-form';
import { TaskProgress } from './tasks/task-progress/task-progress';
import { TaskStore } from './tasks/task-store';

/** Connects the presentational components to the store and reports each result to the user. */
@Component({
  selector: 'app-root',
  imports: [DeleteDialog, TaskBoard, TaskFilters, TaskForm, TaskProgress, Toast],
  templateUrl: './app.html',
})
export class App {
  protected readonly store = inject(TaskStore);
  protected readonly query = signal('');
  protected readonly status = signal<StatusFilter>('all');
  protected readonly taskToDelete = signal<Task | null>(null);

  protected readonly searching = computed(() => this.query().trim() !== '');
  protected readonly visibleTasks = computed(() =>
    filterTasks(this.store.tasks(), this.query(), this.status()),
  );
  protected readonly summary = computed(() =>
    this.searching() || this.status() !== 'all'
      ? `${this.visibleTasks().length} of ${this.store.tasks().length} tasks shown`
      : '',
  );

  private readonly notifier = inject(Notifier);
  private readonly animator = inject(ChangeAnimator);
  private readonly board = viewChild.required(TaskBoard);

  protected create(task: NewTask): void {
    this.animator.run(() => {
      this.store.add(task);
      // An active filter could hide the new task.
      this.query.set('');
      this.status.set('all');
    });
    this.notifier.show(`Added “${task.name.trim()}”.`);
  }

  protected changeStatus({ task, status }: StatusChange): void {
    this.animator.run(() => {
      this.store.setStatus(task, status);
      this.board().focusTask(task.id);
    });
    this.notifyMoved(task, status);
  }

  /** Not animated here: the drag has already moved the card on screen. */
  protected drop({ task, status, nextId }: TaskDrop): void {
    this.store.move(task, status, nextId);
    if (status !== task.status) this.notifyMoved(task, status);
  }

  protected finishDelete(task: Task, confirmed: boolean): void {
    this.taskToDelete.set(null);
    if (confirmed) this.remove(task);
  }

  private remove(task: Task): void {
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
