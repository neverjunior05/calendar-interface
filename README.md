# Google Calendar-Style Scheduler

A React, Vite, and Tailwind CSS calendar interface inspired by Google Calendar. It includes month, week, and day views, color-coded event categories, sample events, today indicators, and drag-to-create scheduling.

## Features

- Month, week, and day calendar views
- Previous, Today, and Next navigation
- Pre-populated sample events based on the current date
- Color categories for Work, Personal, Focus, and Travel
- Today highlight in month, week, and day views
- Current-time indicator in week and day timeline views
- Drag-to-create events in week and day views
- Click-to-add events in month view
- Responsive layout with a sidebar on larger screens

## Getting Started

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Build for production:

```bash
npm run build
```

## Usage

- Use the Month, Week, and Day buttons to switch calendar views.
- Use Prev, Today, and Next to move through dates.
- Select a category from the sidebar or category buttons before creating an event.
- In week or day view, drag down on an empty time column to create a new event.
- In month view, click Add on a date to create a sample event for that day.

## Project Structure

- `src/App.tsx` contains the calendar application UI and interaction logic.
- `src/main.tsx` mounts the React app.
- `src/index.css` imports Tailwind CSS.

## Tech Stack

- React
- Vite
- TypeScript
- Tailwind CSS v4