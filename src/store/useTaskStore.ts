import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export type TaskCategory = "short" | "medium" | "long";
export type TaskPriority = "high" | "medium" | "low";
export type TaskArea = "work" | "life";

export const PRIORITY_RANK: Record<TaskPriority, number> = {
  high: 0,
  medium: 1,
  low: 2,
};

export interface Task {
  id: string;
  title: string;
  completed: boolean;
  category: TaskCategory;
  area: TaskArea;
  priority: TaskPriority;
  order: number;
  createdAt: number;
  completedAt?: number;
}

interface TaskState {
  tasks: Task[];
  hydrated: boolean;
  setHydrated: (state: boolean) => void;
  addTask: (
    title: string,
    category: TaskCategory,
    priority?: TaskPriority,
    area?: TaskArea
  ) => void;
  toggleTask: (id: string) => void;
  deleteTask: (id: string) => void;
  editTask: (id: string, title: string) => void;
  moveTask: (id: string, newCategory: TaskCategory) => void;
  setArea: (id: string, area: TaskArea) => void;
  setPriority: (id: string, priority: TaskPriority) => void;
  reorderTasks: (orderedIds: string[]) => void;
  clearCompleted: (category: TaskCategory, area: TaskArea) => void;
}

function normalizeTask(
  task: Task & { priority?: TaskPriority; order?: number; area?: TaskArea },
  index: number
): Task {
  return {
    ...task,
    priority: task.priority ?? "medium",
    area: task.area ?? "life",
    order: typeof task.order === "number" ? task.order : index,
  };
}

export const useTaskStore = create<TaskState>()(
  persist(
    (set) => ({
      tasks: [],
      hydrated: false,
      setHydrated: (state) => set({ hydrated: state }),

      addTask: (title, category, priority = "medium", area = "life") =>
        set((state) => {
          const listTasks = state.tasks.filter(
            (t) => t.category === category && t.area === area
          );
          const minOrder = listTasks.reduce(
            (min, t) => Math.min(min, t.order),
            0
          );

          return {
            tasks: [
              {
                id: Math.random().toString(36).substring(2, 9),
                title: title.trim(),
                completed: false,
                category,
                area,
                priority,
                order: minOrder - 1,
                createdAt: Date.now(),
              },
              ...state.tasks,
            ],
          };
        }),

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
        set((state) => {
          const task = state.tasks.find((t) => t.id === id);
          if (!task) return state;

          const listTasks = state.tasks.filter(
            (t) => t.category === newCategory && t.area === task.area
          );
          const minOrder = listTasks.reduce(
            (min, t) => Math.min(min, t.order),
            0
          );

          return {
            tasks: state.tasks.map((t) =>
              t.id === id
                ? { ...t, category: newCategory, order: minOrder - 1 }
                : t
            ),
          };
        }),

      setArea: (id, area) =>
        set((state) => {
          const task = state.tasks.find((t) => t.id === id);
          if (!task || task.area === area) return state;

          const listTasks = state.tasks.filter(
            (t) => t.category === task.category && t.area === area
          );
          const minOrder = listTasks.reduce(
            (min, t) => Math.min(min, t.order),
            0
          );

          return {
            tasks: state.tasks.map((t) =>
              t.id === id ? { ...t, area, order: minOrder - 1 } : t
            ),
          };
        }),

      setPriority: (id, priority) =>
        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === id ? { ...task, priority } : task
          ),
        })),

      reorderTasks: (orderedIds) =>
        set((state) => {
          const orderMap = new Map(orderedIds.map((id, index) => [id, index]));
          return {
            tasks: state.tasks.map((task) =>
              orderMap.has(task.id)
                ? { ...task, order: orderMap.get(task.id)! }
                : task
            ),
          };
        }),

      clearCompleted: (category, area) =>
        set((state) => ({
          tasks: state.tasks.filter(
            (task) =>
              !(
                task.category === category &&
                task.area === area &&
                task.completed
              )
          ),
        })),
    }),
    {
      name: "task-horizon-storage",
      storage: createJSONStorage(() => localStorage),
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.tasks = state.tasks.map((task, index) =>
            normalizeTask(task, index)
          );
          state.setHydrated(true);
        }
      },
    }
  )
);
