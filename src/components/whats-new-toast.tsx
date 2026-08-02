"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  WHATS_NEW,
  WHATS_NEW_STORAGE_KEY,
} from "@/lib/whats-new";

export function WhatsNewToast() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const seen = localStorage.getItem(WHATS_NEW_STORAGE_KEY);

      // First visit: remember this version quietly (no toast).
      if (seen === null) {
        localStorage.setItem(WHATS_NEW_STORAGE_KEY, WHATS_NEW.id);
        return;
      }

      // Later deploys: show once until the user closes it.
      if (seen !== WHATS_NEW.id) {
        setVisible(true);
      }
    } catch {
      // localStorage can fail in private mode — skip the toast
    }
  }, []);

  function dismiss() {
    try {
      localStorage.setItem(WHATS_NEW_STORAGE_KEY, WHATS_NEW.id);
    } catch {
      // ignore write errors
    }
    setVisible(false);
  }

  return (
    <AnimatePresence>
      {visible ? (
        <motion.div
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, y: 24, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 16, scale: 0.96 }}
          transition={{ type: "spring", stiffness: 380, damping: 28 }}
          className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-sm sm:left-auto sm:right-4 sm:mx-0"
        >
          <div className="flex gap-3 rounded-xl border border-border bg-card p-4 text-card-foreground shadow-lg shadow-black/5 dark:shadow-black/30">
            <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Sparkles className="size-4" aria-hidden />
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium">{WHATS_NEW.title}</p>
              <ul className="mt-1.5 space-y-0.5 text-sm text-muted-foreground">
                {WHATS_NEW.highlights.map((item) => (
                  <li key={item} className="flex gap-1.5">
                    <span className="text-primary" aria-hidden>
                      ·
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={dismiss}
              aria-label="Dismiss update notice"
              className="shrink-0 text-muted-foreground"
            >
              <X className="size-4" />
            </Button>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
