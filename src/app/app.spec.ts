import { ComponentFixture, TestBed } from '@angular/core/testing';
import { App } from './app';
import { NAME_MAX_LENGTH } from './tasks/task-form/task-form';

/** Exercises the user flows through the real DOM, store and storage. */
describe('App', () => {
  let fixture: ComponentFixture<App>;
  let page: HTMLElement;

  beforeEach(async () => {
    localStorage.clear();
    await render();
  });

  afterEach(() => fixture.destroy());

  it('creates a task, confirms it and gets ready for the next one', async () => {
    await addTask('Buy milk', 'Semi-skimmed');

    expect(column('todo').textContent).toContain('Buy milk');
    expect(column('todo').textContent).toContain('Semi-skimmed');
    expect(column('todo').querySelector('time')).not.toBeNull();
    expect(message()).toBe('Added “Buy milk”.');
    expect(nameInput().value).toBe('');
    expect(document.activeElement).toBe(nameInput());
  });

  it.each([
    ['', 'Enter a name for the task.'],
    ['   ', 'Enter a name for the task.'],
    ['x'.repeat(NAME_MAX_LENGTH + 1), 'Use 100 characters or fewer.'],
  ])('rejects the name "%s"', async (name, error) => {
    await addTask(name);

    expect(page.querySelector('app-task-card')).toBeNull();
    expect(nameInput().getAttribute('aria-invalid')).toBe('true');
    expect(page.querySelector('#task-name-error')?.textContent?.trim()).toBe(error);
    expect(document.activeElement).toBe(nameInput());
  });

  it('moves a task to another column and keeps focus on it', async () => {
    await addTask('Buy milk');
    await changeStatus('completed');

    expect(column('todo').textContent).not.toContain('Buy milk');
    expect(column('completed').textContent).toContain('Buy milk');
    expect(message()).toBe('Moved “Buy milk” to Completed.');
    expect(statusSelect().value).toBe('completed');
    expect(document.activeElement).toBe(statusSelect());
  });

  it('deletes a task and can undo it', async () => {
    await addTask('Buy milk');
    await click('Delete');
    expect(page.querySelector('app-task-card')).toBeNull();
    expect(message()).toBe('Deleted “Buy milk”.');

    await click('Undo');
    expect(column('todo').textContent).toContain('Buy milk');
    expect(message()).toBe('Restored “Buy milk”.');
  });

  it('keeps tasks after a reload', async () => {
    await addTask('Buy milk');
    await changeStatus('in-progress');

    fixture.destroy();
    TestBed.resetTestingModule();
    await render();

    expect(column('in-progress').textContent).toContain('Buy milk');
    expect(statusSelect().value).toBe('in-progress');
  });

  async function render(): Promise<void> {
    fixture = TestBed.createComponent(App);
    page = fixture.nativeElement;
    document.body.append(page); // Focus only works on attached elements.
    await fixture.whenStable();
  }

  async function addTask(name: string, description = ''): Promise<void> {
    type(nameInput(), name);
    type(page.querySelector<HTMLTextAreaElement>('#task-description')!, description);
    await click('Add task');
  }

  function type(field: HTMLInputElement | HTMLTextAreaElement, value: string): void {
    field.value = value;
    field.dispatchEvent(new Event('input'));
  }

  async function changeStatus(status: string): Promise<void> {
    statusSelect().value = status;
    statusSelect().dispatchEvent(new Event('change'));
    await fixture.whenStable();
  }

  async function click(text: string): Promise<void> {
    const buttons = [...page.querySelectorAll('button')];
    buttons.find((button) => button.textContent?.trim() === text)!.click();
    await fixture.whenStable();
  }

  function nameInput(): HTMLInputElement {
    return page.querySelector<HTMLInputElement>('#task-name')!;
  }

  function statusSelect(): HTMLSelectElement {
    return page.querySelector<HTMLSelectElement>('app-task-card select')!;
  }

  function column(status: string): HTMLElement {
    return page.querySelector<HTMLElement>(`[aria-labelledby="column-${status}"]`)!;
  }

  function message(): string | undefined {
    return page.querySelector('[role="status"]')?.textContent?.trim();
  }
});
