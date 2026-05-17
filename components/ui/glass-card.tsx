"use client";

import * as React from "react";
import { motion, HTMLMotionProps } from "framer-motion";
import { cn } from "@/lib/utils";
import { scaleIn } from "@/lib/animations";

export interface GlassCardProps extends HTMLMotionProps<"div"> {
  variant?: "default" | "strong" | "subtle";
  glow?: "none" | "purple" | "teal" | "pink";
  neonBorder?: boolean;
  animated?: boolean;
  children?: React.ReactNode;
}

export const GlassCard = React.forwardRef<HTMLDivElement, GlassCardProps>(
  (
    {
      variant = "default",
      glow = "none",
      neonBorder = false,
      animated = true,
      className,
      children,
      ...props
    },
    ref
  ) => {
    const variantClasses = {
      default: "glass-card",
      strong: "glass-card-strong scanline",
      subtle:
        "bg-[var(--bg-secondary)]/40 backdrop-blur-md border border-[var(--border-subtle)] hover:bg-[var(--bg-secondary)]/60 transition-colors",
    };

    const glowClasses = {
      none: "",
      purple: "glow-purple",
      teal: "glow-teal",
      pink: "shadow-[0_0_20px_var(--accent-pink-glow)]",
    };

    const neonBorderClass = neonBorder
      ? glow === "teal"
        ? "neon-border-teal"
        : "neon-border-purple"
      : "";

    return (
      <motion.div
        ref={ref}
        initial={animated ? "initial" : undefined}
        animate={animated ? "animate" : undefined}
        variants={animated ? scaleIn : undefined}
        className={cn(
          "rounded-[var(--radius-lg)] p-6",
          variantClasses[variant],
          glowClasses[glow],
          neonBorderClass,
          className
        )}
        {...props}
      >
        {children}
      </motion.div>
    );
  }
);
GlassCard.displayName = "GlassCard";

export const GlassCardHeader = ({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) => <div className={cn("flex flex-col space-y-1.5 pb-4", className)}>{children}</div>;

export const GlassCardTitle = ({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) => (
  <h3 className={cn("text-2xl font-semibold text-[var(--text-primary)]", className)}>{children}</h3>
);

export const GlassCardDescription = ({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) => <p className={cn("text-sm text-[var(--text-secondary)]", className)}>{children}</p>;

export const GlassCardContent = ({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) => <div className={cn("pt-0", className)}>{children}</div>;

// ============================================================================
// INTERACTIVE GLASS CARD
// ============================================================================

export const InteractiveGlassCard = ({
  onClick,
  children,
  className,
  glow: _glow = "purple",
  ...props
}: GlassCardProps) => (
  <GlassCard
    whileHover={{
      scale: 1.02,
      boxShadow: _glow === "teal" ? "var(--glow-teal)" : "var(--glow-purple)",
    }}
    whileTap={{ scale: 0.98 }}
    onClick={onClick}
    glow={_glow}
    className={cn("cursor-pointer transition-all duration-300", className)}
    {...props}
  >
    {children}
  </GlassCard>
);

// ============================================================================
// STAT CARD
// ============================================================================

export interface StatCardProps {
  title: string;
  value: string | number;
  change?: string;
  trend?: "up" | "down" | "neutral";
  icon?: React.ReactNode;
  glow?: "purple" | "teal" | "pink";
}

export const StatCard = ({
  title,
  value,
  change,
  trend = "neutral",
  icon,
  glow = "purple",
}: StatCardProps) => {
  const trendColors = {
    up: "text-[var(--success)]",
    down: "text-[var(--error)]",
    neutral: "text-[var(--text-tertiary)]",
  };

  const glowGradient =
    glow === "teal"
      ? "to-[var(--accent-teal-glow)]"
      : glow === "pink"
        ? "to-[var(--accent-pink-glow)]"
        : "to-[var(--accent-purple-glow)]";

  return (
    <GlassCard variant="strong" className="group relative overflow-hidden">
      {/* Background dynamic glow */}
      <div
        className={cn(
          "absolute inset-0 bg-gradient-to-br from-transparent opacity-5 transition-opacity group-hover:opacity-10",
          glowGradient
        )}
      />

      <div className="relative z-10">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <p className="text-sm font-medium text-[var(--text-secondary)]">{title}</p>
            <p className="text-3xl font-bold text-[var(--text-primary)]">{value}</p>
            {change && (
              <p
                className={cn(
                  "text-sm font-medium",
                  trendColors[trend as keyof typeof trendColors]
                )}
              >
                {change}
              </p>
            )}
          </div>
          {icon && (
            <div className="rounded-lg bg-[var(--accent-purple)]/10 p-3 text-[var(--accent-purple)] transition-transform group-hover:scale-110">
              {icon}
            </div>
          )}
        </div>
      </div>
    </GlassCard>
  );
};
