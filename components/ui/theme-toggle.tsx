"use client";

import React from "react";
import { motion } from "framer-motion";
import { Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";

// ============================================================================
// THEME TOGGLE COMPONENT
// ============================================================================

export interface ThemeToggleProps {
  className?: string;
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({ className }) => {
  const [theme, setTheme] = React.useState<"dark" | "light">("dark");
  const [mounted, setMounted] = React.useState(false);

  // Prevent hydration mismatch
  React.useEffect(() => {
    setMounted(true);
    const savedTheme = localStorage.getItem("theme") as "dark" | "light" | null;
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const initialTheme = savedTheme || (prefersDark ? "dark" : "light");
    setTheme(initialTheme);
    document.documentElement.setAttribute("data-theme", initialTheme);
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === "dark" ? "light" : "dark";
    setTheme(newTheme);
    localStorage.setItem("theme", newTheme);
    document.documentElement.setAttribute("data-theme", newTheme);
  };

  if (!mounted) {
    return null;
  }

  return (
    <motion.button
      onClick={toggleTheme}
      className={cn(
        "relative flex h-12 w-12 items-center justify-center rounded-full",
        "glass-card hover:glow-purple transition-all duration-300",
        "focus:ring-2 focus:ring-[var(--accent-purple)] focus:ring-offset-2 focus:ring-offset-[var(--bg-primary)] focus:outline-none",
        className
      )}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.95 }}
      aria-label="Toggle theme"
    >
      <motion.div
        initial={false}
        animate={{
          scale: theme === "dark" ? 1 : 0,
          rotate: theme === "dark" ? 0 : 180,
          opacity: theme === "dark" ? 1 : 0,
        }}
        transition={{ duration: 0.3, ease: "easeInOut" }}
        className="absolute"
      >
        <Moon className="h-5 w-5 text-[var(--accent-purple)]" />
      </motion.div>
      <motion.div
        initial={false}
        animate={{
          scale: theme === "light" ? 1 : 0,
          rotate: theme === "light" ? 0 : -180,
          opacity: theme === "light" ? 1 : 0,
        }}
        transition={{ duration: 0.3, ease: "easeInOut" }}
        className="absolute"
      >
        <Sun className="h-5 w-5 text-[var(--accent-teal)]" />
      </motion.div>
    </motion.button>
  );
};

// ============================================================================
// COMPACT THEME TOGGLE (for navigation bars)
// ============================================================================

export const CompactThemeToggle: React.FC<ThemeToggleProps> = ({ className }) => {
  const [theme, setTheme] = React.useState<"dark" | "light">("dark");
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
    const savedTheme = localStorage.getItem("theme") as "dark" | "light" | null;
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const initialTheme = savedTheme || (prefersDark ? "dark" : "light");
    setTheme(initialTheme);
    document.documentElement.setAttribute("data-theme", initialTheme);
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === "dark" ? "light" : "dark";
    setTheme(newTheme);
    localStorage.setItem("theme", newTheme);
    document.documentElement.setAttribute("data-theme", newTheme);
  };

  if (!mounted) {
    return null;
  }

  return (
    <motion.button
      onClick={toggleTheme}
      className={cn(
        "relative flex h-10 w-20 items-center rounded-full",
        "border border-[var(--border-default)] bg-[var(--bg-tertiary)]",
        "transition-all duration-300",
        className
      )}
      whileTap={{ scale: 0.95 }}
      aria-label="Toggle theme"
    >
      {/* Track */}
      <motion.div
        className="absolute inset-0 rounded-full"
        animate={{
          background:
            theme === "dark"
              ? "linear-gradient(135deg, #a855f7 0%, #ec4899 100%)"
              : "linear-gradient(135deg, #14b8a6 0%, #3b82f6 100%)",
        }}
        transition={{ duration: 0.3 }}
      />

      {/* Thumb */}
      <motion.div
        className="relative z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white shadow-lg"
        animate={{
          x: theme === "dark" ? 4 : 44,
        }}
        transition={{ type: "spring", stiffness: 500, damping: 30 }}
      >
        {theme === "dark" ? (
          <Moon className="h-4 w-4 text-[var(--accent-purple)]" />
        ) : (
          <Sun className="h-4 w-4 text-[var(--accent-teal)]" />
        )}
      </motion.div>
    </motion.button>
  );
};

// ============================================================================
// THEME TOGGLE WITH LABEL
// ============================================================================

export const LabeledThemeToggle: React.FC<ThemeToggleProps> = ({ className }) => {
  const [theme, setTheme] = React.useState<"dark" | "light">("dark");
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
    const savedTheme = localStorage.getItem("theme") as "dark" | "light" | null;
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const initialTheme = savedTheme || (prefersDark ? "dark" : "light");
    setTheme(initialTheme);
    document.documentElement.setAttribute("data-theme", initialTheme);
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === "dark" ? "light" : "dark";
    setTheme(newTheme);
    localStorage.setItem("theme", newTheme);
    document.documentElement.setAttribute("data-theme", newTheme);
  };

  if (!mounted) {
    return null;
  }

  return (
    <div className={cn("flex items-center gap-3", className)}>
      <span className="text-sm font-medium text-[var(--text-secondary)]">
        {theme === "dark" ? "Dark Mode" : "Light Mode"}
      </span>
      <motion.button
        onClick={toggleTheme}
        className={cn(
          "relative flex h-10 w-20 items-center rounded-full",
          "border border-[var(--border-default)] bg-[var(--bg-tertiary)]",
          "transition-all duration-300 hover:border-[var(--accent-purple)]"
        )}
        whileTap={{ scale: 0.95 }}
        aria-label="Toggle theme"
      >
        <motion.div
          className="absolute inset-0 rounded-full opacity-20"
          animate={{
            background:
              theme === "dark"
                ? "linear-gradient(135deg, #a855f7 0%, #ec4899 100%)"
                : "linear-gradient(135deg, #14b8a6 0%, #3b82f6 100%)",
          }}
          transition={{ duration: 0.3 }}
        />
        <motion.div
          className="glass-card-strong relative z-10 flex h-8 w-8 items-center justify-center rounded-full shadow-lg"
          animate={{
            x: theme === "dark" ? 4 : 44,
          }}
          transition={{ type: "spring", stiffness: 500, damping: 30 }}
        >
          {theme === "dark" ? (
            <Moon className="h-4 w-4 text-[var(--accent-purple)]" />
          ) : (
            <Sun className="h-4 w-4 text-[var(--accent-teal)]" />
          )}
        </motion.div>
      </motion.button>
    </div>
  );
};
