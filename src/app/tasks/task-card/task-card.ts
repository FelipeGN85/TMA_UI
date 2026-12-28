import { DatePipe } from '@angular/common';
import { Component, ElementRef, input, output, viewChild } from '@angular/core';
import { STATUS_STYLES } from '../status-styles';
import { STATUS_LABELS, Task, TASK_STATUSES, TaskStatus } from '../task';

@Component({
  selector: 'app-task-card',
  imports: [DatePipe],
  templateUrl: './task-card.html',
})
export class TaskCard {
  readonly task = input.required<Task>();
  readonly statusChange = output<TaskStatus>();
  readonly remove = output<void>();

  protected readonly statuses = TASK_STATUSES;
  protected readonly labels = STATUS_LABELS;
  protected readonly styles = STATUS_STYLES;

  private readonly statusSelect = viewChild.required<ElementRef<HTMLSelectElement>>('statusSelect');

  focusStatus(): void {
    this.statusSelect().nativeElement.focus();
  }

  protected changeStatus(): void {
    this.statusChange.emit(this.statusSelect().nativeElement.value as TaskStatus);
  }
}
