import { CdkDropList } from '@angular/cdk/drag-drop';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { App } from './app';
import { NAME_MAX_LENGTH } from './tasks/task-form/task-form';

/** Exercises the user flows through the real DOM, store and storage. */
describe('App', () => {
  let fixture: ComponentFixture<App>;
  let page: HTMLElement;

  beforeEach(async () => {
    stubDialog();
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

  it('moves a dropped task to the column it was dropped in', async () => {
    await addTask('Buy milk');
    await drop({ from: 'todo', to: 'in-progress', index: 0 });

    expect(column('in-progress').textContent).toContain('Buy milk');
    expect(message()).toBe('Moved “Buy milk” to In Progress.');
  });

  it('keeps hidden tasks in place when dragging in filtered results', async () => {
    for (const name of ['Buy eggs', 'Write report', 'Buy bread', 'Buy milk']) await addTask(name);
    await search('buy');
    expect(taskNames()).toEqual(['Buy milk', 'Buy bread', 'Buy eggs']);

    await drop({ from: 'todo', to: 'todo', index: 1 });
    expect(taskNames()).toEqual(['Buy bread', 'Buy milk', 'Buy eggs']);

    await search('');
    expect(taskNames()).toEqual(['Buy bread', 'Write report', 'Buy milk', 'Buy eggs']);
  });

  it('filters by name and status and reports the result', async () => {
    await addTask('Buy milk');
    await addTask('Write report');
    await changeStatus('completed');

    await search('milk');
    expect(taskNames()).toEqual(['Buy milk']);
    expect(column('completed').textContent).toContain('No matching tasks.');
    expect(page.querySelector('app-task-filters [role="status"]')?.textContent).toBe(
      '1 of 2 tasks shown',
    );

    await search('');
    await filterStatus('completed');
    expect(taskNames()).toEqual(['Write report']);
    expect(column('todo')).toBeNull();
  });

  it('clears the filters when a task is added, so the new task is visible', async () => {
    await search('something else');
    await filterStatus('completed');
    await addTask('Buy milk');

    expect(taskNames()).toEqual(['Buy milk']);
    expect(page.querySelector<HTMLInputElement>('#task-search')!.value).toBe('');
  });

  it('moves focus to the board when a status change hides the task', async () => {
    await addTask('Buy milk');
    await filterStatus('todo');
    await changeStatus('completed');

    expect(taskNames()).toEqual([]);
    expect(document.activeElement?.id).toBe('board-heading');
  });

  it('asks before deleting and keeps the task when cancelled', async () => {
    await addTask('Buy milk');
    await click('Delete Buy milk');
    expect(page.querySelector('dialog')?.textContent).toContain('“Buy milk” will be removed');
    expect(taskNames()).toEqual(['Buy milk']);

    await click('Cancel');
    expect(page.querySelector('dialog')).toBeNull();
    expect(taskNames()).toEqual(['Buy milk']);
  });

  it('deletes a confirmed task and can undo it', async () => {
    await addTask('Buy milk');
    await click('Delete Buy milk');
    await click('Delete task');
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

  async function click(label: string): Promise<void> {
    const buttons = [...page.querySelectorAll('button')];
    buttons.find((button) => (button.ariaLabel ?? button.textContent?.trim()) === label)!.click();
    await fixture.whenStable();
  }

  async function search(text: string): Promise<void> {
    type(page.querySelector<HTMLInputElement>('#task-search')!, text);
    await fixture.whenStable();
  }

  async function filterStatus(status: string): Promise<void> {
    page.querySelector<HTMLInputElement>(`input[type="radio"][value="${status}"]`)!.click();
    await fixture.whenStable();
  }

  /** Reports a drop of the first card in a column, as the CDK does at the end of a drag. */
  async function drop(move: { from: string; to: string; index: number }): Promise<void> {
    const lists = fixture.debugElement
      .queryAll(By.directive(CdkDropList))
      .map((element) => element.injector.get(CdkDropList));
    const from = lists.find((list) => list.data === move.from)!;
    const to = lists.find((list) => list.data === move.to)!;

    to.dropped.emit({
      item: from.getSortedItems()[0],
      previousContainer: from,
      container: to,
      previousIndex: 0,
      currentIndex: move.index,
      isPointerOverContainer: true,
      distance: { x: 0, y: 0 },
      dropPoint: { x: 0, y: 0 },
      event: new MouseEvent('mouseup'),
    });
    await fixture.whenStable();
  }

  /** jsdom does not implement modal dialogs. */
  function stubDialog(): void {
    HTMLDialogElement.prototype.showModal = function () {
      this.open = true;
    };
    HTMLDialogElement.prototype.close = function (returnValue = '') {
      this.returnValue = returnValue;
      this.open = false;
      this.dispatchEvent(new Event('close'));
    };
  }

  function taskNames(): (string | undefined)[] {
    return [...page.querySelectorAll('app-task-card h4')].map((name) => name.textContent?.trim());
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
    return page.querySelector('app-toast [role="status"]')?.textContent?.trim();
  }
});
