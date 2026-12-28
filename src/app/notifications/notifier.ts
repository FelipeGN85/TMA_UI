import { Injectable, signal } from '@angular/core';

export interface Notification {
  readonly message: string;
  readonly undo?: () => void;
}

export const AUTO_DISMISS_MS = 5000;

/** Holds the latest notification; a new one replaces the previous one. */
@Injectable({ providedIn: 'root' })
export class Notifier {
  private readonly _current = signal<Notification | null>(null);
  private timer?: ReturnType<typeof setTimeout>;

  readonly current = this._current.asReadonly();

  /** Messages offering undo stay until dismissed, so nobody has to race a timer. */
  show(message: string, undo?: () => void): void {
    clearTimeout(this.timer);
    this._current.set({ message, undo });
    if (!undo) {
      this.timer = setTimeout(() => this.dismiss(), AUTO_DISMISS_MS);
    }
  }

  dismiss(): void {
    clearTimeout(this.timer);
    this._current.set(null);
  }
}
