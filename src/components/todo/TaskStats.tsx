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
    <div className="w-full grid grid-cols-1 md:grid-cols-3 gap-4 p-5 rounded-3xl bg-slate-900/20 border border-slate-900/80 backdrop-blur-md">
      {/* Overall Progress ring/stats */}
      <div className="flex items-center gap-4 col-span-1 md:col-span-3 pb-3 border-b border-slate-900">
        <div className="relative flex items-center justify-center w-14 h-14 rounded-full bg-slate-950 border border-slate-800">
          {/* Radial progress stroke */}
          <svg className="w-12 h-12 transform -rotate-90">
            <circle
              cx="24"
              cy="24"
              r="20"
              className="stroke-slate-800"
              strokeWidth="3.5"
              fill="transparent"
            />
            <circle
              cx="24"
              cy="24"
              r="20"
              className="stroke-indigo-500 transition-all duration-500 ease-out"
              strokeWidth="3.5"
              fill="transparent"
              strokeDasharray={`${2 * Math.PI * 20}`}
              strokeDashoffset={`${2 * Math.PI * 20 * (1 - progressPercentage / 100)}`}
              strokeLinecap="round"
            />
          </svg>
          <span className="absolute text-xs font-mono font-bold text-slate-100">
            {progressPercentage}%
          </span>
        </div>
        <div>
          <h3 className="text-sm font-bold text-slate-200 flex items-center gap-1.5">
            <TrendingUp className="w-4 h-4 text-indigo-400" />
            Overall Completion
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            {completedCount} of {totalCount} tasks completed. Keep pushing forward!
          </p>
        </div>
      </div>

      {/* Horizon Categories breakdown */}
      {[
        {
          label: "Daily / Short-term",
          stats: shortStats,
          color: "from-sky-400 to-blue-500",
          textColor: "text-sky-400",
          bgColor: "bg-sky-500/10",
        },
        {
          label: "Weekly / Medium-term",
          stats: mediumStats,
          color: "from-indigo-400 to-violet-500",
          textColor: "text-indigo-400",
          bgColor: "bg-indigo-500/10",
        },
        {
          label: "Long-term Focus",
          stats: longStats,
          color: "from-pink-400 to-rose-500",
          textColor: "text-pink-400",
          bgColor: "bg-pink-500/10",
        },
      ].map((cat, i) => (
        <div
          key={i}
          className="flex flex-col gap-2 p-3.5 rounded-2xl bg-slate-900/40 border border-slate-950"
        >
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-300">{cat.label}</span>
            <span className={cn("font-mono font-bold", cat.textColor)}>
              {cat.stats.completed}/{cat.stats.total}
            </span>
          </div>

          {/* Miniature progress bar */}
          <div className="w-full h-1.5 bg-slate-950 rounded-full overflow-hidden">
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
