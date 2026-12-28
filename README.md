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
  notifications/         the message shown after each action
  tasks/
    task.ts              types and status labels
    task-store.ts        state and the operations on it
    task-storage.ts      reads and writes localStorage
    task-form/           create a task
    task-board/          the three status columns
    task-card/           one task
```

Data flows one way. `App` reads tasks from the store and passes them down; the form, board and cards emit events and know nothing about the store.

## Decisions

**Signals in a service for state.** The app has one list and four operations on it. A service with a private writable signal and public read-only signals gives a single source of truth without extra dependencies. NgRx would be worth its extra code with many features sharing state or complex async flows.

**Storage in its own class.** `TaskStorage` is the only code that touches `localStorage`. It discards malformed data on load and reports failed writes, which the app shows as a warning. A backend would replace this class; the store would also need loading and error states, because requests are asynchronous.

**Undo instead of a delete confirmation.** Deleting takes one step and is still reversible. The undo message stays until it is dismissed or replaced by the next message.

**A select instead of drag and drop.** It works the same with mouse, touch, keyboard and screen readers, and needs no library.

**Keyboard focus is managed.** Moving or deleting a card removes the focused element from the page, so the board moves focus to the card's new position or to the board heading.

## Tests

- `app.spec.ts` covers the user flows through the real DOM, store and storage.
- `task-store.spec.ts`, `task-storage.spec.ts` and `notifier.spec.ts` cover rules and edge cases that are awkward to reach through the UI, such as corrupt data, failed writes and timers.

## Known limits

- Two open tabs do not sync; the last one to save wins.
- Task names and descriptions cannot be edited after creation.
