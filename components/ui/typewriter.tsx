"use client";

import React from "react";
import { motion } from "framer-motion";

import { cn } from "@/lib/utils";

// ============================================================================
// TYPEWRITER EFFECT COMPONENT
// ============================================================================

export interface TypewriterProps {
  text: string;
  className?: string;
  speed?: number;
  delay?: number;
  cursor?: boolean;
  onComplete?: () => void;
}

export const Typewriter: React.FC<TypewriterProps> = ({
  text,
  className,
  speed = 0.03,
  delay = 0.1,
  cursor = true,
  onComplete,
}) => {
  const [isComplete, setIsComplete] = React.useState(false);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: speed,
        delayChildren: delay,
      },
    },
  };

  const charVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        type: "spring" as const,
        damping: 12,
        stiffness: 200,
      },
    },
  };

  React.useEffect(() => {
    const timer = setTimeout(
      () => {
        setIsComplete(true);
        onComplete?.();
      },
      (text.length * speed + delay) * 1000
    );

    return () => clearTimeout(timer);
  }, [text, speed, delay, onComplete]);

  return (
    <motion.span
      className={cn("inline-flex items-center", className)}
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {text.split("").map((char, index) => (
        <motion.span key={`${char}-${index}`} variants={charVariants} className="inline-block">
          {char === " " ? "\u00A0" : char}
        </motion.span>
      ))}
      {cursor && (
        <motion.span
          className="ml-1 inline-block h-5 w-0.5 bg-[var(--accent-purple)]"
          animate={{
            opacity: isComplete ? [1, 0, 1] : 1,
          }}
          transition={{
            duration: 0.8,
            repeat: isComplete ? Infinity : 0,
            ease: "linear",
          }}
        />
      )}
    </motion.span>
  );
};

// ============================================================================
// TYPEWRITER WITH GRADIENT TEXT
// ============================================================================

export interface GradientTypewriterProps extends TypewriterProps {
  gradient?: "purple" | "teal";
}

export const GradientTypewriter: React.FC<GradientTypewriterProps> = ({
  gradient = "purple",
  className,
  ...props
}) => {
  const gradientClass = gradient === "purple" ? "text-gradient-purple" : "text-gradient-teal";

  return <Typewriter className={cn(gradientClass, "font-semibold", className)} {...props} />;
};

// ============================================================================
// MULTI-LINE TYPEWRITER
// ============================================================================

export interface MultiLineTypewriterProps {
  lines: string[];
  className?: string;
  speed?: number;
  lineDelay?: number;
  onComplete?: () => void;
}

export const MultiLineTypewriter: React.FC<MultiLineTypewriterProps> = ({
  lines,
  className,
  speed = 0.03,
  lineDelay = 0.5,
  onComplete,
}) => {
  const [currentLine, setCurrentLine] = React.useState(0);

  const handleLineComplete = () => {
    if (currentLine < lines.length - 1) {
      setTimeout(() => {
        setCurrentLine((prev) => prev + 1);
      }, lineDelay * 1000);
    } else {
      onComplete?.();
    }
  };

  return (
    <div className={cn("space-y-2", className)}>
      {lines.map((line, index) => (
        <div key={index}>
          {index <= currentLine && (
            <Typewriter
              text={line}
              speed={speed}
              cursor={index === currentLine}
              onComplete={index === currentLine ? handleLineComplete : undefined}
            />
          )}
        </div>
      ))}
    </div>
  );
};

// ============================================================================
// AI SUGGESTION TYPEWRITER (with icon)
// ============================================================================

export interface AISuggestionProps {
  text: string;
  icon?: React.ReactNode;
  className?: string;
  onComplete?: () => void;
}

export const AISuggestion: React.FC<AISuggestionProps> = ({
  text,
  icon,
  className,
  onComplete,
}) => {
  return (
    <motion.div
      className={cn("glass-card flex items-start gap-3 rounded-lg p-4", className)}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      {icon && (
        <motion.div
          className="flex-shrink-0 text-[var(--accent-purple)]"
          animate={{
            scale: [1, 1.1, 1],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          {icon}
        </motion.div>
      )}
      <div className="flex-1">
        <p className="mb-1 text-xs font-medium text-[var(--text-tertiary)]">AI Suggestion</p>
        <Typewriter
          text={text}
          className="text-sm text-[var(--text-primary)]"
          speed={0.02}
          onComplete={onComplete}
        />
      </div>
    </motion.div>
  );
};

// ============================================================================
// TYPING INDICATOR (for loading states)
// ============================================================================

export const TypingIndicator: React.FC<{ className?: string }> = ({ className }) => {
  return (
    <div className={cn("flex items-center gap-1", className)}>
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          className="h-2 w-2 rounded-full bg-[var(--accent-purple)]"
          animate={{
            y: [0, -8, 0],
            opacity: [0.5, 1, 0.5],
          }}
          transition={{
            duration: 0.6,
            repeat: Infinity,
            delay: i * 0.1,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
};
