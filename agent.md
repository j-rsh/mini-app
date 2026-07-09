# Developer Agent Guide: Task Horizon PWA

Welcome to **Task Horizon**! This guide outlines the tech stack, structural guidelines, and instructions for maintaining and extending this offline-ready Next.js mini todo application.

## 🛠 Tech Stack

- **Framework:** Next.js 16 (App Router)
- **Bundler:** Webpack (opt-ed in via `--webpack` inside `package.json` to support Service Worker compilation)
- **Styling:** Tailwind CSS v4 + `shadcn/ui` components
- **PWA/Service Worker:** Serwist (`@serwist/next`, `@serwist/sw`, `serwist`)
- **State Management:** Zustand with `persist` middleware (local storage hydration)
- **Animations:** Framer Motion (micro-interactions and layout transitions)
- **Icons:** Lucide React

---

## 📁 Architecture & Directory Structure

```
├── public/
│   ├── icon.svg             # Primary vector app icon
│   └── icon-maskable.svg    # Maskable variant for mobile adaptive icons
├── src/
│   ├── app/
│   │   ├── layout.tsx       # Set up PWA viewports, dark theme, and font variables
│   │   ├── page.tsx         # Main interactive dashboard (short/medium/long horizons)
│   │   ├── manifest.ts      # Web App Manifest generating routine
│   │   ├── sw.ts            # Serwist Service Worker with caching strategy
│   │   └── globals.css      # Tailwind v4 standard definitions + shadcn variables
│   ├── components/
│   │   ├── ui/              # shadcn/ui generic primitives (button, checkbox, input, tabs, etc.)
│   │   └── todo/            # Domain-specific components (TaskForm, TaskItem, TaskStats)
│   └── store/
│       └── useTaskStore.ts  # Zustand store with browser local-storage syncing
```

---

## 🔄 Core Mechanics

### 1. Progressive Web App (PWA) Offline-first
The app is fully offline-ready. We use **Serwist** to generate a custom service worker (`public/sw.js`) during the build process:
- **Service Worker Location:** `src/app/sw.ts`
- **Cache Strategy:** Stale-While-Revalidate (`defaultCache`) ensures that code assets are instantly served from the device's storage and validated/updated in the background.
- **Next.js Bundler Wrapper:** Because Serwist requires Webpack hooks, we wrap Next.js configuration in `next.config.ts` and run builds with `--webpack`.

### 2. State & Persistence (Three Horizons)
The state layer strictly targets device persistence using Zustand's `persist` middleware:
- **Tasks Categories:** `short` (Daily / Short-term), `medium` (Weekly / Medium-term), and `long` (Long-term focus goals).
- **Hydration Safe-guard:** Next.js server-side rendering can mismatch if local storage state is rendered prematurely. In `src/app/page.tsx`, we safeguard using an `isClient && hydrated` check to display a loading state until the store successfully hydrates on the client.

---

## ⚙️ Development & Scripts

Use the following commands inside the terminal to run, test, and build the application:

### Run Development Server
```bash
pnpm dev
```

### Build for Production
```bash
pnpm build
```

### Start Production Build Locally
```bash
pnpm start
```

---

## 💅 UX & UI Guidelines

1. **Focus on Micro-interactions:** Use Framer Motion (`AnimatePresence` and `layout` animations) to animate checking off, adding, and deleting tasks.
2. **Double-click to Edit:** Maintain the intuitive double-click gesture to edit a task's title on `TaskItem.tsx`.
3. **Keep it Dark & Clean:** The application is dark-themed by default (class `dark` on the HTML tag) for an ultra-premium, modern, distraction-free aesthetic.
