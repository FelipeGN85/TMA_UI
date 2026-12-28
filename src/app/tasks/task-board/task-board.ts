import { CdkDrag, CdkDragDrop, CdkDropList, CdkDropListGroup } from '@angular/cdk/drag-drop';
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
import { STATUS_STYLES } from '../status-styles';
import { STATUS_LABELS, Task, TASK_STATUSES, TaskStatus } from '../task';
import { TaskCard } from '../task-card/task-card';

export interface StatusChange {
  readonly task: Task;
  readonly status: TaskStatus;
}

export interface TaskDrop extends StatusChange {
  /** Position within the column the task was dropped in. */
  readonly index: number;
}

const EMPTY_MESSAGES: Record<TaskStatus, string> = {
  todo: 'Nothing waiting. Add a task above.',
  'in-progress': 'Drag a task here when you start it.',
  completed: 'Finished tasks land here.',
};

@Component({
  selector: 'app-task-board',
  imports: [CdkDrag, CdkDropList, CdkDropListGroup, TaskCard],
  templateUrl: './task-board.html',
})
export class TaskBoard {
  readonly tasks = input.required<readonly Task[]>();
  readonly statusChange = output<StatusChange>();
  readonly taskDrop = output<TaskDrop>();
  readonly remove = output<Task>();

  protected readonly columns = computed(() =>
    TASK_STATUSES.map((status) => ({
      status,
      label: STATUS_LABELS[status],
      styles: STATUS_STYLES[status],
      emptyMessage: EMPTY_MESSAGES[status],
      tasks: this.tasks().filter((task) => task.status === status),
    })),
  );

  /** On touch screens a card is picked up by press and hold, so swiping still scrolls the page. */
  protected readonly dragDelay = { touch: 250, mouse: 0 };

  private readonly injector = inject(Injector);
  private readonly heading = viewChild.required<ElementRef<HTMLElement>>('heading');
  private readonly cards = viewChildren(TaskCard);

  // Moving or deleting a card destroys the element that had focus. These two methods give
  // focus a sensible new place, so keyboard users are not sent back to the top of the page.

  focusTask(id: string): void {
    const focus = () =>
      this.cards()
        .find((card) => card.task().id === id)
        ?.focusStatus();
    afterNextRender(focus, { injector: this.injector });
  }

  focusHeading(): void {
    this.heading().nativeElement.focus({ preventScroll: true });
  }

  protected drop(event: CdkDragDrop<TaskStatus, TaskStatus, Task>): void {
    const { item, container, previousContainer, currentIndex, previousIndex } = event;
    if (container === previousContainer && currentIndex === previousIndex) return;
    this.taskDrop.emit({ task: item.data, status: container.data, index: currentIndex });
  }
}
