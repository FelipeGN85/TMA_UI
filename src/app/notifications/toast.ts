import { Component, inject } from '@angular/core';
import { Notifier } from './notifier';

@Component({
  selector: 'app-toast',
  templateUrl: './toast.html',
})
export class Toast {
  protected readonly notifier = inject(Notifier);
}
