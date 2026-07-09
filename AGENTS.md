# Agent Guidelines for Mini Todo App

- Think before coding.
- State assumptions explicitly.
- Ask for clarification instead of guessing.
- Make surgical changes only.
- Preserve existing coding style.
- Write the minimum required code.
- Avoid unnecessary abstractions.

## Tech Stack
- **Framework:** Next.js (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **UI Components:** shadcn/ui (built on Radix UI)
- **Animations:** Framer Motion (for polished, cutting-edge micro-interactions)
- **State Management:** Zustand (lightweight, perfect for local storage sync)
- **Storage:** Local Storage (`zustand/middleware/persist`)
- **Offline / Mobile:** PWA (Progressive Web App) via Serwist (`@serwist/next`) for offline caching and home screen installation

## Architecture & Goals
- The app manages tasks across three time horizons: **Short (Daily)**, **Medium (Weekly)**, and **Long-term**.
- Data strictly lives on the user's device via `localStorage`, ensuring privacy and instant load times.
- The app is a Progressive Web App (PWA), meaning it caches assets offline and can be installed to the user's mobile home screen.
- The UI should feel snappy, modern, and accessible, leveraging `shadcn/ui` for high-quality baseline components.

## Development Rules
1. **App Router Conventions:** Default to React Server Components (RSC). Use the `"use client"` directive only at the leaves of the component tree (where state, hooks, or interactivity are required).
2. **Component Library:** Before building custom UI from scratch, check if a `shadcn/ui` component exists (e.g., Dialog, Card, Input, Button) and use its CLI to add it.
3. **State Management:** Keep global state in Zustand to easily persist the task list to `localStorage` and share it across the Daily, Weekly, and Long-term views.
4. **Typing:** Maintain strict TypeScript definitions for the core `Task` model (e.g., `id`, `title`, `horizon`, `completedAt`, `createdAt`).
5. **Aesthetics:** Use a modern color palette, clean typography, subtle borders, and smooth Framer Motion layout animations when tasks are added, completed, or moved.
