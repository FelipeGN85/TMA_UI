import { Component, ElementRef, inject, output, signal, viewChild } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { NewTask } from '../task';

export const NAME_MAX_LENGTH = 100;
export const DESCRIPTION_MAX_LENGTH = 500;

@Component({
  selector: 'app-task-form',
  imports: [ReactiveFormsModule],
  templateUrl: './task-form.html',
})
export class TaskForm {
  readonly create = output<NewTask>();

  protected readonly nameMaxLength = NAME_MAX_LENGTH;
  protected readonly descriptionMaxLength = DESCRIPTION_MAX_LENGTH;

  /** Errors wait for a submit attempt, so tabbing through an empty form stays quiet. */
  protected readonly submitted = signal(false);

  protected readonly form = inject(NonNullableFormBuilder).group({
    // The pattern rejects names made only of whitespace, which `required` lets through.
    name: [
      '',
      [Validators.required, Validators.pattern(/\S/), Validators.maxLength(NAME_MAX_LENGTH)],
    ],
    description: ['', Validators.maxLength(DESCRIPTION_MAX_LENGTH)],
  });

  private readonly nameInput = viewChild.required<ElementRef<HTMLInputElement>>('nameInput');
  private readonly descriptionInput =
    viewChild.required<ElementRef<HTMLTextAreaElement>>('descriptionInput');

  protected submit(): void {
    if (this.form.invalid) {
      this.submitted.set(true);
      const firstInvalid = this.form.controls.name.invalid ? this.nameInput : this.descriptionInput;
      firstInvalid().nativeElement.focus();
      return;
    }

    this.create.emit(this.form.getRawValue());
    this.form.reset();
    this.submitted.set(false);
    this.nameInput().nativeElement.focus();
  }
}
