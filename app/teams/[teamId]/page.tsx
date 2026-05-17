"use client";

import React, { useState, useEffect, useCallback } from "react";
import type { Message } from "@/components/teams/team-chat";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Users,
  MessageSquare,
  CheckSquare,
  FolderOpen,
  Activity,
  Settings,
  ArrowLeft,
  Crown,
  Shield,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { TeamChat } from "@/components/teams/team-chat";
import { TaskBoard } from "@/components/teams/task-board";
import { FileBrowser } from "@/components/teams/file-browser";
import { ActivityFeed } from "@/components/teams/activity-feed";
import { GlassCard, GlassCardContent } from "@/components/ui/glass-card";
import { LoadingSpinner } from "@/components/ui/lottie-animation";

type TabType = "chat" | "tasks" | "files" | "activity" | "members";

interface TeamData {
  id: string;
  name: string;
  description?: string;
  eventId?: string;
  eventName?: string;
  maxMembers: number;
  isPublic: boolean;
  createdAt: string;
  members: Array<{
    id: string;
    userId: string;
    name: string;
    email: string;
    role: "OWNER" | "ADMIN" | "MEMBER";
    joinedAt: string;
  }>;
  currentUserRole?: "OWNER" | "ADMIN" | "MEMBER";
}

export default function TeamPage() {
  const params = useParams();
  const router = useRouter();
  const teamId = params.teamId as string;
  const supabase = createClient();

  const [loading, setLoading] = useState(true);
  const [team, setTeam] = useState<TeamData | null>(null);
  const [activeTab, setActiveTab] = useState<TabType>("chat");
  const [currentUserId, setCurrentUserId] = useState<string>("");

  interface TaskLocal {
    id: string;
    title: string;
    description?: string;
    status: "TODO" | "IN_PROGRESS" | "IN_REVIEW" | "COMPLETED" | "CANCELLED";
    priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
    assignedTo?: { id: string; name: string };
    dueDate?: string;
    createdAt: string;
  }

  interface TeamFileLocal {
    id: string;
    fileName: string;
    fileUrl: string;
    fileSize: number;
    mimeType: string;
    description?: string;
    uploadedBy: { id: string; name: string };
    uploadedAt: string;
  }

  interface RawTask {
    id?: string;
    title?: string;
    description?: string;
    status?: TaskLocal["status"];
    priority?: TaskLocal["priority"];
    assignedTo?: TaskLocal["assignedTo"];
    dueDate?: string;
    createdAt?: string;
  }

  interface RawActivity {
    id?: string;
    activityId?: string;
    activityType?: ActivityLocal["activityType"];
    type?: ActivityLocal["activityType"];
    description?: string;
    message?: string;
    metadata?: ActivityLocal["metadata"];
    user?: ActivityLocal["user"];
    userId?: string;
    userName?: string;
    createdAt?: string;
    timestamp?: string;
  }

  interface ActivityLocal {
    id: string;
    activityType:
      | "MEMBER_JOINED"
      | "MEMBER_LEFT"
      | "MEMBER_ROLE_CHANGED"
      | "TASK_CREATED"
      | "TASK_ASSIGNED"
      | "TASK_COMPLETED"
      | "FILE_UPLOADED"
      | "MESSAGE_SENT"
      | "TEAM_UPDATED";
    description: string;
    metadata?: Record<string, unknown>;
    user: {
      id: string;
      name: string;
    };
    createdAt: string;
  }

  const [messages, setMessages] = useState<Message[]>([]);
  const [tasks, setTasks] = useState<TaskLocal[]>([]);
  const [files, setFiles] = useState<TeamFileLocal[]>([]);
  const [activities, setActivities] = useState<ActivityLocal[]>([]);

  // ✅ FIXED: Moved all load functions above the useEffect that calls them

  const loadMessages = useCallback(async () => {
    try {
      const response = await fetch(`/api/teams/${teamId}/messages`);
      if (response.ok) {
        const data = await response.json();
        setMessages(data.messages || []);
      }
    } catch (error) {
      console.error("Error loading messages:", error);
    }
  }, [teamId]);

  const loadTasks = useCallback(async () => {
    try {
      const response = await fetch(`/api/teams/${teamId}/tasks`);
      if (response.ok) {
        const data = await response.json();
        const parsedTasks = ((data.tasks || []) as RawTask[]).map((task) => ({
          id: task.id ?? "",
          title: task.title ?? "Untitled Task",
          description: task.description,
          status: task.status ?? "TODO",
          priority: task.priority ?? "MEDIUM",
          assignedTo: task.assignedTo,
          dueDate: task.dueDate,
          createdAt: task.createdAt ?? new Date().toISOString(),
        }));
        setTasks(parsedTasks);
      }
    } catch (error) {
      console.error("Error loading tasks:", error);
    }
  }, [teamId]);

  const loadFiles = useCallback(async () => {
    try {
      const response = await fetch(`/api/teams/${teamId}/files`);
      if (response.ok) {
        const data = await response.json();
        setFiles(data.files || []);
      }
    } catch (error) {
      console.error("Error loading files:", error);
    }
  }, [teamId]);

  const loadActivities = useCallback(async () => {
    try {
      const response = await fetch(`/api/teams/${teamId}/activity`);
      if (response.ok) {
        const data = await response.json();
        const parsedActivities = ((data.activities || []) as RawActivity[]).map((item) => ({
          id: item.id ?? item.activityId ?? "",
          activityType: item.activityType ?? item.type ?? "MESSAGE_SENT",
          description: item.description ?? item.message ?? "No activity description",
          metadata: item.metadata,
          user: item.user || { id: item.userId ?? "unknown", name: item.userName ?? "Unknown" },
          createdAt: item.createdAt ?? item.timestamp ?? new Date().toISOString(),
        }));
        setActivities(parsedActivities);
      }
    } catch (error) {
      console.error("Error loading activities:", error);
    }
  }, [teamId]);

  const loadTeamData = useCallback(async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.push("/login");
        return;
      }

      setCurrentUserId(user.id);

      const response = await fetch(`/api/teams/${teamId}`);
      if (!response.ok) throw new Error("Failed to load team");

      const teamData = await response.json();
      setTeam(teamData);

      await Promise.all([loadMessages(), loadTasks(), loadFiles(), loadActivities()]);
    } catch (error) {
      console.error("Error loading team:", error);
    } finally {
      setLoading(false);
    }
  }, [teamId, router, supabase.auth, loadMessages, loadTasks, loadFiles, loadActivities]);

  // ✅ FIXED: useEffect comes after all declarations, with loadTeamData in dep array
  useEffect(() => {
    loadTeamData();
  }, [loadTeamData]);

  const handleSendMessage = async (content: string) => {
    const response = await fetch(`/api/teams/${teamId}/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content }),
    });

    if (response.ok) {
      await loadMessages();
      await loadActivities();
    }
  };

  const handleCreateTask = async (task: unknown) => {
    const response = await fetch(`/api/teams/${teamId}/tasks`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(task),
    });

    if (response.ok) {
      await loadTasks();
      await loadActivities();
    }
  };

  const handleUpdateTask = async (taskId: string, updates: unknown) => {
    const response = await fetch(`/api/teams/${teamId}/tasks/${taskId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updates),
    });

    if (response.ok) {
      await loadTasks();
      await loadActivities();
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    const response = await fetch(`/api/teams/${teamId}/tasks/${taskId}`, {
      method: "DELETE",
    });

    if (response.ok) {
      await loadTasks();
      await loadActivities();
    }
  };

  const handleUploadFile = async (file: File, description?: string) => {
    const formData = new FormData();
    formData.append("file", file);
    if (description) formData.append("description", description);

    const response = await fetch(`/api/teams/${teamId}/files`, {
      method: "POST",
      body: formData,
    });

    if (response.ok) {
      await loadFiles();
      await loadActivities();
    }
  };

  const handleDeleteFile = async (fileId: string) => {
    const response = await fetch(`/api/teams/${teamId}/files/${fileId}`, {
      method: "DELETE",
    });

    if (response.ok) {
      await loadFiles();
      await loadActivities();
    }
  };

  const handleDownloadFile = (file: TeamFileLocal) => {
    window.open(file?.fileUrl, "_blank");
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg-primary)]">
        <LoadingSpinner size="lg" color="purple" />
      </div>
    );
  }

  if (!team) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg-primary)]">
        <div className="text-center">
          <h2 className="mb-2 text-2xl font-bold text-[var(--text-primary)]">Team not found</h2>
          <button
            onClick={() => router.push("/dashboard")}
            className="text-[var(--accent-purple)] hover:text-[var(--accent-purple-light)]"
          >
            Return to dashboard
          </button>
        </div>
      </div>
    );
  }

  const tabs: Array<{ id: TabType; label: string; icon: React.ReactNode }> = [
    { id: "chat", label: "Chat", icon: <MessageSquare className="h-4 w-4" /> },
    { id: "tasks", label: "Tasks", icon: <CheckSquare className="h-4 w-4" /> },
    { id: "files", label: "Files", icon: <FolderOpen className="h-4 w-4" /> },
    { id: "activity", label: "Activity", icon: <Activity className="h-4 w-4" /> },
    { id: "members", label: "Members", icon: <Users className="h-4 w-4" /> },
  ];

  return (
    <div className="min-h-screen bg-[var(--bg-primary)]">
      {/* Header */}
      <div className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--bg-glass)] backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => router.push("/dashboard")}
                className="rounded-lg p-2 text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-secondary)]"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              <div>
                <h1 className="text-xl font-bold text-[var(--text-primary)]">{team.name}</h1>
                {team.eventName && (
                  <p className="text-sm text-[var(--text-secondary)]">{team.eventName}</p>
                )}
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
                <Users className="h-4 w-4" />
                <span>
                  {team.members.length}/{team.maxMembers}
                </span>
              </div>
              {team.currentUserRole === "OWNER" && (
                <button
                  onClick={() => router.push(`/teams/${teamId}/settings`)}
                  className="rounded-lg p-2 text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-secondary)]"
                >
                  <Settings className="h-5 w-5" />
                </button>
              )}
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-1 overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-medium transition-colors ${
                  activeTab === tab.id
                    ? "border-[var(--accent-purple)] text-[var(--accent-purple)]"
                    : "border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.2 }}
        >
          {activeTab === "chat" && (
            <TeamChat
              teamId={teamId}
              currentUserId={currentUserId}
              messages={messages}
              onSendMessage={handleSendMessage}
            />
          )}

          {activeTab === "tasks" && (
            <TaskBoard
              teamId={teamId}
              tasks={tasks}
              onCreateTask={handleCreateTask}
              onUpdateTask={handleUpdateTask}
              onDeleteTask={handleDeleteTask}
            />
          )}

          {activeTab === "files" && (
            <FileBrowser
              teamId={teamId}
              files={files}
              onUpload={handleUploadFile}
              onDelete={handleDeleteFile}
              onDownload={handleDownloadFile}
            />
          )}

          {activeTab === "activity" && <ActivityFeed teamId={teamId} activities={activities} />}

          {activeTab === "members" && (
            <div className="space-y-4">
              <GlassCard>
                <GlassCardContent className="p-6">
                  <div className="space-y-4">
                    {team.members.map((member) => (
                      <div
                        key={member.id}
                        className="flex items-center justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)]/30 p-4"
                      >
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-[var(--accent-purple)] to-[var(--accent-teal)] font-bold text-white">
                            {member.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="font-medium text-[var(--text-primary)]">
                                {member.name}
                              </p>
                              {member.role === "OWNER" && (
                                <Crown className="h-4 w-4 text-yellow-400" />
                              )}
                              {member.role === "ADMIN" && (
                                <Shield className="h-4 w-4 text-blue-400" />
                              )}
                            </div>
                            <p className="text-sm text-[var(--text-secondary)]">{member.email}</p>
                          </div>
                        </div>
                        <span className="text-sm font-medium text-[var(--text-secondary)]">
                          {member.role}
                        </span>
                      </div>
                    ))}
                  </div>
                </GlassCardContent>
              </GlassCard>
            </div>
          )}
        </motion.div>
      </main>
    </div>
  );
}
