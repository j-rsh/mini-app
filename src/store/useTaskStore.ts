import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export type TaskCategory = "short" | "medium" | "long";

export interface Task {
  id: string;
  title: string;
  completed: boolean;
  category: TaskCategory;
  createdAt: number;
  completedAt?: number;
}

interface TaskState {
  tasks: Task[];
  hydrated: boolean;
  setHydrated: (state: boolean) => void;
  addTask: (title: string, category: TaskCategory) => void;
  toggleTask: (id: string) => void;
  deleteTask: (id: string) => void;
  editTask: (id: string, title: string) => void;
  moveTask: (id: string, newCategory: TaskCategory) => void;
  clearCompleted: (category: TaskCategory) => void;
}

export const useTaskStore = create<TaskState>()(
  persist(
    (set) => ({
      tasks: [],
      hydrated: false,
      setHydrated: (state) => set({ hydrated: state }),

      addTask: (title, category) =>
        set((state) => ({
          tasks: [
            {
              id: Math.random().toString(36).substring(2, 9),
              title: title.trim(),
              completed: false,
              category,
              createdAt: Date.now(),
            },
            ...state.tasks,
          ],
        })),

      toggleTask: (id) =>
        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === id
              ? {
                  ...task,
                  completed: !task.completed,
                  completedAt: !task.completed ? Date.now() : undefined,
                }
              : task
          ),
        })),

      deleteTask: (id) =>
        set((state) => ({
          tasks: state.tasks.filter((task) => task.id !== id),
        })),

      editTask: (id, title) =>
        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === id ? { ...task, title: title.trim() } : task
          ),
        })),

      moveTask: (id, newCategory) =>
        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === id ? { ...task, category: newCategory } : task
          ),
        })),

      clearCompleted: (category) =>
        set((state) => ({
          tasks: state.tasks.filter(
            (task) => !(task.category === category && task.completed)
          ),
        })),
    }),
    {
      name: "task-horizon-storage",
      storage: createJSONStorage(() => localStorage),
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.setHydrated(true);
        }
      },
    }
  )
);
