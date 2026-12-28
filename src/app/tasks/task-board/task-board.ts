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
import { StatusFilter } from '../filter-tasks';
import { STATUS_STYLES } from '../status-styles';
import { STATUS_LABELS, Task, TASK_STATUSES, TaskStatus } from '../task';
import { TaskCard } from '../task-card/task-card';

export interface StatusChange {
  readonly task: Task;
  readonly status: TaskStatus;
}

export interface TaskDrop extends StatusChange {
  /** The visible task it was dropped above, or undefined at the bottom of the column. */
  readonly nextId: string | undefined;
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
  readonly shownStatus = input<StatusFilter>('all');
  readonly searching = input(false);
  readonly statusChange = output<StatusChange>();
  readonly taskDrop = output<TaskDrop>();
  readonly remove = output<Task>();

  protected readonly columns = computed(() =>
    TASK_STATUSES.filter((status) => [status, 'all'].includes(this.shownStatus())).map(
      (status) => ({
        status,
        label: STATUS_LABELS[status],
        styles: STATUS_STYLES[status],
        emptyMessage: this.searching() ? 'No matching tasks.' : EMPTY_MESSAGES[status],
        tasks: this.tasks().filter((task) => task.status === status),
      }),
    ),
  );

  /** On touch screens a card is picked up by press and hold, so swiping still scrolls the page. */
  protected readonly dragDelay = { touch: 250, mouse: 0 };

  private readonly injector = inject(Injector);
  private readonly heading = viewChild.required<ElementRef<HTMLElement>>('heading');
  private readonly cards = viewChildren(TaskCard);

  // Moving or deleting a card destroys the element that had focus. These two methods give
  // focus a sensible new place, so keyboard users are not sent back to the top of the page.

  /** Falls back to the heading when a filter hides the task. */
  focusTask(id: string): void {
    const focus = () => {
      const card = this.cards().find((card) => card.task().id === id);
      if (card) card.focusStatus();
      else this.focusHeading();
    };
    afterNextRender(focus, { injector: this.injector });
  }

  focusHeading(): void {
    this.heading().nativeElement.focus({ preventScroll: true });
  }

  protected drop(event: CdkDragDrop<TaskStatus, TaskStatus, Task>): void {
    const { item, container, previousContainer, currentIndex, previousIndex } = event;
    if (container === previousContainer && currentIndex === previousIndex) return;

    const task = item.data;
    const status = container.data;
    const others = this.tasks().filter((other) => other.status === status && other.id !== task.id);
    this.taskDrop.emit({ task, status, nextId: others[currentIndex]?.id });
  }
}
