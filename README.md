# Task Manager

A small task manager built with Angular, TypeScript and Tailwind CSS. Tasks are kept in the browser's `localStorage`; there is no backend.

## Run it

Requires Node 22.22.3 or later in the 22.x line (`nvm use` picks the version in `.nvmrc`).

```bash
npm install
npm start                    # http://localhost:4200
npm test -- --watch=false    # run the tests once
npm run build
```

## Structure

```
src/app/
  app.ts                 connects the components to the store, triggers notifications
  change-animator.ts     animates cards when tasks are added, moved or deleted
  notifications/         the message shown after each action
  tasks/
    task.ts              types and status labels
    task-store.ts        state and the operations on it
    task-storage.ts      reads and writes localStorage
    filter-tasks.ts      the search and status filter rule
    task-form/           create a task
    task-filters/        search box and status filter
    delete-dialog/       asks before a task is deleted
    task-progress/       how many tasks are completed
    task-board/          the three status columns, with drag and drop
    task-card/           one task
```

Data flows one way. `App` reads tasks from the store and passes them down; the form, board and cards emit events and know nothing about the store.

## Decisions

**Signals in a service for state.** The app has one list and a few operations on it. A service with a private writable signal and public read-only signals gives a single source of truth without extra dependencies. NgRx would be worth its extra code with many features sharing state or complex async flows.

**Storage in its own class.** `TaskStorage` is the only code that touches `localStorage`. It discards malformed data on load and reports failed writes, which the app shows as a warning. A backend would replace this class; the store would also need loading and error states, because requests are asynchronous.

**Filtered tasks are computed, never stored.** `App` holds the search text and status as signals and derives the visible tasks from the store. A drop is saved as "above this task" rather than as a position number, so dragging in filtered results leaves hidden tasks where they were. Adding a task clears the filters, so the new task is always visible.

**Delete asks first and can be undone.** The confirmation is a native modal `<dialog>`, so the browser keeps focus inside, closes it on Escape and returns focus afterwards. Undo stays available until its message is dismissed or replaced.

**Drag and drop, plus a select.** Dragging uses the Angular CDK, which handles pointer input, sorting and scrolling. Every card also has a status select, because dragging does not work with a keyboard or screen reader. On touch screens a card is picked up by press and hold, so swiping still scrolls the page.

**Animations from the browser.** Cards glide, appear and disappear through the View Transitions API, defined in `styles.css`. No animation library is needed. Browsers without support make the same changes instantly, and so do all browsers when the user prefers reduced motion.

**Keyboard focus is managed.** Changing a status or deleting a card removes the focused element from the page, so focus moves to the card's new position or to the board heading.

## Tests

- `app.spec.ts` covers the user flows through the real DOM, store and storage.
- `filter-tasks.spec.ts` covers the filter rule: case, spaces, and name and status combined.
- `task-store.spec.ts`, `task-storage.spec.ts` and `notifier.spec.ts` cover rules and edge cases that are awkward to reach through the UI, such as corrupt data, failed writes and timers.

## Known limits

- Two open tabs do not sync; the last one to save wins.
- Task names and descriptions cannot be edited after creation.
