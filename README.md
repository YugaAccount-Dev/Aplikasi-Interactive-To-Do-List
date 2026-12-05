# Flowday — To-do workspace

Flowday is a responsive, local-first to-do application built with React, Vite, Tailwind CSS, and JavaScript.

## Run locally

```sh
npm install
npm run dev
```

Production build and lint:

```sh
npm run build
npm run lint
npm test
```

## Current development stage

**Stage 7 of 7 — application views, accessibility, and quality checks.**

The application includes the responsive shell, desktop/mobile navigation, persisted light/dark theme preference, task and category CRUD, priorities, deadlines, versioned LocalStorage persistence, combined search/filter/sort controls, keyboard-accessible Kanban, a monthly deadline calendar, editable subtasks with completion progress, daily/weekly/monthly recurring tasks, data-driven Dashboard and Productivity statistics, Today/Upcoming/Completed task views, validated JSON import/export, quick-add keyboard shortcuts, toast notifications, and undo for task deletion. Recurring tasks create the next occurrence when completed, one period after the later of its scheduled date or completion date; existing series/date pairs are checked to prevent duplicates. Imports support the current and prior data formats. Merge mode preserves existing records, reuses same-name categories, remaps colliding IDs, and skips duplicate task IDs and recurring occurrences. Task and category data is stored only in this browser's LocalStorage and is not synchronized to other devices.

## Client demo mode

Select **Demo** in the top bar or use **Settings → Mode demo untuk calon klien** to switch between your workspace and a sample workspace. The demo has its own LocalStorage key, so edits, imports, and resets in demo mode do not replace the main workspace. Use **Reset data demo** in Settings to restore the sample tasks. Exported JSON reflects the currently active workspace.

## Project structure

```text
src/
  components/       # Shared shell, navigation, charts, forms, filters, dialogs, and task cards
  constants/        # Navigation, task priorities, categories, and colors
  context/          # Task/category state, automatic persistence, and toast notifications
  hooks/            # Theme preference and current-date hooks
  pages/            # Dashboard, task/category/Kanban/calendar pages, and staged sections
  services/         # Input validation, filtering, statistics, data transfer, recurrence, and storage
  utils/            # Local date-key and calendar interval helpers
  App.jsx           # Client-side route definitions
  index.css         # Tailwind import and responsive design tokens/components
  main.jsx          # React entry point
tests/              # Focused validation tests
```

## Planned implementation sequence

1. Project setup, shared layout, and navigation
2. Task CRUD, categories, priorities, and deadlines
3. Versioned LocalStorage persistence, validation, and state management
4. Search, filters, sorting, and Kanban
5. Calendar, subtasks, and recurring tasks
6. Statistics, import/export, and supporting interactions (implemented)
7. Responsive/accessibility review, views, tests, and optimization (implemented)

Task and category data is stored in this browser's LocalStorage; it is not synchronized across browsers or devices.
