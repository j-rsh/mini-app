"use client";

import React from "react";
import { TrendingUp } from "lucide-react";
import { useTaskStore, TaskArea, TaskCategory } from "@/store/useTaskStore";
import { cn } from "@/lib/utils";

interface TaskStatsProps {
  area: TaskArea;
}

export const TaskStats: React.FC<TaskStatsProps> = ({ area }) => {
  const tasks = useTaskStore((state) => state.tasks);
  const hydrated = useTaskStore((state) => state.hydrated);

  const areaTasks = tasks.filter((t) => t.area === area);

  if (!hydrated || areaTasks.length === 0) return null;

  const totalCount = areaTasks.length;
  const completedCount = areaTasks.filter((t) => t.completed).length;
  const progressPercentage =
    Math.round((completedCount / totalCount) * 100) || 0;

  const getCategoryStats = (category: TaskCategory) => {
    const categoryTasks = areaTasks.filter((t) => t.category === category);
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
  const areaLabel = area === "work" ? "Work" : "Life";

  return (
    <div className="w-full grid grid-cols-3 md:grid-cols-3 gap-2 sm:gap-3 md:gap-4 p-3.5 sm:p-5 rounded-2xl md:rounded-3xl bg-muted/40 border border-border">
      <div className="flex items-center gap-3 sm:gap-4 col-span-3 pb-2.5 sm:pb-3 border-b border-border">
        <div className="relative flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-card border border-border shrink-0">
          <svg
            className="w-10 h-10 sm:w-12 sm:h-12 transform -rotate-90"
            viewBox="0 0 48 48"
          >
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
              strokeDashoffset={`${
                2 * Math.PI * 20 * (1 - progressPercentage / 100)
              }`}
              strokeLinecap="round"
            />
          </svg>
          <span className="absolute text-[10px] sm:text-xs font-mono font-bold text-foreground">
            {progressPercentage}%
          </span>
        </div>
        <div className="min-w-0">
          <h3 className="text-sm font-bold text-foreground flex items-center gap-1.5">
            <TrendingUp className="w-4 h-4 text-primary shrink-0" />
            {areaLabel} Completion
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            {completedCount} of {totalCount} {areaLabel.toLowerCase()} tasks
            completed. Keep pushing forward!
          </p>
        </div>
      </div>

      {[
        {
          label: "Daily",
          labelFull: "Daily / Short-term",
          stats: shortStats,
          color: "from-sky-400 to-sky-600",
          textColor: "text-sky-600 dark:text-sky-400",
        },
        {
          label: "Weekly",
          labelFull: "Weekly / Medium-term",
          stats: mediumStats,
          color: "from-primary to-primary/70",
          textColor: "text-primary",
        },
        {
          label: "Long",
          labelFull: "Long-term Focus",
          stats: longStats,
          color: "from-rose-400 to-rose-600",
          textColor: "text-rose-600 dark:text-pink-400",
        },
      ].map((cat) => (
        <div
          key={cat.labelFull}
          className="flex flex-col gap-1.5 sm:gap-2 p-2 sm:p-3.5 rounded-xl sm:rounded-2xl bg-card border border-border min-w-0"
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between text-[10px] sm:text-xs gap-0.5 sm:gap-2">
            <span className="font-semibold text-foreground/80 truncate">
              <span className="md:hidden">{cat.label}</span>
              <span className="hidden md:inline">{cat.labelFull}</span>
            </span>
            <span className={cn("font-mono font-bold shrink-0", cat.textColor)}>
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
