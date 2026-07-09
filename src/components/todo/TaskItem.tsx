"use client";

import React, { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { Trash2, Edit2, Check, Clock, ArrowRightLeft } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Task, useTaskStore } from "@/store/useTaskStore";
import { cn } from "@/lib/utils";

interface TaskItemProps {
  task: Task;
}

export const TaskItem: React.FC<TaskItemProps> = ({ task }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(task.title);
  const editInputRef = useRef<HTMLInputElement>(null);

  const toggleTask = useTaskStore((state) => state.toggleTask);
  const deleteTask = useTaskStore((state) => state.deleteTask);
  const editTask = useTaskStore((state) => state.editTask);
  const moveTask = useTaskStore((state) => state.moveTask);

  useEffect(() => {
    if (isEditing) {
      editInputRef.current?.focus();
      editInputRef.current?.select();
    }
  }, [isEditing]);

  const handleSave = () => {
    if (editTitle.trim() && editTitle.trim() !== task.title) {
      editTask(task.id, editTitle);
    } else {
      setEditTitle(task.title);
    }
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSave();
    } else if (e.key === "Escape") {
      setEditTitle(task.title);
      setIsEditing(false);
    }
  };

  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    
    // If today, show time
    if (date.toDateString() === now.toDateString()) {
      return `Today at ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    }
    
    // If within a week, show day name
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    if (diffDays < 7) {
      return date.toLocaleDateString([], { weekday: 'long', hour: '2-digit', minute: '2-digit' });
    }
    
    // Otherwise, show full date
    return date.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className={cn(
        "flex items-center justify-between gap-4 p-4 rounded-2xl bg-slate-900/40 border border-slate-900/60 hover:border-slate-800/80 hover:bg-slate-900/60 transition-all duration-300 group shadow-sm backdrop-blur-[2px]",
        task.completed && "bg-slate-950/20 border-slate-950/50"
      )}
    >
      <div className="flex items-center gap-3.5 flex-1 min-w-0">
        {/* Animated custom Checkbox area */}
        <div className="relative flex items-center justify-center">
          <Checkbox
            checked={task.completed}
            onCheckedChange={() => toggleTask(task.id)}
            className={cn(
              "w-6 h-6 rounded-lg border-2 border-slate-700 data-[state=checked]:bg-gradient-to-r data-[state=checked]:from-indigo-500 data-[state=checked]:to-violet-600 data-[state=checked]:border-transparent transition-all duration-300",
              "hover:border-indigo-500/50 focus-visible:ring-indigo-500/30"
            )}
          />
        </div>

        {/* Task title / Edit Field */}
        <div className="flex-1 min-w-0">
          {isEditing ? (
            <Input
              ref={editInputRef}
              type="text"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              onBlur={handleSave}
              onKeyDown={handleKeyDown}
              maxLength={100}
              className="h-8 px-2 py-1 bg-slate-950 border-slate-800 text-slate-100 rounded-lg text-sm focus-visible:ring-1 focus-visible:ring-indigo-500/50"
            />
          ) : (
            <span
              onDoubleClick={() => !task.completed && setIsEditing(true)}
              className={cn(
                "block text-sm font-medium text-slate-200 truncate cursor-pointer transition-all duration-300 select-none",
                task.completed && "text-slate-500 line-through decoration-slate-600/80"
              )}
            >
              {task.title}
            </span>
          )}

          {/* Time/Meta display */}
          <div className="flex items-center gap-1.5 mt-1 text-[11px] text-slate-500 select-none">
            {task.completed ? (
              <>
                <Check className="w-3 h-3 text-emerald-500" />
                <span>Completed {formatTime(task.completedAt!)}</span>
              </>
            ) : (
              <>
                <Clock className="w-3 h-3 text-slate-600" />
                <span>Created {formatTime(task.createdAt)}</span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Actions (Edit / Delete / Move) */}
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity duration-200">
        {!task.completed && !isEditing && (
          <>
            <div className="relative group/move">
              <select
                value={task.category}
                onChange={(e) => moveTask(task.id, e.target.value as "short" | "medium" | "long")}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                title="Move task"
              >
                <option value="short">Short Term</option>
                <option value="medium">Medium Term</option>
                <option value="long">Long Term</option>
              </select>
              <Button
                variant="ghost"
                size="icon"
                className="w-8 h-8 rounded-lg text-slate-500 hover:text-sky-400 hover:bg-slate-800/40 pointer-events-none relative z-0"
              >
                <ArrowRightLeft className="w-3.5 h-3.5" />
              </Button>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsEditing(true)}
              className="w-8 h-8 rounded-lg text-slate-500 hover:text-indigo-400 hover:bg-slate-800/40"
            >
              <Edit2 className="w-3.5 h-3.5" />
            </Button>
          </>
        )}
        <Button
          variant="ghost"
          size="icon"
          onClick={() => deleteTask(task.id)}
          className="w-8 h-8 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </Button>
      </div>
    </motion.div>
  );
};
