import { AUTO_DISMISS_MS, Notifier } from './notifier';

describe('Notifier', () => {
  let notifier: Notifier;

  beforeEach(() => {
    vi.useFakeTimers();
    notifier = new Notifier();
  });
  afterEach(() => vi.useRealTimers());

  it('dismisses a plain message after a delay', () => {
    notifier.show('Added');
    vi.advanceTimersByTime(AUTO_DISMISS_MS);
    expect(notifier.current()).toBeNull();
  });

  it('keeps an undo message, even when an earlier timer was running', () => {
    notifier.show('Added');
    notifier.show('Deleted', () => {});
    vi.advanceTimersByTime(AUTO_DISMISS_MS * 2);
    expect(notifier.current()?.message).toBe('Deleted');
  });
});
