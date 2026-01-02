## Packages
dexie | IndexedDB wrapper for offline storage
dexie-react-hooks | React hooks for Dexie
recharts | Charts for dashboard visualization
date-fns | Date manipulation and formatting
framer-motion | Smooth animations and transitions
clsx | Utility for constructing className strings conditionally
tailwind-merge | Utility to merge Tailwind classes

## Notes
Tailwind Config - extend fontFamily:
fontFamily: {
  display: ["var(--font-display)"],
  body: ["var(--font-body)"],
}

Offline-First Architecture:
- Using Dexie.js for all data storage (transactions, budgets).
- API routes are defined but NOT used for data persistence in this specific offline version.
- App must function completely without network.
