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

  it('changes the status of one task only', () => {
    store.move(middle, 'completed');
    expect(store.tasks()).toHaveLength(3);
    expect(store.tasks()).toEqual(
      expect.arrayContaining([newer, older, { ...middle, status: 'completed' }]),
    );
  });

  it.each([
    [0, ['older', 'newer', 'middle']],
    [1, ['newer', 'older', 'middle']],
    [2, ['newer', 'middle', 'older']],
  ])('moves a task to position %i in its column', (index, expected) => {
    store.move(older, 'todo', index);
    expect(store.tasks().map((task) => task.id)).toEqual(expected);
  });

  it('counts positions within the target column, not the whole list', () => {
    store.move(older, 'completed');
    store.move(newer, 'completed', 1);

    const completed = store.tasks().filter((task) => task.status === 'completed');
    expect(completed.map((task) => task.id)).toEqual(['older', 'newer']);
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
