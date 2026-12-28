import { Component, computed, input } from '@angular/core';
import { Task } from '../task';

@Component({
  selector: 'app-task-progress',
  templateUrl: './task-progress.html',
})
export class TaskProgress {
  readonly tasks = input.required<readonly Task[]>();

  protected readonly completed = computed(
    () => this.tasks().filter((task) => task.status === 'completed').length,
  );
  protected readonly percentLeft = computed(() => {
    const total = this.tasks().length;
    return total ? 100 - (this.completed() / total) * 100 : 100;
  });
}
