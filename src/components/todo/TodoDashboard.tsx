"use client";

import React, { useState, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Sparkles,
  CalendarDays,
  Target,
  Inbox,
  Zap,
  Info,
  Layers,
  Trash2,
} from "lucide-react";
import { useTaskStore, TaskCategory } from "@/store/useTaskStore";
import { TaskForm } from "@/components/todo/TaskForm";
import { TaskItem } from "@/components/todo/TaskItem";
import { TaskStats } from "@/components/todo/TaskStats";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

type FilterType = "all" | "active" | "completed";

export const TodoDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TaskCategory>("short");
  const [filter, setFilter] = useState<FilterType>("all");
  const [isClient, setIsClient] = useState(false);

  const tasks = useTaskStore((state) => state.tasks);
  const hydrated = useTaskStore((state) => state.hydrated);
  const clearCompleted = useTaskStore((state) => state.clearCompleted);

  // Set isClient to true to ensure local storage hydration
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsClient(true);
    // #region agent log
    fetch('http://127.0.0.1:7269/ingest/03b61ce1-6bb5-4f0f-93e1-9e67b893abac', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Debug-Session-Id': '5309cb'
      },
      body: JSON.stringify({
        sessionId: '5309cb',
        hypothesisId: 'B',
        location: 'src/components/todo/TodoDashboard.tsx:mount',
        message: 'TodoDashboard client component successfully mounted offline-ready structure',
        data: {
          taskCount: tasks.length,
          hydrated,
        },
        timestamp: Date.now()
      })
    }).catch(() => {});
    // #endregion
  }, [hydrated, tasks.length]);

  if (!isClient || !hydrated) {
    return (
      <div className="flex flex-col flex-1 items-center justify-center min-h-screen bg-slate-950 text-slate-100 p-6">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1.2, ease: "linear" }}
          className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full"
        />
        <p className="mt-4 text-sm text-slate-400 font-medium font-sans">
          Loading Task Horizon...
        </p>
      </div>
    );
  }

  // Filter tasks based on category and filter selection
  const filteredTasks = tasks.filter((task) => {
    if (task.category !== activeTab) return false;
    if (filter === "active") return !task.completed;
    if (filter === "completed") return task.completed;
    return true;
  });

  const activeCategoryTasks = tasks.filter((t) => t.category === activeTab);
  const completedCount = activeCategoryTasks.filter((t) => t.completed).length;

  const getEmptyMessage = () => {
    switch (activeTab) {
      case "short":
        return {
          title: "Your day is clear!",
          desc: "Create short-term, bite-sized tasks to tackle today. Every step counts.",
          icon: <Sparkles className="w-10 h-10 text-sky-400" />,
        };
      case "medium":
        return {
          title: "No weekly tasks set",
          desc: "Plan your milestones for this week. Great for projects and recurring routines.",
          icon: <CalendarDays className="w-10 h-10 text-indigo-400" />,
        };
      case "long":
        return {
          title: "Horizon of goals is empty",
          desc: "Set big picture dreams, habits, or multi-month goals here. Start sketching your future.",
          icon: <Target className="w-10 h-10 text-pink-400" />,
        };
    }
  };

  const emptyMsg = getEmptyMessage();

  return (
    <div className="flex flex-col flex-1 min-h-screen bg-slate-950 text-slate-100 font-sans pb-16">
      {/* Upper ambient glows */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-violet-500/10 rounded-full blur-[120px] pointer-events-none" />

      <main className="flex-1 w-full max-w-4xl mx-auto px-4 pt-6 md:px-6 md:pt-10 flex flex-col gap-6 md:gap-8 relative z-10">
        
        {/* Header Branding */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3 md:gap-3.5">
            {/* Catchy Horizon icon */}
            <div className="flex items-center justify-center w-10 h-10 md:w-12 md:h-12 rounded-xl md:rounded-2xl bg-slate-900 border border-slate-800 shadow-xl overflow-hidden relative group shrink-0">
              <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500 via-violet-600 to-pink-500 opacity-20 group-hover:opacity-30 transition-opacity duration-300" />
              <svg className="w-6 h-6 md:w-7 md:h-7 relative z-10 text-indigo-400" viewBox="0 0 512 512" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="256" cy="220" r="100" fill="currentColor" opacity="0.8" />
                <rect x="100" y="320" width="312" height="16" rx="8" fill="currentColor" />
                <rect x="150" y="352" width="212" height="12" rx="6" fill="currentColor" opacity="0.6" />
              </svg>
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-black tracking-tight bg-gradient-to-r from-slate-100 via-slate-100 to-indigo-300 bg-clip-text text-transparent sm:text-3xl">
                TASK HORIZON
              </h1>
              <p className="text-[10px] md:text-xs text-slate-400 font-medium tracking-wide">
                PERSISTENT &middot; OFFLINE &middot; THREE HORIZONS
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2 self-start md:self-auto ml-[52px] md:ml-0 bg-slate-900/50 px-2.5 py-1 rounded-full border border-slate-800/60">
            <span className="flex h-1.5 w-1.5 md:h-2 md:w-2 relative shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 md:h-2 md:w-2 bg-emerald-500"></span>
            </span>
            <span className="text-[10px] md:text-xs font-mono font-bold text-slate-400">PWA Active</span>
          </div>
        </header>

        {/* Visual Stats Block */}
        <TaskStats />

        {/* Categories Tab Selector & Input Area */}
        <div className="flex flex-col gap-4">
          <Tabs
            value={activeTab}
            onValueChange={(val) => {
              setActiveTab(val as TaskCategory);
              setFilter("all"); // Reset filter on category change
            }}
            className="w-full"
          >
            <TabsList className="grid grid-cols-3 h-14 bg-slate-900/40 border border-slate-900 p-1.5 rounded-2xl">
              <TabsTrigger
                value="short"
                className={cn(
                  "rounded-xl font-bold text-xs md:text-sm h-full transition-all duration-300 cursor-pointer flex-col md:flex-row gap-1 md:gap-0",
                  "data-[state=active]:bg-sky-500/15 data-[state=active]:text-sky-400"
                )}
              >
                <Zap className="w-4 h-4 md:mr-2" />
                <span className="md:inline">Short</span>
                <span className="hidden md:inline ml-1">(Daily)</span>
              </TabsTrigger>
              <TabsTrigger
                value="medium"
                className={cn(
                  "rounded-xl font-bold text-xs md:text-sm h-full transition-all duration-300 cursor-pointer flex-col md:flex-row gap-1 md:gap-0",
                  "data-[state=active]:bg-indigo-500/15 data-[state=active]:text-indigo-400"
                )}
              >
                <Layers className="w-4 h-4 md:mr-2" />
                <span className="md:inline">Medium</span>
                <span className="hidden md:inline ml-1">(Weekly)</span>
              </TabsTrigger>
              <TabsTrigger
                value="long"
                className={cn(
                  "rounded-xl font-bold text-xs md:text-sm h-full transition-all duration-300 cursor-pointer flex-col md:flex-row gap-1 md:gap-0",
                  "data-[state=active]:bg-pink-500/15 data-[state=active]:text-pink-400"
                )}
              >
                <Target className="w-4 h-4 md:mr-2" />
                <span>Long Term</span>
              </TabsTrigger>
            </TabsList>
          </Tabs>

          {/* Form input dedicated to selected tab */}
          <TaskForm activeCategory={activeTab} />
        </div>

        {/* Active Horizon Dashboard Area */}
        <div className="flex flex-col gap-4">
          
          {/* Subheader Filters & Clear Actions */}
          <div className="flex items-center justify-between gap-2 py-1.5 border-b border-slate-900 overflow-x-auto no-scrollbar">
            <div className="flex items-center gap-1 shrink-0">
              {[
                { type: "all", label: "All" },
                { type: "active", label: "Active" },
                { type: "completed", label: "Completed" },
              ].map((btn) => (
                <button
                  key={btn.type}
                  onClick={() => setFilter(btn.type as FilterType)}
                  className={cn(
                    "px-3 md:px-3.5 py-1.5 text-[11px] md:text-xs font-bold rounded-lg transition-all duration-200 cursor-pointer",
                    filter === btn.type
                      ? "bg-slate-900 text-indigo-400 border border-slate-800 shadow-sm"
                      : "text-slate-400 hover:text-slate-200"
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
                onClick={() => clearCompleted(activeTab)}
                className="text-[11px] md:text-xs text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 font-bold px-2 md:px-3 h-8 rounded-lg cursor-pointer shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5 mr-1" />
                <span className="hidden sm:inline">Clear Completed</span>
                <span className="sm:hidden">Clear</span>
              </Button>
            )}
          </div>

          {/* Task List */}
          <div className="flex flex-col gap-3 min-h-[250px]">
            <AnimatePresence mode="popLayout" initial={false}>
              {filteredTasks.length > 0 ? (
                filteredTasks.map((task) => (
                  <TaskItem key={task.id} task={task} />
                ))
              ) : (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.3 }}
                  className="flex flex-col items-center justify-center text-center p-8 border border-dashed border-slate-900 rounded-3xl bg-slate-900/10 backdrop-blur-[1px] min-h-[240px]"
                >
                  <div className="flex p-4 rounded-2xl bg-slate-950 border border-slate-900 shadow-lg">
                    {filter === "all" ? (
                      emptyMsg.icon
                    ) : (
                      <Inbox className="w-10 h-10 text-slate-600" />
                    )}
                  </div>
                  <h3 className="text-base font-bold text-slate-200 mt-4">
                    {filter === "all"
                      ? emptyMsg.title
                      : filter === "active"
                      ? "No active tasks"
                      : "No completed tasks"}
                  </h3>
                  <p className="text-sm text-slate-500 max-w-sm mt-1.5 leading-relaxed font-medium">
                    {filter === "all"
                      ? emptyMsg.desc
                      : filter === "active"
                      ? "You've crushed all the tasks here! Outstanding job."
                      : "Completed tasks will show up here once you check them off."}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Footer info/tips section */}
        <footer className="mt-8 p-4 rounded-2xl bg-slate-900/20 border border-slate-900 flex items-start gap-3 text-xs text-slate-500 select-none">
          <Info className="w-4 h-4 text-indigo-500/70 mt-0.5 flex-shrink-0" />
          <p className="leading-relaxed font-medium">
            <strong>Pro Tip:</strong> Double-click a task&apos;s title to edit it instantly. Use the tabs above to divide your focus across short (daily), medium (weekly milestones), and long-term goals. Your list is kept local and stays safe on this device.
          </p>
        </footer>
      </main>
    </div>
  );
};
