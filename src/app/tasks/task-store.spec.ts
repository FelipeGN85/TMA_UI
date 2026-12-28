import { TestBed } from '@angular/core/testing';
import { Task } from './task';
import { TaskStorage } from './task-storage';
import { TaskStore } from './task-store';

const older: Task = {
  id: 'older',
  name: 'Older',
  description: '',
  status: 'todo',
  createdAt: '2026-01-01T10:00:00.000Z',
};
const middle: Task = { ...older, id: 'middle', createdAt: '2026-01-02T10:00:00.000Z' };
const newer: Task = { ...older, id: 'newer', createdAt: '2026-01-03T10:00:00.000Z' };

describe('TaskStore', () => {
  const save = vi.fn<TaskStorage['save']>();
  let store: TaskStore;

  beforeEach(() => {
    save.mockReset().mockReturnValue(true);
    TestBed.configureTestingModule({
      providers: [{ provide: TaskStorage, useValue: { load: () => [newer, middle, older], save } }],
    });
    store = TestBed.inject(TaskStore);
  });

  it('starts with the stored tasks', () => {
    expect(store.tasks()).toEqual([newer, middle, older]);
  });

  it('adds a trimmed Todo task at the top and saves it', () => {
    store.add({ name: '  Ship it ', description: ' Soon ' });

    expect(store.tasks()).toHaveLength(4);
    expect(store.tasks()[0]).toMatchObject({
      name: 'Ship it',
      description: 'Soon',
      status: 'todo',
    });
    expect(save).toHaveBeenLastCalledWith(store.tasks());
  });

  it('changes the status of one task and puts it first', () => {
    store.setStatus(middle, 'completed');
    expect(store.tasks()).toEqual([{ ...middle, status: 'completed' }, newer, older]);
  });

  it.each([
    ['newer', ['older', 'newer', 'middle']],
    ['middle', ['newer', 'older', 'middle']],
    [undefined, ['newer', 'middle', 'older']],
  ])('moves a task directly above %s', (nextId, expected) => {
    store.move(older, 'todo', nextId);
    expect(store.tasks().map((task) => task.id)).toEqual(expected);
  });

  it('restores a removed task to its original position', () => {
    store.remove('middle');
    expect(store.tasks()).toEqual([newer, older]);

    store.restore(middle, 1);
    expect(store.tasks()).toEqual([newer, middle, older]);
  });

  it('flags a failed save until one succeeds', () => {
    save.mockReturnValueOnce(false);
    store.remove('older');
    expect(store.saveFailed()).toBe(true);

    store.remove('newer');
    expect(store.saveFailed()).toBe(false);
  });
});
