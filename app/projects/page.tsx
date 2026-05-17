"use client";

import { useState, useEffect, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { GlassCard } from "@/components/ui/glass-card";
import { Button } from "@/components/ui/button";
import { Heart, MessageCircle, Eye } from "lucide-react";

interface Project {
  id: string;
  title: string;
  shortDesc: string;
  coverImage: string;
  techStack: string[];
  tags: string[];
  likeCount: number;
  commentCount: number;
  viewCount: number;
  user: {
    id: string;
    name: string;
    avatar: string;
  };
  team?: {
    id: string;
    name: string;
  };
  createdAt: string;
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

function ProjectsContent() {
  const searchParams = useSearchParams();
  const [projects, setProjects] = useState<Project[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: searchParams.get("search") || "",
    techStack: searchParams.get("techStack") || "",
    tags: searchParams.get("tags") || "",
    sortBy: searchParams.get("sortBy") || "createdAt",
    sortOrder: searchParams.get("sortOrder") || "desc",
  });

  // ✅ FIXED: Moved fetchProjects above the useEffect that calls it
  const fetchProjects = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: "1",
        limit: "12",
        isPublished: "true",
        ...filters,
      });

      const response = await fetch(`/api/projects?${params}`);
      const data = await response.json();

      if (response.ok) {
        setProjects(data.projects);
        setPagination(data.pagination);
      }
    } catch (error) {
      console.error("Error fetching projects:", error);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  // ✅ FIXED: useEffect comes after fetchProjects declaration, with it in the dependency array
  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  const handleFilterChange = (key: string, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 px-4 py-12">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-12 text-center">
          <h1 className="mb-4 text-5xl font-bold text-white">Project Showcase</h1>
          <p className="text-xl text-gray-300">Discover amazing projects built by our community</p>
        </div>

        {/* Filters */}
        <GlassCard className="mb-8 p-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
            <input
              type="text"
              placeholder="Search projects..."
              value={filters.search}
              onChange={(e) => handleFilterChange("search", e.target.value)}
              className="rounded-lg border border-white/20 bg-white/10 px-4 py-2 text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500 focus:outline-none"
            />

            <input
              type="text"
              placeholder="Tech stack (e.g., React, Node.js)"
              value={filters.techStack}
              onChange={(e) => handleFilterChange("techStack", e.target.value)}
              className="rounded-lg border border-white/20 bg-white/10 px-4 py-2 text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500 focus:outline-none"
            />

            <select
              value={filters.sortBy}
              onChange={(e) => handleFilterChange("sortBy", e.target.value)}
              className="rounded-lg border border-white/20 bg-white/10 px-4 py-2 text-white focus:ring-2 focus:ring-purple-500 focus:outline-none"
            >
              <option value="createdAt">Newest</option>
              <option value="likeCount">Most Liked</option>
              <option value="viewCount">Most Viewed</option>
              <option value="commentCount">Most Discussed</option>
            </select>

            <Button
              onClick={fetchProjects}
              className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
            >
              Apply Filters
            </Button>
          </div>
        </GlassCard>

        {/* Projects Grid */}
        {loading ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[...Array(6)].map((_, i) => (
              <GlassCard key={i} className="h-96 animate-pulse" />
            ))}
          </div>
        ) : projects.length === 0 ? (
          <GlassCard className="p-12 text-center">
            <p className="text-xl text-gray-300">No projects found</p>
          </GlassCard>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {projects.map((project) => (
                <Link key={project.id} href={`/projects/${project.id}`}>
                  <GlassCard className="h-full cursor-pointer overflow-hidden transition-transform duration-300 hover:scale-105">
                    {/* Cover Image */}
                    <div className="relative h-48 bg-gradient-to-br from-purple-600 to-blue-600">
                      {project.coverImage ? (
                        <Image
                          src={project.coverImage}
                          alt={project.title}
                          fill
                          className="object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center">
                          <span className="text-6xl">🚀</span>
                        </div>
                      )}
                    </div>

                    {/* Content */}
                    <div className="p-6">
                      <h3 className="mb-2 line-clamp-1 text-xl font-bold text-white">
                        {project.title}
                      </h3>

                      <p className="mb-4 line-clamp-2 text-sm text-gray-300">
                        {project.shortDesc || "No description available"}
                      </p>

                      {/* Tech Stack */}
                      <div className="mb-4 flex flex-wrap gap-2">
                        {project.techStack.slice(0, 3).map((tech) => (
                          <span
                            key={tech}
                            className="rounded-full border border-purple-500/30 bg-purple-500/20 px-2 py-1 text-xs text-purple-300"
                          >
                            {tech}
                          </span>
                        ))}
                        {project.techStack.length > 3 && (
                          <span className="rounded-full border border-purple-500/30 bg-purple-500/20 px-2 py-1 text-xs text-purple-300">
                            +{project.techStack.length - 3}
                          </span>
                        )}
                      </div>

                      {/* Stats */}
                      <div className="flex items-center justify-between text-sm text-gray-400">
                        <div className="flex items-center gap-4">
                          <span className="flex items-center gap-1">
                            <Heart className="h-4 w-4" />
                            {project.likeCount}
                          </span>
                          <span className="flex items-center gap-1">
                            <MessageCircle className="h-4 w-4" />
                            {project.commentCount}
                          </span>
                          <span className="flex items-center gap-1">
                            <Eye className="h-4 w-4" />
                            {project.viewCount}
                          </span>
                        </div>
                      </div>

                      {/* Author */}
                      <div className="mt-4 flex items-center gap-2 border-t border-white/10 pt-4">
                        {project.user.avatar ? (
                          <Image
                            src={project.user.avatar}
                            alt={project.user.name || "User"}
                            width={24}
                            height={24}
                            className="rounded-full"
                          />
                        ) : (
                          <div className="h-6 w-6 rounded-full bg-gradient-to-br from-purple-500 to-blue-500" />
                        )}
                        <span className="text-sm text-gray-300">
                          {project.user.name || "Anonymous"}
                        </span>
                      </div>
                    </div>
                  </GlassCard>
                </Link>
              ))}
            </div>

            {/* Pagination */}
            {pagination && pagination.totalPages > 1 && (
              <div className="mt-8 flex justify-center gap-2">
                {[...Array(pagination.totalPages)].map((_, i) => (
                  <Button
                    key={i}
                    onClick={() => handleFilterChange("page", String(i + 1))}
                    className={`${pagination.page === i + 1 ? "bg-purple-600" : "bg-white/10"}`}
                  >
                    {i + 1}
                  </Button>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default function ProjectsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 px-4 py-12">
          <div className="text-xl text-white">Loading projects...</div>
        </div>
      }
    >
      <ProjectsContent />
    </Suspense>
  );
}
