import { Component, input, model } from '@angular/core';
import { StatusFilter } from '../filter-tasks';
import { STATUS_LABELS, TASK_STATUSES } from '../task';

@Component({
  selector: 'app-task-filters',
  templateUrl: './task-filters.html',
})
export class TaskFilters {
  readonly query = model.required<string>();
  readonly status = model.required<StatusFilter>();
  /** For example "2 of 5 tasks shown"; empty when nothing is filtered. */
  readonly summary = input.required<string>();

  protected readonly options: readonly { value: StatusFilter; label: string }[] = [
    { value: 'all', label: 'All' },
    ...TASK_STATUSES.map((value) => ({ value, label: STATUS_LABELS[value] })),
  ];
}
