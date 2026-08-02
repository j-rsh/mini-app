"use client";

import { useEffect, useRef, useState } from "react";
import { Flag, ChevronDown } from "lucide-react";
import { TaskPriority } from "@/store/useTaskStore";
import { cn } from "@/lib/utils";

export const PRIORITY_OPTIONS: {
  value: TaskPriority;
  label: string;
  short: string;
  className: string;
}[] = [
  {
    value: "high",
    label: "High",
    short: "High",
    className:
      "bg-rose-500/15 text-rose-700 border-rose-500/30 dark:text-rose-300 dark:bg-rose-500/20",
  },
  {
    value: "medium",
    label: "Medium",
    short: "Med",
    className:
      "bg-amber-500/15 text-amber-700 border-amber-500/30 dark:text-amber-300 dark:bg-amber-500/20",
  },
  {
    value: "low",
    label: "Low",
    short: "Low",
    className:
      "bg-sky-500/15 text-sky-700 border-sky-500/30 dark:text-sky-300 dark:bg-sky-500/20",
  },
];

const PRIORITY_CONFIG = Object.fromEntries(
  PRIORITY_OPTIONS.map((option) => [option.value, option])
) as Record<
  TaskPriority,
  (typeof PRIORITY_OPTIONS)[number]
>;

interface PriorityBadgeProps {
  priority: TaskPriority;
  onChange?: (priority: TaskPriority) => void;
  className?: string;
}

export function PriorityBadge({ priority, onChange, className }: PriorityBadgeProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const config = PRIORITY_CONFIG[priority];
  const editable = Boolean(onChange);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className={cn("relative shrink-0", className)}>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          if (editable) setOpen((prev) => !prev);
        }}
        disabled={!editable}
        aria-haspopup="listbox"
        aria-expanded={open}
        title={`Priority: ${config.label}`}
        className={cn(
          "inline-flex items-center gap-0.5 sm:gap-1 px-1.5 sm:px-2 py-0.5 rounded-md border text-[9px] sm:text-[10px] font-bold uppercase tracking-wide transition-colors",
          config.className,
          editable && "cursor-pointer hover:opacity-90",
          !editable && "cursor-default opacity-80"
        )}
      >
        <Flag className="w-2.5 h-2.5 sm:w-3 sm:h-3" strokeWidth={2.5} />
        <span className="sm:hidden">{config.short}</span>
        <span className="hidden sm:inline">{config.label}</span>
        {editable && <ChevronDown className="w-2.5 h-2.5 sm:w-3 sm:h-3 opacity-70" />}
      </button>

      {open && editable && (
        <div
          role="listbox"
          aria-label="Choose priority"
          className="absolute right-0 top-full mt-1 z-50 min-w-[8.5rem] rounded-xl border border-border bg-card p-1 shadow-lg"
        >
          {PRIORITY_OPTIONS.map((option) => {
            const selected = option.value === priority;
            return (
              <button
                key={option.value}
                type="button"
                role="option"
                aria-selected={selected}
                onClick={(e) => {
                  e.stopPropagation();
                  onChange?.(option.value);
                  setOpen(false);
                }}
                className={cn(
                  "flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs font-semibold transition-colors",
                  selected
                    ? "bg-muted text-foreground"
                    : "text-muted-foreground hover:bg-muted/70 hover:text-foreground"
                )}
              >
                <span
                  className={cn(
                    "inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[9px] font-bold uppercase",
                    option.className
                  )}
                >
                  <Flag className="w-2.5 h-2.5" strokeWidth={2.5} />
                  {option.label}
                </span>
                {selected && (
                  <span className="ml-auto text-[10px] text-muted-foreground">Selected</span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
