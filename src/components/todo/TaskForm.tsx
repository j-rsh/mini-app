"use client";

import React, { useState, useRef, useEffect } from "react";
import { Plus, Keyboard } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  TaskArea,
  TaskCategory,
  TaskPriority,
  useTaskStore,
} from "@/store/useTaskStore";

interface TaskFormProps {
  activeCategory: TaskCategory;
  activeArea: TaskArea;
}

export const TaskForm: React.FC<TaskFormProps> = ({
  activeCategory,
  activeArea,
}) => {
  const [title, setTitle] = useState("");
  const [selectedCategory, setSelectedCategory] =
    useState<TaskCategory>(activeCategory);
  const [selectedPriority, setSelectedPriority] =
    useState<TaskPriority>("medium");
  const addTask = useTaskStore((state) => state.addTask);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSelectedCategory(activeCategory);
    inputRef.current?.focus();
  }, [activeCategory]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.altKey && e.key.toLowerCase() === "n") {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    addTask(title, selectedCategory, selectedPriority, activeArea);
    setTitle("");
    inputRef.current?.focus();
  };

  const getPlaceholder = () => {
    const areaHint = activeArea === "work" ? "work" : "life";
    switch (selectedCategory) {
      case "short":
        return `Add a daily ${areaHint} task... (e.g. ${
          activeArea === "work" ? "Reply to emails" : "Read 10 pages"
        })`;
      case "medium":
        return `Add a weekly ${areaHint} task... (e.g. ${
          activeArea === "work"
            ? "Finish project proposal"
            : "Plan weekend trip"
        })`;
      case "long":
        return `Add a long-term ${areaHint} goal... (e.g. ${
          activeArea === "work"
            ? "Get a promotion"
            : "Learn a new language"
        })`;
    }
  };

  return (
    <form onSubmit={handleSubmit} className="relative group w-full">
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full">
        <div className="flex gap-2 sm:contents">
          <select
            value={selectedCategory}
            onChange={(e) =>
              setSelectedCategory(e.target.value as TaskCategory)
            }
            className="h-12 sm:h-14 flex-1 sm:flex-none sm:w-32 bg-card border border-border text-foreground text-sm sm:text-xs rounded-xl sm:rounded-2xl px-3 outline-none focus:ring-1 focus:ring-primary/50 appearance-none cursor-pointer shrink-0"
          >
            <option value="short">Short Term</option>
            <option value="medium">Medium Term</option>
            <option value="long">Long Term</option>
          </select>
          <select
            value={selectedPriority}
            onChange={(e) =>
              setSelectedPriority(e.target.value as TaskPriority)
            }
            className="h-12 sm:h-14 flex-1 sm:flex-none sm:w-28 bg-card border border-border text-foreground text-sm sm:text-xs rounded-xl sm:rounded-2xl px-3 outline-none focus:ring-1 focus:ring-primary/50 appearance-none cursor-pointer shrink-0"
            title="Task priority"
          >
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>
        <div className="relative flex-1">
          <Input
            ref={inputRef}
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={getPlaceholder()}
            maxLength={100}
            className="w-full h-12 sm:h-14 pl-4 pr-[80px] sm:pr-32 bg-card border-border text-foreground placeholder:text-muted-foreground rounded-xl sm:rounded-2xl focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:border-primary/50 transition-all duration-300 shadow-sm text-sm sm:text-base"
          />
          <div className="absolute right-1.5 sm:right-2 top-1/2 -translate-y-1/2 flex items-center gap-2">
            <span className="hidden md:flex items-center gap-1 px-2 py-1 bg-muted border border-border rounded-lg text-[10px] font-mono text-muted-foreground group-focus-within:opacity-100 opacity-60 transition-opacity">
              <Keyboard className="w-3 h-3" />
              <span>Alt+N</span>
            </span>
            <Button
              type="submit"
              disabled={!title.trim()}
              className="h-9 sm:h-10 px-3 sm:px-4 bg-primary text-primary-foreground hover:bg-primary/90 disabled:bg-muted disabled:text-muted-foreground disabled:opacity-50 rounded-lg sm:rounded-xl shadow-sm active:scale-95 transition-all duration-200 font-medium"
            >
              <Plus className="w-4 h-4 sm:mr-1.5 stroke-[2.5]" />
              <span className="hidden sm:inline">Add</span>
            </Button>
          </div>
        </div>
      </div>
    </form>
  );
};
