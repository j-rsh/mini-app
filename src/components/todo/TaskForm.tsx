"use client";

import React, { useState, useRef, useEffect } from "react";
import { Plus, Keyboard } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { TaskCategory, useTaskStore } from "@/store/useTaskStore";

interface TaskFormProps {
  activeCategory: TaskCategory;
}

export const TaskForm: React.FC<TaskFormProps> = ({ activeCategory }) => {
  const [title, setTitle] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<TaskCategory>(activeCategory);
  const addTask = useTaskStore((state) => state.addTask);
  const inputRef = useRef<HTMLInputElement>(null);

  // Sync selected category when active category tab changes
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSelectedCategory(activeCategory);
    inputRef.current?.focus();
  }, [activeCategory]);

  // Global keyboard shortcut (Alt + N) to focus input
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

    addTask(title, selectedCategory);
    setTitle("");
    inputRef.current?.focus();
  };

  const getPlaceholder = () => {
    switch (selectedCategory) {
      case "short":
        return "Add a short-term / daily task... (e.g. Read 10 pages)";
      case "medium":
        return "Add a medium-term / weekly task... (e.g. Complete project proposal)";
      case "long":
        return "Add a long-term goal... (e.g. Learn a new language)";
    }
  };

  return (
    <form onSubmit={handleSubmit} className="relative group w-full">
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full">
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value as TaskCategory)}
          className="h-12 sm:h-14 w-full sm:w-32 bg-slate-900 border border-slate-800 text-slate-300 text-sm sm:text-xs rounded-xl sm:rounded-2xl px-3 outline-none focus:ring-1 focus:ring-indigo-500/50 appearance-none cursor-pointer shrink-0"
        >
          <option value="short">Short Term</option>
          <option value="medium">Medium Term</option>
          <option value="long">Long Term</option>
        </select>
        <div className="relative flex-1">
          <Input
            ref={inputRef}
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={getPlaceholder()}
            maxLength={100}
            className="w-full h-12 sm:h-14 pl-4 pr-[80px] sm:pr-32 bg-slate-900/60 border-slate-800 text-slate-100 placeholder:text-slate-500 rounded-xl sm:rounded-2xl focus-visible:ring-2 focus-visible:ring-indigo-500/50 focus-visible:border-indigo-500/50 transition-all duration-300 backdrop-blur-sm shadow-inner text-sm sm:text-base"
          />
          <div className="absolute right-1.5 sm:right-2 top-1/2 -translate-y-1/2 flex items-center gap-2">
            {/* Keyboard shortcut hint - hidden on mobile */}
            <span className="hidden md:flex items-center gap-1 px-2 py-1 bg-slate-950 border border-slate-800 rounded-lg text-[10px] font-mono text-slate-400 group-focus-within:opacity-100 opacity-60 transition-opacity">
              <Keyboard className="w-3 h-3" />
              <span>Alt+N</span>
            </span>
            <Button
              type="submit"
              disabled={!title.trim()}
              className="h-9 sm:h-10 px-3 sm:px-4 bg-gradient-to-r from-indigo-500 to-violet-600 hover:from-indigo-600 hover:to-violet-700 disabled:from-slate-800 disabled:to-slate-800 disabled:text-slate-500 disabled:opacity-50 text-white rounded-lg sm:rounded-xl shadow-lg shadow-indigo-500/20 active:scale-95 transition-all duration-200 font-medium"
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
