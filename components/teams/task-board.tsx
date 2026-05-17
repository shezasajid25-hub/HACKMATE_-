"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  MoreVertical,
  Calendar,
  User,
  Flag,
  CheckCircle2,
  Circle,
  Clock,
  AlertCircle,
} from "lucide-react";
import {
  GlassCard,
  GlassCardHeader,
  GlassCardTitle,
  GlassCardContent,
} from "@/components/ui/glass-card";

type TaskStatus = "TODO" | "IN_PROGRESS" | "IN_REVIEW" | "COMPLETED" | "CANCELLED";
type TaskPriority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";

interface Task {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  assignedTo?: {
    id: string;
    name: string;
  };
  dueDate?: string;
  createdAt: string;
}

interface TaskBoardProps {
  teamId: string;
  tasks: Task[];
  onCreateTask: (task: Partial<Task>) => Promise<void>;
  onUpdateTask: (taskId: string, updates: Partial<Task>) => Promise<void>;
  onDeleteTask: (taskId: string) => Promise<void>;
}

const statusConfig: Record<TaskStatus, { label: string; icon: React.ReactNode; color: string }> = {
  TODO: {
    label: "To Do",
    icon: <Circle className="h-4 w-4" />,
    color: "var(--text-secondary)",
  },
  IN_PROGRESS: {
    label: "In Progress",
    icon: <Clock className="h-4 w-4" />,
    color: "var(--accent-teal)",
  },
  IN_REVIEW: {
    label: "In Review",
    icon: <AlertCircle className="h-4 w-4" />,
    color: "var(--accent-purple)",
  },
  COMPLETED: {
    label: "Completed",
    icon: <CheckCircle2 className="h-4 w-4" />,
    color: "var(--accent-green)",
  },
  CANCELLED: {
    label: "Cancelled",
    icon: <Circle className="h-4 w-4" />,
    color: "var(--text-tertiary)",
  },
};

const priorityConfig: Record<TaskPriority, { label: string; color: string }> = {
  LOW: { label: "Low", color: "var(--text-secondary)" },
  MEDIUM: { label: "Medium", color: "var(--accent-teal)" },
  HIGH: { label: "High", color: "var(--accent-purple)" },
  URGENT: { label: "Urgent", color: "var(--accent-red)" },
};

