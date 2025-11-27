# Research Journal Management System

A comprehensive web application for managing research journal entries with full CRUD operations, search, filtering, bulk actions, and API access for custom integrations.

## Overview

This application helps researchers, academics, and real estate agents (or any professionals) organize, track, and manage their journal entries and publications. Features include:

- **Dashboard**: View all journal entries with statistics
- **CRUD Operations**: Create, read, update, and delete entries
- **Search & Filter**: Full-text search across titles, authors, and abstracts
- **Status Tracking**: Draft, Submitted, Published, Archived statuses
- **Tag Management**: Categorize entries with tags
- **Bulk Actions**: Delete, add tags, and export multiple entries
- **Import/Export**: JSON import and CSV export functionality
- **API Access**: RESTful API endpoints for external integrations
- **Dark/Light Mode**: Theme toggle for user preference

## Technology Stack

- **Frontend**: React + TypeScript with Vite
- **UI Components**: Shadcn/UI + Tailwind CSS
- **Backend**: Express.js
- **Data Storage**: In-memory storage (MemStorage)
- **State Management**: TanStack Query (React Query)
- **Routing**: Wouter

## Project Structure

```
├── client/
│   ├── src/
│   │   ├── components/    # UI components
│   │   │   ├── ui/        # Shadcn components
│   │   │   ├── app-sidebar.tsx
│   │   │   ├── entry-card.tsx
│   │   │   ├── entry-form-modal.tsx
│   │   │   ├── entry-view-modal.tsx
│   │   │   ├── confirm-delete-modal.tsx
│   │   │   ├── bulk-actions-bar.tsx
│   │   │   ├── import-json-modal.tsx
│   │   │   ├── stats-cards.tsx
│   │   │   ├── empty-state.tsx
│   │   │   ├── theme-provider.tsx
│   │   │   └── theme-toggle.tsx
│   │   ├── pages/
│   │   │   ├── dashboard.tsx
│   │   │   ├── api-docs.tsx
│   │   │   └── not-found.tsx
│   │   ├── lib/
│   │   │   ├── queryClient.ts
│   │   │   ├── utils.ts
│   │   │   ├── csv-export.ts
│   │   │   └── json-import.ts
│   │   ├── hooks/
│   │   │   └── use-toast.ts
│   │   ├── App.tsx
│   │   └── main.tsx
├── server/
│   ├── routes.ts          # API endpoints
│   ├── storage.ts         # In-memory data storage
│   └── index.ts
├── shared/
│   └── schema.ts          # Data models & types
└── design_guidelines.md   # UI design reference
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/journals | Get all journal entries |
| GET | /api/journals/:id | Get single journal entry |
| POST | /api/journals | Create new journal entry |
| PATCH | /api/journals/:id | Update journal entry |
| DELETE | /api/journals/:id | Delete journal entry |

## Data Model

```typescript
{
  id: string,           // UUID
  title: string,        // Required
  authors: string[],    // Array of author names
  abstract: string | null,
  tags: string[],       // Array of tags
  status: "draft" | "submitted" | "published" | "archived",
  notes: string | null,
  createdAt: number,    // Timestamp in ms
  updatedAt: number     // Timestamp in ms
}
```

## User Preferences

- Theme: Light/Dark mode toggle (persisted in localStorage)
- Default sort: Newest first

## Development

The application runs with `npm run dev` which starts both:
- Express backend server
- Vite frontend dev server

Frontend is served on port 5000.

## Recent Changes

- Initial implementation of Research Journal Management System
- Dashboard with stats cards and entry grid
- Full CRUD operations with modals
- Search and filtering by status/tags
- Import JSON / Export CSV functionality
- API Documentation page
- Dark/Light mode support
