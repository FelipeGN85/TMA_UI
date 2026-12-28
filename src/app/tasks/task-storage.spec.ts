import { Task } from './task';
import { STORAGE_KEY, TaskStorage } from './task-storage';

const task: Task = {
  id: '1',
  name: 'Write tests',
  description: '',
  status: 'todo',
  createdAt: '2026-01-01T10:00:00.000Z',
};

describe('TaskStorage', () => {
  const storage = new TaskStorage();

  beforeEach(() => localStorage.clear());
  afterEach(() => vi.restoreAllMocks());

  it('loads what it saved', () => {
    expect(storage.save([task])).toBe(true);
    expect(storage.load()).toEqual([task]);
  });

  it.each([
    ['nothing stored', null],
    ['malformed JSON', '{oops'],
    ['something other than a list', '{"id":"1"}'],
  ])('starts empty with %s', (_, stored) => {
    if (stored !== null) localStorage.setItem(STORAGE_KEY, stored);
    expect(storage.load()).toEqual([]);
  });

  it('drops invalid entries and keeps valid ones', () => {
    const invalid = [
      null,
      { ...task, status: 'archived' },
      { ...task, createdAt: 'yesterday' },
      { ...task, name: undefined },
    ];
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...invalid, task]));
    expect(storage.load()).toEqual([task]);
  });

  it('reports a refused write instead of throwing', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Full', 'QuotaExceededError');
    });
    expect(storage.save([task])).toBe(false);
  });
});
