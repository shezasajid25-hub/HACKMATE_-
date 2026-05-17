"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  UserPlus,
  UserMinus,
  Shield,
  CheckCircle2,
  FileUp,
  MessageSquare,
  Edit,
  Clock,
  Activity as ActivityIcon,
} from "lucide-react";
import {
  GlassCard,
  GlassCardHeader,
  GlassCardTitle,
  GlassCardContent,
} from "@/components/ui/glass-card";

type ActivityType =
  | "MEMBER_JOINED"
  | "MEMBER_LEFT"
  | "MEMBER_ROLE_CHANGED"
  | "TASK_CREATED"
  | "TASK_ASSIGNED"
  | "TASK_COMPLETED"
  | "FILE_UPLOADED"
  | "MESSAGE_SENT"
  | "TEAM_UPDATED";

interface Activity {
  id: string;
  activityType: ActivityType;
  description: string;
  metadata?: Record<string, unknown>;
  user: {
    id: string;
    name: string;
  };
  createdAt: string;
}

interface ActivityFeedProps {
  teamId: string;
  activities: Activity[];
  onLoadMore?: () => void;
  hasMore?: boolean;
  loading?: boolean;
}

const activityConfig: Record<
  ActivityType,
  { icon: React.ReactNode; color: string; bgColor: string }
> = {
  MEMBER_JOINED: {
    icon: <UserPlus className="h-4 w-4" />,
    color: "var(--accent-teal)",
    bgColor: "var(--accent-teal)/10",
  },
  MEMBER_LEFT: {
    icon: <UserMinus className="h-4 w-4" />,
    color: "var(--text-secondary)",
    bgColor: "var(--bg-secondary)",
  },
  MEMBER_ROLE_CHANGED: {
    icon: <Shield className="h-4 w-4" />,
    color: "var(--accent-purple)",
    bgColor: "var(--accent-purple)/10",
  },
  TASK_CREATED: {
    icon: <Edit className="h-4 w-4" />,
    color: "var(--accent-purple)",
    bgColor: "var(--accent-purple)/10",
  },
  TASK_ASSIGNED: {
    icon: <UserPlus className="h-4 w-4" />,
    color: "var(--accent-teal)",
    bgColor: "var(--accent-teal)/10",
  },
  TASK_COMPLETED: {
    icon: <CheckCircle2 className="h-4 w-4" />,
    color: "var(--accent-green)",
    bgColor: "var(--accent-green)/10",
  },
  FILE_UPLOADED: {
    icon: <FileUp className="h-4 w-4" />,
    color: "var(--accent-purple)",
    bgColor: "var(--accent-purple)/10",
  },
  MESSAGE_SENT: {
    icon: <MessageSquare className="h-4 w-4" />,
    color: "var(--text-secondary)",
    bgColor: "var(--bg-secondary)",
  },
  TEAM_UPDATED: {
    icon: <Edit className="h-4 w-4" />,
    color: "var(--accent-purple)",
    bgColor: "var(--accent-purple)/10",
  },
};

export function ActivityFeed({
  teamId: _teamId,
  activities,
  onLoadMore,
  hasMore = false,
  loading = false,
}: ActivityFeedProps) {
  const groupedActivities = React.useMemo(() => {
    const groups: Record<string, Activity[]> = {};

    activities.forEach((activity) => {
      const date = new Date(activity.createdAt);
      const today = new Date();
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);

      let groupKey: string;
      if (date.toDateString() === today.toDateString()) {
        groupKey = "Today";
      } else if (date.toDateString() === yesterday.toDateString()) {
        groupKey = "Yesterday";
      } else {
        groupKey = date.toLocaleDateString("en-US", {
          month: "long",
          day: "numeric",
          year: date.getFullYear() !== today.getFullYear() ? "numeric" : undefined,
        });
      }

      if (!groups[groupKey]) {
        groups[groupKey] = [];
      }
      groups[groupKey].push(activity);
    });

    return groups;
  }, [activities]);

  return (
    <GlassCard>
      <GlassCardHeader>
        <div className="flex items-center justify-between">
          <GlassCardTitle className="flex items-center gap-2">
            <ActivityIcon className="h-5 w-5" />
            Activity Feed
          </GlassCardTitle>
          <span className="text-sm text-[var(--text-secondary)]">
            {activities.length} activities
          </span>
        </div>
      </GlassCardHeader>
      <GlassCardContent>
        <div className="space-y-6">
          {Object.entries(groupedActivities).map(([date, dateActivities]) => (
            <div key={date}>
              {/* Date Header */}
              <div className="sticky top-0 z-10 mb-4 bg-[var(--bg-primary)]/80 py-2 backdrop-blur-sm">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">{date}</h3>
              </div>

              {/* Activities */}
              <div className="space-y-3">
                <AnimatePresence>
                  {dateActivities.map((activity, index) => (
                    <ActivityItem key={activity.id} activity={activity} index={index} />
                  ))}
                </AnimatePresence>
              </div>
            </div>
          ))}

          {/* Load More */}
          {hasMore && onLoadMore && (
            <button
              onClick={onLoadMore}
              disabled={loading}
              className="w-full py-3 text-sm font-medium text-[var(--accent-purple)] transition-colors hover:text-[var(--accent-purple-light)] disabled:opacity-50"
            >
              {loading ? "Loading..." : "Load more activities"}
            </button>
          )}

          {activities.length === 0 && (
            <div className="py-12 text-center">
              <ActivityIcon className="mx-auto mb-4 h-12 w-12 text-[var(--text-tertiary)]" />
              <p className="text-[var(--text-secondary)]">No activities yet</p>
            </div>
          )}
        </div>
      </GlassCardContent>
    </GlassCard>
  );
}

function ActivityItem({ activity, index }: { activity: Activity; index: number }) {
  const config = activityConfig[activity.activityType];
  const timeAgo = getTimeAgo(activity.createdAt);

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ delay: index * 0.05 }}
      className="flex items-start gap-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)]/30 p-4 transition-all hover:border-[var(--accent-purple)]/30 hover:bg-[var(--bg-secondary)]/50"
    >
      {/* Icon */}
      <div
        className="flex-shrink-0 rounded-full p-2"
        style={{
          color: config.color,
          backgroundColor: config.bgColor,
        }}
      >
        {config.icon}
      </div>

      {/* Content */}
      <div className="min-w-0 flex-1">
        <p className="text-sm text-[var(--text-primary)]">
          <span className="font-medium">{activity.user.name}</span>{" "}
          <span className="text-[var(--text-secondary)]">{activity.description}</span>
        </p>

        {/* Metadata */}
        {activity.metadata && Object.keys(activity.metadata).length > 0 && (
          <div className="mt-2 rounded-lg bg-[var(--bg-tertiary)]/50 p-2">
            {Object.entries(activity.metadata).map(([key, value]) => (
              <div key={key} className="text-xs text-[var(--text-secondary)]">
                <span className="font-medium">{formatMetadataKey(key)}:</span>{" "}
                <span>{String(value)}</span>
              </div>
            ))}
          </div>
        )}

        {/* Timestamp */}
        <div className="mt-2 flex items-center gap-1 text-xs text-[var(--text-tertiary)]">
          <Clock className="h-3 w-3" />
          <span>{timeAgo}</span>
        </div>
      </div>
    </motion.div>
  );
}

function getTimeAgo(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (seconds < 60) return "just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: date.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
  });
}

function formatMetadataKey(key: string): string {
  return key
    .replace(/([A-Z])/g, " $1")
    .replace(/^./, (str) => str.toUpperCase())
    .trim();
}
