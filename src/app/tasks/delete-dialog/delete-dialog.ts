import { afterNextRender, Component, ElementRef, input, output, viewChild } from '@angular/core';
import { Task } from '../task';

/**
 * Asks before deleting. Opens as soon as it is rendered. The native modal dialog keeps focus
 * inside, closes on Escape and returns focus to the button that opened it.
 */
@Component({
  selector: 'app-delete-dialog',
  templateUrl: './delete-dialog.html',
})
export class DeleteDialog {
  readonly task = input.required<Task>();
  /** Emits true when the user confirmed, false when they cancelled. */
  readonly closed = output<boolean>();

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  constructor() {
    afterNextRender(() => this.dialog().nativeElement.showModal());
  }
}
