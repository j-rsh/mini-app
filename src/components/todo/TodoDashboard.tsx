"use client";

import React, { useState, useEffect, useMemo } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  arrayMove,
} from "@dnd-kit/sortable";
import {
  Sparkles,
  CalendarDays,
  Target,
  Inbox,
  Zap,
  Info,
  Layers,
  Trash2,
  Briefcase,
  Home,
} from "lucide-react";
import {
  useTaskStore,
  TaskArea,
  TaskCategory,
  TaskPriority,
  PRIORITY_RANK,
  Task,
} from "@/store/useTaskStore";
import { TaskForm } from "@/components/todo/TaskForm";
import { TaskItem } from "@/components/todo/TaskItem";
import { TaskStats } from "@/components/todo/TaskStats";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

type FilterType = "all" | "active" | "completed";

function sortTasks(tasks: Task[]): Task[] {
  return [...tasks].sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    const aPriority = a.priority ?? "medium";
    const bPriority = b.priority ?? "medium";
    const priorityDiff = PRIORITY_RANK[aPriority] - PRIORITY_RANK[bPriority];
    if (priorityDiff !== 0) return priorityDiff;
    return (a.order ?? 0) - (b.order ?? 0);
  });
}

function inferPriority(
  reordered: Task[],
  newIndex: number,
  oldIndex: number,
  fallback: TaskPriority
): TaskPriority {
  const above = reordered[newIndex - 1];
  const below = reordered[newIndex + 1];

  if (above && below && above.priority === below.priority) {
    return above.priority;
  }
  if (!above && below) return below.priority;
  if (above && !below) return above.priority;
  if (above && below) {
    return newIndex < oldIndex ? below.priority : above.priority;
  }
  return fallback;
}

