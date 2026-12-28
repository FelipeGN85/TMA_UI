import { ApplicationRef, inject, Injectable } from '@angular/core';

/**
 * Animates cards between their positions before and after a state change, using the
 * browser's View Transitions API. The animations themselves are defined in styles.css.
 */
@Injectable({ providedIn: 'root' })
export class ChangeAnimator {
  private readonly app = inject(ApplicationRef);

  /** Without browser support, or when the user prefers less motion, the change just happens. */
  run(change: () => void): void {
    if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      change();
      return;
    }

    const transition = document.startViewTransition(() => {
      change();
      this.app.tick(); // The browser needs the updated DOM by the end of this callback.
    });
    // Rejects when the animation is skipped, for example by a newer one. The change still applies.
    transition.ready.catch(() => {});
  }
}
