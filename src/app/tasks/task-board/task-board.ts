import {
  afterNextRender,
  Component,
  computed,
  ElementRef,
  inject,
  Injector,
  input,
  output,
  viewChild,
  viewChildren,
} from '@angular/core';
import { STATUS_LABELS, Task, TASK_STATUSES, TaskStatus } from '../task';
import { TaskCard } from '../task-card/task-card';

export interface StatusChange {
  readonly task: Task;
  readonly status: TaskStatus;
}

@Component({
  selector: 'app-task-board',
  imports: [TaskCard],
  templateUrl: './task-board.html',
})
export class TaskBoard {
  readonly tasks = input.required<readonly Task[]>();
  readonly statusChange = output<StatusChange>();
  readonly remove = output<Task>();

  protected readonly columns = computed(() =>
    TASK_STATUSES.map((status) => ({
      status,
      label: STATUS_LABELS[status],
      tasks: this.tasks().filter((task) => task.status === status),
    })),
  );

  private readonly injector = inject(Injector);
  private readonly heading = viewChild.required<ElementRef<HTMLElement>>('heading');
  private readonly cards = viewChildren(TaskCard);

  // Moving or deleting a card destroys the element that had focus. Without the two
  // focus calls below, keyboard users would be sent back to the top of the page.

  protected move(task: Task, status: TaskStatus): void {
    this.statusChange.emit({ task, status });
    afterNextRender(
      () =>
        this.cards()
          .find((card) => card.task().id === task.id)
          ?.focusStatus(),
      { injector: this.injector },
    );
  }

  protected delete(task: Task): void {
    this.remove.emit(task);
    this.focusHeading();
  }

  focusHeading(): void {
    this.heading().nativeElement.focus();
  }
}
