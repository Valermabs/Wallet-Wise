# Replit.md

## Overview

This is an offline-first personal finance tracking application built with React and Express. The app allows users to manage transactions, budgets, and bill reminders with all data stored locally using IndexedDB (via Dexie.js). While a PostgreSQL backend is configured, the primary data persistence happens client-side for offline capability.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack React Query for server state, Dexie React Hooks for local data
- **Styling**: Tailwind CSS with shadcn/ui component library (New York style)
- **Animations**: Framer Motion for smooth UI transitions
- **Charts**: Recharts for dashboard visualizations

### Offline-First Data Layer
- **Primary Storage**: Dexie.js (IndexedDB wrapper) for all transactions, budgets, and bills
- **Data Models**: Transaction (income/expense/savings), Budget (category limits), Bill (reminders)
- **Rationale**: App must function completely without network connectivity. The backend routes exist for potential future sync capabilities but are not used for primary data persistence.

### Backend Architecture
- **Runtime**: Node.js with Express
- **Build Tool**: Vite for frontend, esbuild for server bundling
- **Database**: PostgreSQL with Drizzle ORM (configured but secondary to IndexedDB)
- **API Design**: RESTful endpoints defined in `shared/routes.ts` using Zod for validation

### Project Structure
```
client/           # React frontend application
  src/
    components/   # UI components including shadcn/ui
    hooks/        # Custom hooks (use-finance.ts for data operations)
    lib/          # Database setup (Dexie), utilities
    pages/        # Route pages (Home, Transactions, Budgets, Bills, Settings)
server/           # Express backend
shared/           # Shared types, schemas, and route definitions
```

### Build Configuration
- TypeScript with strict mode enabled
- Path aliases: `@/` for client source, `@shared/` for shared code
- Vite handles frontend bundling with HMR support
- esbuild bundles server with selected dependencies for faster cold starts

## External Dependencies

### Database
- **PostgreSQL**: Connected via `DATABASE_URL` environment variable
- **Drizzle ORM**: Schema defined in `shared/schema.ts` with transactions and budgets tables
- **Drizzle Kit**: Database migrations stored in `./migrations`

### Client-Side Storage
- **Dexie.js**: IndexedDB wrapper with three tables: transactions, budgets, bills
- Data persists locally in the browser with no network requirements

### UI Framework
- **shadcn/ui**: Pre-configured with New York style, neutral base color
- **Radix UI Primitives**: Underlying accessible component primitives
- **Tailwind CSS**: Utility-first styling with custom CSS variables for theming

### Key Libraries
- `date-fns`: Date manipulation and formatting
- `react-hook-form` with `zod`: Form handling and validation
- `wouter`: Lightweight React router
- `recharts`: Dashboard chart visualizations
- `framer-motion`: Animation library