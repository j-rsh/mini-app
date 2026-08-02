"use client";

import React from "react";
import { TrendingUp } from "lucide-react";
import { useTaskStore, TaskCategory } from "@/store/useTaskStore";
import { cn } from "@/lib/utils";

export const TaskStats: React.FC = () => {
  const tasks = useTaskStore((state) => state.tasks);
  const hydrated = useTaskStore((state) => state.hydrated);

  if (!hydrated || tasks.length === 0) return null;

  const totalCount = tasks.length;
  const completedCount = tasks.filter((t) => t.completed).length;
  const progressPercentage = Math.round((completedCount / totalCount) * 100) || 0;

  const getCategoryStats = (category: TaskCategory) => {
    const categoryTasks = tasks.filter((t) => t.category === category);
    const total = categoryTasks.length;
    const completed = categoryTasks.filter((t) => t.completed).length;
    return {
      total,
      completed,
      percent: Math.round((completed / total) * 100) || 0,
    };
  };

  const shortStats = getCategoryStats("short");
  const mediumStats = getCategoryStats("medium");
  const longStats = getCategoryStats("long");

  return (
    <div className="w-full grid grid-cols-1 md:grid-cols-3 gap-4 p-5 rounded-3xl bg-muted/40 border border-border">
      <div className="flex items-center gap-4 col-span-1 md:col-span-3 pb-3 border-b border-border">
        <div className="relative flex items-center justify-center w-14 h-14 rounded-full bg-card border border-border">
          <svg className="w-12 h-12 transform -rotate-90">
            <circle
              cx="24"
              cy="24"
              r="20"
              className="stroke-muted"
              strokeWidth="3.5"
              fill="transparent"
            />
            <circle
              cx="24"
              cy="24"
              r="20"
              className="stroke-primary transition-all duration-500 ease-out"
              strokeWidth="3.5"
              fill="transparent"
              strokeDasharray={`${2 * Math.PI * 20}`}
              strokeDashoffset={`${2 * Math.PI * 20 * (1 - progressPercentage / 100)}`}
              strokeLinecap="round"
            />
          </svg>
          <span className="absolute text-xs font-mono font-bold text-foreground">
            {progressPercentage}%
          </span>
        </div>
        <div>
          <h3 className="text-sm font-bold text-foreground flex items-center gap-1.5">
            <TrendingUp className="w-4 h-4 text-primary" />
            Overall Completion
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            {completedCount} of {totalCount} tasks completed. Keep pushing forward!
          </p>
        </div>
      </div>

      {[
        {
          label: "Daily / Short-term",
          stats: shortStats,
          color: "from-sky-400 to-sky-600",
          textColor: "text-sky-600 dark:text-sky-400",
        },
        {
          label: "Weekly / Medium-term",
          stats: mediumStats,
          color: "from-primary to-primary/70",
          textColor: "text-primary",
        },
        {
          label: "Long-term Focus",
          stats: longStats,
          color: "from-rose-400 to-rose-600",
          textColor: "text-rose-600 dark:text-pink-400",
        },
      ].map((cat) => (
        <div
          key={cat.label}
          className="flex flex-col gap-2 p-3.5 rounded-2xl bg-card border border-border"
        >
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-foreground/80">{cat.label}</span>
            <span className={cn("font-mono font-bold", cat.textColor)}>
              {cat.stats.completed}/{cat.stats.total}
            </span>
          </div>

          <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
            <div
              className={cn("h-full rounded-full bg-gradient-to-r", cat.color)}
              style={{ width: `${cat.stats.percent}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
};
