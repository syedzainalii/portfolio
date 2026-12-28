# Daymark To-do List and Habit Tracker

This document explains the files created for the Daymark productivity feature, how they work, and how data moves between pages.

## Overview

Daymark is a standalone productivity area inside the portfolio project. It contains three pages:

- **Overview:** `/project/daymark/overview`
- **To-do List:** `/project/daymark/todo`
- **Habit Tracker:** `/project/daymark/habit`

The original `/project/daymark` route opens the overview page so existing project links continue to work.

The feature includes:

- A responsive vertical navigation bar
- Shared task and habit data
- Browser local-storage persistence
- Task completion and deletion
- Habit completion and streak updates
- Category filtering
- Progress calculations
- Light and dark theme styling

## Files

### `app/project/[slug]/TaskHabitContext.jsx`

This file contains the shared state provider used by all three Daymark pages.

It creates a React context so components do not need to pass tasks and habits through many properties. It also keeps task and habit data available when navigating between pages.

#### Starter data

The file defines starter tasks and starter habits:

- `starterTasks` provides the initial to-do list.
- `starterHabits` provides the initial habit list.

#### State

The provider maintains:

- `tasks`: The complete to-do list
- `habits`: The complete habit list
- `loaded`: Prevents browser storage from being written before saved data has loaded

#### Functions

- `toggleTask(id)`
  - Finds a task by ID.
  - Changes `done` to `true` or `false`.
  - Updates the task completion count and progress automatically.

- `addTask(title, category)`
  - Removes extra whitespace.
  - Ignores an empty task title.
  - Creates a task with a unique ID, category, time, and incomplete status.

- `deleteTask(id)`
  - Removes a task from the task array.

- `toggleHabit(id)`
  - Changes a habit's completed state.
  - Adds one to its streak when completed.
  - Removes one from its streak, down to zero, when unchecked.

- `addHabit(name)`
  - Removes extra whitespace.
  - Ignores an empty habit name.
  - Creates a habit with a unique ID and a zero-day streak.

- `deleteHabit(id)`
  - Removes a habit from the habit array.

- `useTaskHabit()`
  - Retrieves the shared Daymark context.
  - Throws an error if a component uses it outside `TaskHabitProvider`.

#### Local storage

Saved values use these browser storage keys:

- `daymark-tasks`
- `daymark-habits`

On first load, the provider reads both values from `localStorage`. Valid arrays replace the starter data.

Whenever tasks or habits change after loading, the provider writes the updated arrays back to local storage. This preserves changes when the page is refreshed or reopened.

### `app/project/[slug]/TaskHabitDashboard.jsx`

This is the main user-interface component for the Daymark feature.

It accepts a `view` property:

- `"overview"`
- `"todo"`
- `"habit"`

The default view is `"overview"`.

#### Shared UI

The component contains:

- A fixed vertical sidebar
- The Daymark logo and name
- Links to Overview, To-do List, and Habit Tracker
- Active-link styling based on the current `view`
- Responsive mobile sidebar width
- A task-progress summary in the sidebar
- Light and dark theme classes

#### Overview view

The overview view combines summaries from both features:

- Task completion metric
- Habit completion metric
- Focus score based on task progress
- Today's task preview
- Habit preview
- Overall task progress panel
- Links to the detailed task and habit pages

#### To-do view

The to-do view provides a focused task page:

- Completed task count
- Add-task button and form
- Task title input
- Category filters:
  - All
  - Work
  - Personal
  - Wellness
- Task completion controls
- Task deletion controls

The `visibleTasks` value is calculated with `useMemo`. It returns every task when `All` is selected, or only tasks matching the selected category.

The `submitTask` function:

1. Prevents the form from refreshing the page.
2. Checks that the title is not empty.
3. Adds the task to shared state.
4. Clears the input.
5. Hides the add-task form.

#### Habit view

The habit view provides a focused habit page:

- Daily completed-habit count
- Add-habit button and form
- Habit-name input
- Habit completion controls
- Habit deletion controls
- Overall habit completion percentage
- A streak indicator for each habit

The `submitHabitForm` function:

1. Prevents the form from refreshing the page.
2. Checks that the habit name is not empty.
3. Adds the habit to shared state.
4. Clears the input.
5. Hides the add-habit form.

#### Helper components

`MetricCard`

Displays a small overview card containing:

- A label
- A value
- A progress percentage
- A themed background color

`TaskList`

Displays tasks and their controls.

It supports a `compact` mode used by the overview page. In compact mode, category and delete controls are omitted.

`HabitList`

Displays habit icons, names, streaks, and completion controls.

It supports a `compact` mode used by the overview page. In compact mode, the delete button is omitted.

### `app/project/[slug]/layout.jsx`

This layout wraps every route beneath `/project/[slug]`, including the nested Daymark routes.

It renders `TaskHabitProvider` around the page content so task and habit state is shared by the overview, to-do, and habit pages.

For routes other than Daymark, the provider still exists but does not alter their behavior.

### `app/project/[slug]/overview/page.js`

Renders the reusable `TaskHabitDashboard` component with:

```jsx
<TaskHabitDashboard view="overview" />
```

### `app/project/[slug]/todo/page.js`

Renders the reusable `TaskHabitDashboard` component with:

```jsx
<TaskHabitDashboard view="todo" />
```

### `app/project/[slug]/habit/page.js`

Renders the reusable `TaskHabitDashboard` component with:

```jsx
<TaskHabitDashboard view="habit" />
```

### `app/project/[slug]/ProjectDetailClient.jsx`

This file determines how a project detail page appears.

When the project slug is `daymark`, it renders `TaskHabitDashboard` instead of the normal project information layout.

This makes `/project/daymark` open the overview view.

### `app/Components/SiteShell.jsx`

This file controls the portfolio-wide page shell.

The Daymark routes are recognized as standalone project pages:

- `/project/daymark`
- Any URL beginning with `/project/daymark/`

For those routes, the normal portfolio navbar and footer are hidden so the Daymark vertical sidebar can occupy the full screen.

## Data flow

The following flow describes how data moves through the feature:

1. `layout.jsx` creates `TaskHabitProvider`.
2. A page component chooses an overview, todo, or habit view.
3. `TaskHabitDashboard` reads tasks and habits from `useTaskHabit()`.
4. A user action calls a provider function such as `toggleTask`, `addHabit`, or `deleteTask`.
5. React updates the provider state.
6. Every Daymark page using the provider receives the updated values.
7. `useEffect` saves the updated arrays to local storage.

## Routes

| Route | Purpose |
| --- | --- |
| `/project/daymark` | Opens the overview |
| `/project/daymark/overview` | Opens the overview |
| `/project/daymark/todo` | Opens the to-do list |
| `/project/daymark/habit` | Opens the habit tracker |

## Progress calculations

### Task progress

```text
completed task count / total task count * 100
```

The result is rounded to a whole number.

### Habit progress

```text
completed habit count / total habit count * 100
```

The result is rounded to a whole number.

If a list is empty, the progress is `0` to avoid division by zero.

## Responsive behavior

- The sidebar is 76 pixels wide on small screens.
- It expands to 220 pixels on larger screens.
- Sidebar labels are hidden on small screens and shown on larger screens.
- Task and habit cards stack or expand using Tailwind responsive grid classes.
- The overview switches to a two-column layout on extra-large screens.

## Dependencies

The feature uses:

- React state and context
- Next.js routing and `Link`
- Lucide React icons
- Tailwind CSS utility classes
- Browser `localStorage`