export function TaskBoard({
  teamId: _teamId,
  tasks,
  onCreateTask,
  onUpdateTask,
  onDeleteTask,
}: TaskBoardProps) {
  const [showNewTaskForm, setShowNewTaskForm] = React.useState(false);
  const [_selectedStatus, _setSelectedStatus] = React.useState<TaskStatus>("TODO");

  const tasksByStatus = React.useMemo(() => {
    const grouped: Record<TaskStatus, Task[]> = {
      TODO: [],
      IN_PROGRESS: [],
      IN_REVIEW: [],
      COMPLETED: [],
      CANCELLED: [],
    };

    tasks.forEach((task) => {
      grouped[task.status].push(task);
    });

    return grouped;
  }, [tasks]);

  const columns: TaskStatus[] = ["TODO", "IN_PROGRESS", "IN_REVIEW", "COMPLETED"];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-[var(--text-primary)]">Task Board</h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">{tasks.length} total tasks</p>
        </div>
        <button
          onClick={() => setShowNewTaskForm(true)}
          className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-[var(--accent-purple)] to-[var(--accent-teal)] px-4 py-2 text-sm font-medium text-white transition-all hover:shadow-[var(--accent-purple)]/30 hover:shadow-lg"
        >
          <Plus className="h-4 w-4" />
          New Task
        </button>
      </div>

      {/* Kanban Board */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        {columns.map((status) => (
          <TaskColumn
            key={status}
            status={status}
            tasks={tasksByStatus[status]}
            onUpdateTask={onUpdateTask}
            onDeleteTask={onDeleteTask}
          />
        ))}
      </div>

      {/* New Task Modal */}
      <AnimatePresence>
        {showNewTaskForm && (
          <TaskFormModal
            onClose={() => setShowNewTaskForm(false)}
            onSubmit={async (task) => {
              await onCreateTask(task);
              setShowNewTaskForm(false);
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function TaskColumn({
  status,
  tasks,
  onUpdateTask,
  onDeleteTask,
}: {
  status: TaskStatus;
  tasks: Task[];
  onUpdateTask: (taskId: string, updates: Partial<Task>) => Promise<void>;
  onDeleteTask: (taskId: string) => Promise<void>;
}) {
  const config = statusConfig[status];

  return (
    <GlassCard className="flex h-full flex-col">
      <GlassCardHeader>
        <div className="flex items-center justify-between">
          <GlassCardTitle className="flex items-center gap-2 text-base">
            <span style={{ color: config.color }}>{config.icon}</span>
            {config.label}
          </GlassCardTitle>
          <span className="text-sm font-medium text-[var(--text-secondary)]">{tasks.length}</span>
        </div>
      </GlassCardHeader>
      <GlassCardContent className="flex-1 space-y-3">
        <AnimatePresence>
          {tasks.map((task) => (
            <TaskCard key={task.id} task={task} onUpdate={onUpdateTask} onDelete={onDeleteTask} />
          ))}
        </AnimatePresence>
        {tasks.length === 0 && (
          <div className="py-8 text-center text-sm text-[var(--text-tertiary)]">No tasks</div>
        )}
      </GlassCardContent>
    </GlassCard>
  );
}

function TaskCard({
  task,
  onUpdate: _onUpdate,
  onDelete: _onDelete,
}: {
  task: Task;
  onUpdate: (taskId: string, updates: Partial<Task>) => Promise<void>;
  onDelete: (taskId: string) => Promise<void>;
}) {
  const [showMenu, setShowMenu] = React.useState(false);
  const priorityColor = priorityConfig[task.priority].color;

  const isOverdue =
    task.dueDate && new Date(task.dueDate) < new Date() && task.status !== "COMPLETED";

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="group relative rounded-lg border border-[var(--border-default)] bg-[var(--bg-secondary)]/50 p-4 transition-all hover:border-[var(--accent-purple)] hover:bg-[var(--bg-secondary)] hover:shadow-lg"
    >
      {/* Priority Indicator */}
      <div
        className="absolute top-0 left-0 h-full w-1 rounded-l-lg"
        style={{ backgroundColor: priorityColor }}
      />

      <div className="pl-2">
        {/* Header */}
        <div className="mb-2 flex items-start justify-between">
          <h4 className="flex-1 pr-2 text-sm font-medium text-[var(--text-primary)]">
            {task.title}
          </h4>
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="rounded p-1 opacity-0 transition-all group-hover:opacity-100 hover:bg-[var(--bg-tertiary)]"
          >
            <MoreVertical className="h-4 w-4 text-[var(--text-secondary)]" />
          </button>
        </div>

        {/* Description */}
        {task.description && (
          <p className="mb-3 line-clamp-2 text-xs text-[var(--text-secondary)]">
            {task.description}
          </p>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            {task.assignedTo && (
              <div className="flex items-center gap-1 text-[var(--text-secondary)]">
                <User className="h-3 w-3" />
                <span>{task.assignedTo.name}</span>
              </div>
            )}
            {task.dueDate && (
              <div
                className={`flex items-center gap-1 ${isOverdue ? "text-red-500" : "text-[var(--text-secondary)]"}`}
              >
                <Calendar className="h-3 w-3" />
                <span>
                  {new Date(task.dueDate).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                  })}
                </span>
              </div>
            )}
          </div>
          <div className="flex items-center gap-1" style={{ color: priorityColor }}>
            <Flag className="h-3 w-3" />
            <span className="font-medium">{priorityConfig[task.priority].label}</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function TaskFormModal({
  onClose,
  onSubmit,
}: {
  onClose: () => void;
  onSubmit: (task: Partial<Task>) => Promise<void>;
}) {
  const [formData, setFormData] = React.useState<Partial<Task>>({
    title: "",
    description: "",
    status: "TODO",
    priority: "MEDIUM",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title?.trim()) return;
    await onSubmit(formData);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg"
      >
        <GlassCard>
          <GlassCardHeader>
            <GlassCardTitle>Create New Task</GlassCardTitle>
          </GlassCardHeader>
          <GlassCardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-medium text-[var(--text-primary)]">
                  Title *
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-secondary)] px-4 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--accent-purple)] focus:ring-2 focus:ring-[var(--accent-purple)]/20 focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-[var(--text-primary)]">
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                  className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-secondary)] px-4 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--accent-purple)] focus:ring-2 focus:ring-[var(--accent-purple)]/20 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-2 block text-sm font-medium text-[var(--text-primary)]">
                    Priority
                  </label>
                  <select
                    value={formData.priority}
                    onChange={(e) =>
                      setFormData({ ...formData, priority: e.target.value as TaskPriority })
                    }
                    className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-secondary)] px-4 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--accent-purple)] focus:ring-2 focus:ring-[var(--accent-purple)]/20 focus:outline-none"
                  >
                    {Object.entries(priorityConfig).map(([key, config]) => (
                      <option key={key} value={key}>
                        {config.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-[var(--text-primary)]">
                    Due Date
                  </label>
                  <input
                    type="date"
                    value={formData.dueDate || ""}
                    onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                    className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-secondary)] px-4 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--accent-purple)] focus:ring-2 focus:ring-[var(--accent-purple)]/20 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 rounded-lg border border-[var(--border-default)] bg-[var(--bg-secondary)] px-4 py-2 text-sm font-medium text-[var(--text-primary)] transition-all hover:bg-[var(--bg-tertiary)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 rounded-lg bg-gradient-to-r from-[var(--accent-purple)] to-[var(--accent-teal)] px-4 py-2 text-sm font-medium text-white transition-all hover:shadow-[var(--accent-purple)]/30 hover:shadow-lg"
                >
                  Create Task
                </button>
              </div>
            </form>
          </GlassCardContent>
        </GlassCard>
      </motion.div>
    </motion.div>
  );
}
