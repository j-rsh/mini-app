"use client";

import React, { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  Trash2,
  Edit2,
  Check,
  Clock,
  ArrowRightLeft,
  GripVertical,
  Briefcase,
  Home,
} from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Task, TaskArea, useTaskStore } from "@/store/useTaskStore";
import { PriorityBadge } from "@/components/todo/PriorityBadge";
import { cn } from "@/lib/utils";

interface TaskItemProps {
  task: Task;
  dragDisabled?: boolean;
}

export const TaskItem: React.FC<TaskItemProps> = ({ task, dragDisabled = false }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(task.title);
  const editInputRef = useRef<HTMLInputElement>(null);

  const toggleTask = useTaskStore((state) => state.toggleTask);
  const deleteTask = useTaskStore((state) => state.deleteTask);
  const editTask = useTaskStore((state) => state.editTask);
  const moveTask = useTaskStore((state) => state.moveTask);
  const setArea = useTaskStore((state) => state.setArea);
  const setPriority = useTaskStore((state) => state.setPriority);

  const area = task.area ?? "life";
  const otherArea: TaskArea = area === "work" ? "life" : "work";

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: task.id,
    disabled: dragDisabled || isEditing || task.completed,
  });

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

    if (date.toDateString() === now.toDateString()) {
      return `Today at ${date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;
    }

    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    if (diffDays < 7) {
      return date.toLocaleDateString([], { weekday: "long", hour: "2-digit", minute: "2-digit" });
    }

    return date.toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" });
  };

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 20 : undefined,
  };

  return (
    <motion.div
      ref={setNodeRef}
      style={style}
      layout={!isDragging}
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: isDragging ? 0.85 : 1, y: 0, scale: isDragging ? 1.02 : 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className={cn(
        "flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4 p-3 sm:p-4 rounded-xl sm:rounded-2xl border transition-colors duration-300 group shadow-sm",
        isDragging && "shadow-lg ring-2 ring-primary/30",
        task.completed
          ? "bg-emerald-500/8 border-emerald-500/25 hover:bg-emerald-500/12 dark:bg-emerald-500/10 dark:border-emerald-500/20 dark:hover:bg-emerald-500/15"
          : "bg-card border-border hover:bg-muted/40"
      )}
    >
      <div className="flex items-start sm:items-center gap-2 sm:gap-3 w-full sm:flex-1 min-w-0">
        {!task.completed && (
          <button
            type="button"
            className={cn(
              "mt-0.5 sm:mt-0 shrink-0 flex items-center justify-center w-6 h-6 sm:w-7 sm:h-7 rounded-md text-muted-foreground/50 hover:text-muted-foreground hover:bg-muted cursor-grab active:cursor-grabbing touch-none",
              dragDisabled && "opacity-30 pointer-events-none"
            )}
            aria-label="Drag to change priority order"
            {...attributes}
            {...listeners}
          >
            <GripVertical className="w-4 h-4" />
          </button>
        )}

        <div className="relative flex items-center justify-center shrink-0 mt-0.5 sm:mt-0">
          <Checkbox
            checked={task.completed}
            onCheckedChange={() => toggleTask(task.id)}
            className={cn(
              "w-5 h-5 sm:w-6 sm:h-6 rounded-md sm:rounded-lg border-2 border-border data-[state=checked]:bg-emerald-600 data-[state=checked]:border-transparent dark:data-[state=checked]:bg-emerald-500 transition-all duration-300",
              "hover:border-primary/50 focus-visible:ring-primary/30"
            )}
          />
        </div>

        <div className="flex-1 min-w-0 w-full">
          {isEditing ? (
            <Input
              ref={editInputRef}
              type="text"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              onBlur={handleSave}
              onKeyDown={handleKeyDown}
              maxLength={100}
              className="h-7 sm:h-8 px-2 py-1 bg-background border-border text-foreground rounded-lg text-xs sm:text-sm focus-visible:ring-1 focus-visible:ring-primary/50"
            />
          ) : (
            <span
              onDoubleClick={() => !task.completed && setIsEditing(true)}
              className={cn(
                "block text-sm sm:text-base font-medium text-foreground truncate cursor-pointer transition-all duration-300 select-none",
                task.completed &&
                  "text-muted-foreground line-through decoration-foreground/55 decoration-2"
              )}
            >
              {task.title}
            </span>
          )}

          <div className="flex items-center gap-1.5 mt-1 text-[10px] sm:text-[11px] text-muted-foreground select-none">
            {task.completed ? (
              <>
                <Check className="w-3 h-3 text-emerald-500" />
                <span>Completed {formatTime(task.completedAt!)}</span>
              </>
            ) : (
              <>
                <Clock className="w-3 h-3 text-muted-foreground/70" />
                <span>Created {formatTime(task.createdAt)}</span>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-end gap-1.5 sm:gap-2 w-full sm:w-auto ml-auto shrink-0 mt-2 sm:mt-0">
        <div className="flex items-center gap-1 opacity-100 sm:opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity duration-200">
          {!task.completed && !isEditing && (
            <>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setArea(task.id, otherArea)}
                className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg text-muted-foreground hover:text-amber-600 dark:hover:text-amber-400 hover:bg-muted"
                title={`Move to ${otherArea === "work" ? "Work" : "Life"}`}
              >
                {otherArea === "work" ? (
                  <Briefcase className="w-3.5 h-3.5" />
                ) : (
                  <Home className="w-3.5 h-3.5" />
                )}
              </Button>
              <div className="relative group/move">
                <select
                  value={task.category}
                  onChange={(e) =>
                    moveTask(
                      task.id,
                      e.target.value as "short" | "medium" | "long"
                    )
                  }
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                  title="Move horizon"
                >
                  <option value="short">Short Term</option>
                  <option value="medium">Medium Term</option>
                  <option value="long">Long Term</option>
                </select>
                <Button
                  variant="ghost"
                  size="icon"
                  className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg text-muted-foreground hover:text-sky-600 dark:hover:text-sky-400 hover:bg-muted pointer-events-none relative z-0"
                >
                  <ArrowRightLeft className="w-3.5 h-3.5" />
                </Button>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsEditing(true)}
                className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg text-muted-foreground hover:text-primary hover:bg-muted"
              >
                <Edit2 className="w-3.5 h-3.5" />
              </Button>
            </>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => deleteTask(task.id)}
            className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </Button>
        </div>

        <PriorityBadge
          priority={task.priority ?? "medium"}
          onChange={
            task.completed
              ? undefined
              : (priority) => setPriority(task.id, priority)
          }
        />
      </div>
    </motion.div>
  );
};