export const TodoDashboard: React.FC = () => {
  const [activeArea, setActiveArea] = useState<TaskArea>("life");
  const [activeTab, setActiveTab] = useState<TaskCategory>("short");
  const [filter, setFilter] = useState<FilterType>("all");
  const [isClient, setIsClient] = useState(false);

  const tasks = useTaskStore((state) => state.tasks);
  const hydrated = useTaskStore((state) => state.hydrated);
  const clearCompleted = useTaskStore((state) => state.clearCompleted);
  const reorderTasks = useTaskStore((state) => state.reorderTasks);
  const setPriority = useTaskStore((state) => state.setPriority);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 180, tolerance: 6 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsClient(true);
  }, []);

  const filteredTasks = useMemo(() => {
    const list = tasks.filter((task) => {
      if (task.area !== activeArea) return false;
      if (task.category !== activeTab) return false;
      if (filter === "active") return !task.completed;
      if (filter === "completed") return task.completed;
      return true;
    });
    return sortTasks(list);
  }, [tasks, activeArea, activeTab, filter]);

  if (!isClient || !hydrated) {
    return (
      <div className="flex flex-col flex-1 items-center justify-center min-h-screen bg-background text-foreground p-6">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1.2, ease: "linear" }}
          className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full"
        />
        <p className="mt-4 text-sm text-muted-foreground font-medium font-sans">
          Loading Task Horizon...
        </p>
      </div>
    );
  }

  const activeCategoryTasks = tasks.filter(
    (t) => t.category === activeTab && t.area === activeArea
  );
  const completedCount = activeCategoryTasks.filter((t) => t.completed).length;
  const canDrag = filter !== "completed";

  const workCount = tasks.filter((t) => t.area === "work" && !t.completed).length;
  const lifeCount = tasks.filter((t) => t.area === "life" && !t.completed).length;

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = filteredTasks.findIndex((t) => t.id === active.id);
    const newIndex = filteredTasks.findIndex((t) => t.id === over.id);
    if (oldIndex < 0 || newIndex < 0) return;

    const movedTask = filteredTasks[oldIndex];
    if (movedTask.completed) return;

    const reordered = arrayMove(filteredTasks, oldIndex, newIndex);
    const newPriority = inferPriority(
      reordered,
      newIndex,
      oldIndex,
      movedTask.priority
    );

    reorderTasks(reordered.map((t) => t.id));
    if (newPriority !== movedTask.priority) {
      setPriority(movedTask.id, newPriority);
    }
  };

  const getEmptyMessage = () => {
    const isWork = activeArea === "work";
    switch (activeTab) {
      case "short":
        return {
          title: isWork ? "No work for today" : "Your day is clear!",
          desc: isWork
            ? "Add short work tasks for today — meetings, emails, or small deliverables."
            : "Create short-term, bite-sized tasks to tackle today. Every step counts.",
          icon: <Sparkles className="w-10 h-10 text-sky-500 dark:text-sky-400" />,
        };
      case "medium":
        return {
          title: isWork ? "No weekly work goals" : "No weekly tasks set",
          desc: isWork
            ? "Plan this week's work milestones — projects, reviews, and deadlines."
            : "Plan your milestones for this week. Great for projects and recurring routines.",
          icon: <CalendarDays className="w-10 h-10 text-primary" />,
        };
      case "long":
        return {
          title: isWork ? "No long-term work goals" : "Horizon of goals is empty",
          desc: isWork
            ? "Set career goals, skills to learn, or big work projects here."
            : "Set big picture dreams, habits, or multi-month goals here. Start sketching your future.",
          icon: <Target className="w-10 h-10 text-rose-500 dark:text-pink-400" />,
        };
    }
  };

  const emptyMsg = getEmptyMessage();

  return (
    <div className="relative flex flex-col flex-1 min-h-screen bg-background text-foreground font-sans pb-16">
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-sky-500/8 dark:bg-sky-500/10 rounded-full blur-[120px] pointer-events-none" />

      <main className="flex-1 w-full max-w-4xl mx-auto px-3 sm:px-4 pt-5 md:px-6 md:pt-10 flex flex-col gap-5 md:gap-8 relative z-10">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-3 md:gap-4">
          <div className="flex items-center gap-3 md:gap-3.5">
            <div className="flex items-center justify-center w-10 h-10 md:w-12 md:h-12 rounded-xl md:rounded-2xl bg-card border border-border shadow-sm overflow-hidden relative group shrink-0">
              <div className="absolute inset-0 bg-gradient-to-tr from-sky-500 via-primary to-rose-500 opacity-15 group-hover:opacity-25 transition-opacity duration-300" />
              <svg className="w-6 h-6 md:w-7 md:h-7 relative z-10 text-primary" viewBox="0 0 512 512" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="256" cy="220" r="100" fill="currentColor" opacity="0.8" />
                <rect x="100" y="320" width="312" height="16" rx="8" fill="currentColor" />
                <rect x="150" y="352" width="212" height="12" rx="6" fill="currentColor" opacity="0.6" />
              </svg>
            </div>
            <div className="min-w-0">
              <h1 className="text-xl md:text-2xl font-black tracking-tight text-foreground sm:text-3xl">
                TASK HORIZON
              </h1>
              <p className="text-[10px] md:text-xs text-muted-foreground font-medium tracking-wide">
                PERSISTENT &middot; OFFLINE &middot; WORK &amp; LIFE
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start md:self-auto ml-[52px] md:ml-0">
            <div className="flex items-center gap-2 bg-muted/60 px-2.5 py-1 rounded-full border border-border">
              <span className="flex h-1.5 w-1.5 md:h-2 md:w-2 relative shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 md:h-2 md:w-2 bg-emerald-500"></span>
              </span>
              <span className="text-[10px] md:text-xs font-mono font-bold text-muted-foreground">PWA Active</span>
            </div>
            <ThemeToggle />
          </div>
        </header>

        <TaskStats area={activeArea} />

        <div className="flex flex-col gap-3 md:gap-4">
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-muted/50 border border-border">
            {(
              [
                {
                  value: "life" as const,
                  label: "Life",
                  icon: Home,
                  count: lifeCount,
                  activeClass:
                    "bg-card text-emerald-700 dark:text-emerald-400 shadow-sm border-border",
                },
                {
                  value: "work" as const,
                  label: "Work",
                  icon: Briefcase,
                  count: workCount,
                  activeClass:
                    "bg-card text-amber-700 dark:text-amber-400 shadow-sm border-border",
                },
              ] as const
            ).map((area) => {
              const Icon = area.icon;
              const isActive = activeArea === area.value;
              return (
                <button
                  key={area.value}
                  type="button"
                  onClick={() => {
                    setActiveArea(area.value);
                    setFilter("all");
                  }}
                  className={cn(
                    "flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-sm font-bold transition-all duration-200 cursor-pointer border",
                    isActive
                      ? area.activeClass
                      : "border-transparent text-muted-foreground hover:text-foreground hover:bg-muted/80"
                  )}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{area.label}</span>
                  {area.count > 0 && (
                    <span
                      className={cn(
                        "ml-0.5 min-w-5 h-5 px-1.5 rounded-md text-[10px] font-mono font-bold flex items-center justify-center",
                        isActive ? "bg-muted text-foreground" : "bg-muted/80"
                      )}
                    >
                      {area.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <Tabs
            value={activeTab}
            onValueChange={(val) => {
              setActiveTab(val as TaskCategory);
              setFilter("all");
            }}
            className="w-full"
          >
            <TabsList className="grid w-full grid-cols-3 !h-auto group-data-horizontal/tabs:!h-auto bg-muted/50 border border-border p-1 rounded-2xl overflow-hidden items-stretch">
              <TabsTrigger
                value="short"
                className={cn(
                  "rounded-xl font-bold text-[11px] sm:text-xs md:text-sm !h-auto self-stretch min-h-0 py-2 md:py-2.5 px-1 transition-all duration-300 cursor-pointer flex flex-col md:flex-row items-center justify-center gap-0.5 md:gap-0 whitespace-normal",
                  "hover:bg-sky-500/10 data-active:bg-sky-500/15 data-active:text-sky-600 dark:data-active:text-sky-400 data-active:shadow-none"
                )}
              >
                <Zap className="w-3.5 h-3.5 md:w-4 md:h-4 md:mr-2 shrink-0" />
                <span className="leading-tight">Short</span>
                <span className="hidden md:inline ml-1">(Daily)</span>
              </TabsTrigger>
              <TabsTrigger
                value="medium"
                className={cn(
                  "rounded-xl font-bold text-[11px] sm:text-xs md:text-sm !h-auto self-stretch min-h-0 py-2 md:py-2.5 px-1 transition-all duration-300 cursor-pointer flex flex-col md:flex-row items-center justify-center gap-0.5 md:gap-0 whitespace-normal",
                  "hover:bg-primary/10 data-active:bg-primary/15 data-active:text-primary data-active:shadow-none"
                )}
              >
                <Layers className="w-3.5 h-3.5 md:w-4 md:h-4 md:mr-2 shrink-0" />
                <span className="leading-tight">Medium</span>
                <span className="hidden md:inline ml-1">(Weekly)</span>
              </TabsTrigger>
              <TabsTrigger
                value="long"
                className={cn(
                  "rounded-xl font-bold text-[11px] sm:text-xs md:text-sm !h-auto self-stretch min-h-0 py-2 md:py-2.5 px-1 transition-all duration-300 cursor-pointer flex flex-col md:flex-row items-center justify-center gap-0.5 md:gap-0 whitespace-normal",
                  "hover:bg-rose-500/10 data-active:bg-rose-500/15 data-active:text-rose-600 dark:data-active:text-pink-400 data-active:shadow-none"
                )}
              >
                <Target className="w-3.5 h-3.5 md:w-4 md:h-4 md:mr-2 shrink-0" />
                <span className="leading-tight">
                  <span className="md:hidden">Long</span>
                  <span className="hidden md:inline">Long Term</span>
                </span>
              </TabsTrigger>
            </TabsList>
          </Tabs>

          <TaskForm activeCategory={activeTab} activeArea={activeArea} />
        </div>

        <div className="flex flex-col gap-3 md:gap-4">
          <div className="flex items-center justify-between gap-2 py-1.5 border-b border-border overflow-x-auto no-scrollbar">
            <div className="flex items-center gap-0.5 sm:gap-1 shrink-0">
              {[
                { type: "all", label: "All" },
                { type: "active", label: "Active" },
                { type: "completed", label: "Completed" },
              ].map((btn) => (
                <button
                  key={btn.type}
                  onClick={() => setFilter(btn.type as FilterType)}
                  className={cn(
                    "px-2.5 sm:px-3.5 py-1.5 text-[11px] md:text-xs font-bold rounded-lg transition-all duration-200 cursor-pointer",
                    filter === btn.type
                      ? "bg-muted text-primary border border-border shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {btn.label}
                </button>
              ))}
            </div>

            {completedCount > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => clearCompleted(activeTab, activeArea)}
                className="text-[11px] md:text-xs text-destructive hover:text-destructive hover:bg-destructive/10 font-bold px-2 md:px-3 h-8 rounded-lg cursor-pointer shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5 mr-1" />
                <span className="hidden sm:inline">Clear Completed</span>
                <span className="sm:hidden">Clear</span>
              </Button>
            )}
          </div>

          <div className="flex flex-col gap-2.5 sm:gap-3 min-h-[200px] sm:min-h-[250px]">
            {filteredTasks.length > 0 ? (
              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleDragEnd}
              >
                <SortableContext
                  items={filteredTasks.map((t) => t.id)}
                  strategy={verticalListSortingStrategy}
                >
                  <AnimatePresence mode="popLayout" initial={false}>
                    {filteredTasks.map((task) => (
                      <TaskItem
                        key={task.id}
                        task={task}
                        dragDisabled={!canDrag || task.completed}
                      />
                    ))}
                  </AnimatePresence>
                </SortableContext>
              </DndContext>
            ) : (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3 }}
                className="flex flex-col items-center justify-center text-center p-6 sm:p-8 border border-dashed border-border rounded-2xl sm:rounded-3xl bg-muted/30 min-h-[200px] sm:min-h-[240px]"
              >
                <div className="flex p-3 sm:p-4 rounded-2xl bg-card border border-border shadow-sm">
                  {filter === "all" ? (
                    emptyMsg.icon
                  ) : (
                    <Inbox className="w-10 h-10 text-muted-foreground" />
                  )}
                </div>
                <h3 className="text-base font-bold text-foreground mt-4">
                  {filter === "all"
                    ? emptyMsg.title
                    : filter === "active"
                    ? "No active tasks"
                    : "No completed tasks"}
                </h3>
                <p className="text-sm text-muted-foreground max-w-sm mt-1.5 leading-relaxed font-medium">
                  {filter === "all"
                    ? emptyMsg.desc
                    : filter === "active"
                    ? "You've crushed all the tasks here! Outstanding job."
                    : "Completed tasks will show up here once you check them off."}
                </p>
              </motion.div>
            )}
          </div>
        </div>

        <footer className="mt-6 sm:mt-8 p-3.5 sm:p-4 rounded-2xl bg-muted/40 border border-border flex items-start gap-3 text-xs text-muted-foreground select-none">
          <Info className="w-4 h-4 text-primary/70 mt-0.5 flex-shrink-0" />
          <p className="leading-relaxed font-medium">
            <strong className="text-foreground">Pro Tip:</strong> Switch between Life and Work at the top. Drag the grip handle to reorder tasks. Use the briefcase or home icon to move a task between areas. Your list stays local on this device.
          </p>
        </footer>
      </main>
    </div>
  );
};
