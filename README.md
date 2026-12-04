# Study Planner

A modern, responsive Study Planner web application built with React, TypeScript, and Tailwind CSS to help students manage daily study tasks and track academic progress.

## Features

- **Add Tasks**: Create study tasks with a title, subject, due date, and priority (`High`, `Medium`, `Low`).
- **View & Organize**: Filter by status (`All`, `Pending`, `Completed`), filter by subject or priority, search by title or subject, and sort by due date, priority, or newest.
- **Update & Complete**: Edit existing task details and toggle completion status directly from the task list.
- **Delete with Undo**: Remove unwanted tasks with an undo notification, or clear all completed tasks at once.
- **Progress Dashboard**: Track total tasks, completed tasks, pending tasks, and overall completion percentage.
- **Local Storage Persistence**: All tasks are saved automatically in the browser's `localStorage` (`study_planner_tasks_v1`) so data persists across page refreshes.

## Running Locally

### Prerequisites

- Node.js 18+ and npm

### Setup & Start

1. Install dependencies:

```bash
npm install
```

2. Start the development server (runs on port 3000):

```bash
npm run dev
```

3. Open your browser to `http://localhost:3000`.

### Build for Production

```bash
npm run build
npm run preview
```
