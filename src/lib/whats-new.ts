/**
 * Shown once per deploy (or when you bump `id`).
 * On Vercel, `NEXT_PUBLIC_APP_VERSION` is the git commit hash.
 * Change `title` / `highlights` anytime you want different copy.
 */
export const WHATS_NEW = {
  id: process.env.NEXT_PUBLIC_APP_VERSION ?? "1",
  title: "What's new",
  highlights: [
    "Task priority",
    "Drag & drop to reorder tasks",
    "Done tasks change color",
    "Light & dark theme",
  ],
} as const;

export const WHATS_NEW_STORAGE_KEY = "task-horizon:whats-new-seen";
