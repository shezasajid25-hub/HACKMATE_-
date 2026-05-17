"use client";

import * as React from "react";

import { Calendar, Target, ArrowRight, Crown, Shield } from "lucide-react";
import { InteractiveGlassCard } from "@/components/ui/glass-card";

interface TeamMember {
  id: string;
  name: string;
  role: "OWNER" | "ADMIN" | "MEMBER";
  avatar?: string;
}

interface TeamCardProps {
  id: string;
  name: string;
  description?: string;
  eventId?: string;
  eventName?: string;
  maxMembers: number;
  isPublic: boolean;
  members: TeamMember[];
  createdAt: string;
  onClick?: () => void;
}

export function TeamCard({
  id,
  name,
  description,
  eventName,
  maxMembers,
  isPublic,
  members,
  createdAt,
  onClick,
}: TeamCardProps) {
  const _owner = members.find((m) => m.role === "OWNER");
  const memberCount = members.length;
  const spotsLeft = maxMembers - memberCount;

  return (
    <InteractiveGlassCard
      onClick={onClick}
      data-team-id={id}
      className="p-6 hover:shadow-[var(--accent-purple)]/20 hover:shadow-xl"
    >
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h3 className="mb-1 text-xl font-bold text-[var(--text-primary)]">{name}</h3>
            {eventName && (
              <div className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
                <Calendar className="h-4 w-4" />
                <span>{eventName}</span>
              </div>
            )}
          </div>
          <div className="flex items-center gap-2">
            {isPublic ? (
              <span className="rounded-full bg-[var(--accent-teal)]/10 px-3 py-1 text-xs font-medium text-[var(--accent-teal)]">
                Public
              </span>
            ) : (
              <span className="rounded-full bg-[var(--accent-purple)]/10 px-3 py-1 text-xs font-medium text-[var(--accent-purple)]">
                Private
              </span>
            )}
          </div>
        </div>

        {/* Description */}
        {description && (
          <p className="line-clamp-2 text-sm text-[var(--text-secondary)]">{description}</p>
        )}

        {/* Members Preview */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex -space-x-2">
              {members.slice(0, 4).map((member, index) => (
                <div
                  key={member.id}
                  className="relative flex h-8 w-8 items-center justify-center rounded-full border-2 border-[var(--bg-primary)] bg-gradient-to-br from-[var(--accent-purple)] to-[var(--accent-teal)] text-xs font-bold text-white"
                  style={{ zIndex: 4 - index }}
                  title={member.name}
                >
                  {member.name.charAt(0).toUpperCase()}
                  {member.role === "OWNER" && (
                    <Crown className="absolute -top-1 -right-1 h-3 w-3 text-yellow-400" />
                  )}
                  {member.role === "ADMIN" && (
                    <Shield className="absolute -top-1 -right-1 h-3 w-3 text-blue-400" />
                  )}
                </div>
              ))}
              {memberCount > 4 && (
                <div className="relative flex h-8 w-8 items-center justify-center rounded-full border-2 border-[var(--bg-primary)] bg-[var(--bg-secondary)] text-xs font-medium text-[var(--text-secondary)]">
                  +{memberCount - 4}
                </div>
              )}
            </div>
            <div className="text-sm text-[var(--text-secondary)]">
              <span className="font-medium text-[var(--text-primary)]">{memberCount}</span>/
              {maxMembers} members
            </div>
          </div>

          {spotsLeft > 0 && (
            <div className="flex items-center gap-1 text-sm text-[var(--accent-teal)]">
              <Target className="h-4 w-4" />
              <span className="font-medium">{spotsLeft} spots left</span>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-[var(--border-subtle)] pt-4">
          <div className="text-xs text-[var(--text-tertiary)]">
            Created {new Date(createdAt).toLocaleDateString()}
          </div>
          <ArrowRight className="h-5 w-5 text-[var(--accent-purple)] transition-transform group-hover:translate-x-1" />
        </div>
      </div>
    </InteractiveGlassCard>
  );
}
