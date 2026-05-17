"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { GlassCard } from "@/components/ui/glass-card";
import { Button } from "@/components/ui/button";
import {
  Heart,
  MessageCircle,
  Eye,
  ExternalLink,
  Share2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

interface Project {
  id: string;
  title: string;
  description: string;
  shortDesc: string;
  coverImage: string;
  images: string[];
  techStack: string[];
  tags: string[];
  githubUrl: string;
  liveUrl: string;
  videoUrl: string;
  likeCount: number;
  commentCount: number;
  viewCount: number;
  user: {
    id: string;
    name: string;
    avatar: string;
    bio: string;
    githubUrl: string;
  };
  team?: {
    id: string;
    name: string;
    description: string;
    members: Array<{
      user: {
        id: string;
        name: string;
        avatar: string;
      };
    }>;
  };
  likes: Array<{
    userId: string;
  }>;
  comments: Array<{
    id: string;
    content: string;
    createdAt: string;
    user: {
      id: string;
      name: string;
      avatar: string;
    };
  }>;
  createdAt: string;
}

export default function ProjectDetailPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = params.projectId as string;

  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isLiked, setIsLiked] = useState(false);
  const [newComment, setNewComment] = useState("");
  const [submittingComment, setSubmittingComment] = useState(false);

  // ✅ FIXED: Moved fetchProject above the useEffect that calls it
  const fetchProject = useCallback(async () => {
    try {
      const response = await fetch(`/api/projects/${projectId}`);
      const data = await response.json();

      if (response.ok) {
        setProject(data);
        // Check if current user has liked (you'd need to get current user ID)
        // setIsLiked(data.likes.some(like => like.userId === currentUserId));
      } else {
        router.push("/projects");
      }
    } catch (error) {
      console.error("Error fetching project:", error);
    } finally {
      setLoading(false);
    }
  }, [projectId, router]);

  // ✅ FIXED: useEffect comes after fetchProject declaration, with it in the dependency array
  useEffect(() => {
    fetchProject();
  }, [fetchProject]);

  const handleLike = async () => {
    try {
      const method = isLiked ? "DELETE" : "POST";
      const response = await fetch(`/api/projects/${projectId}/like`, { method });

      if (response.ok) {
        setIsLiked(!isLiked);
        if (project) {
          setProject({
            ...project,
            likeCount: isLiked ? project.likeCount - 1 : project.likeCount + 1,
          });
        }
      }
    } catch (error) {
      console.error("Error toggling like:", error);
    }
  };

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    setSubmittingComment(true);
    try {
      const response = await fetch(`/api/projects/${projectId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: newComment }),
      });

      if (response.ok) {
        const comment = await response.json();
        if (project) {
          setProject({
            ...project,
            comments: [comment, ...project.comments],
            commentCount: project.commentCount + 1,
          });
        }
        setNewComment("");
      }
    } catch (error) {
      console.error("Error submitting comment:", error);
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: project?.title,
          text: project?.shortDesc,
          url: window.location.href,
        });
      } catch (error) {
        console.error("Error sharing:", error);
      }
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(window.location.href);
      alert("Link copied to clipboard!");
    }
  };

  const nextImage = () => {
    if (project && project.images.length > 0) {
      setCurrentImageIndex((prev) => (prev + 1) % project.images.length);
    }
  };

  const prevImage = () => {
    if (project && project.images.length > 0) {
      setCurrentImageIndex((prev) => (prev - 1 + project.images.length) % project.images.length);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 px-4 py-12">
        <div className="mx-auto max-w-6xl">
          <GlassCard className="h-96 animate-pulse" />
        </div>
      </div>
    );
  }

  if (!project) {
    return null;
  }

  const allImages = [project.coverImage, ...project.images].filter(Boolean);

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 px-4 py-12">
      <div className="mx-auto max-w-6xl">
        {/* Back Button */}
        <Link href="/projects">
          <Button className="mb-6 bg-white/10 hover:bg-white/20">
            <ChevronLeft className="mr-2 h-4 w-4" />
            Back to Projects
          </Button>
        </Link>

        {/* Main Content */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Left Column - Images and Details */}
          <div className="space-y-6 lg:col-span-2">
            {/* Image Carousel */}
            {allImages.length > 0 && (
              <GlassCard className="overflow-hidden">
                <div className="relative h-96">
                  <Image
                    src={allImages[currentImageIndex]}
                    alt={project.title}
                    fill
                    className="object-cover"
                  />
                  {allImages.length > 1 && (
                    <>
                      <button
                        onClick={prevImage}
                        className="absolute top-1/2 left-4 -translate-y-1/2 rounded-full bg-black/50 p-2 text-white hover:bg-black/70"
                      >
                        <ChevronLeft className="h-6 w-6" />
                      </button>
                      <button
                        onClick={nextImage}
                        className="absolute top-1/2 right-4 -translate-y-1/2 rounded-full bg-black/50 p-2 text-white hover:bg-black/70"
                      >
                        <ChevronRight className="h-6 w-6" />
                      </button>
                      <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-2">
                        {allImages.map((_, index) => (
                          <button
                            key={index}
                            onClick={() => setCurrentImageIndex(index)}
                            className={`h-2 w-2 rounded-full ${
                              index === currentImageIndex ? "bg-white" : "bg-white/50"
                            }`}
                          />
                        ))}
                      </div>
                    </>
                  )}
                </div>
              </GlassCard>
            )}

            {/* Project Info */}
            <GlassCard className="p-8">
              <h1 className="mb-4 text-4xl font-bold text-white">{project.title}</h1>

              {/* Stats and Actions */}
              <div className="mb-6 flex items-center justify-between">
                <div className="flex items-center gap-6 text-gray-300">
                  <span className="flex items-center gap-2">
                    <Eye className="h-5 w-5" />
                    {project.viewCount}
                  </span>
                  <span className="flex items-center gap-2">
                    <Heart className="h-5 w-5" />
                    {project.likeCount}
                  </span>
                  <span className="flex items-center gap-2">
                    <MessageCircle className="h-5 w-5" />
                    {project.commentCount}
                  </span>
                </div>

                <div className="flex gap-2">
                  <Button
                    onClick={handleLike}
                    className={`${
                      isLiked ? "bg-red-500 hover:bg-red-600" : "bg-white/10 hover:bg-white/20"
                    }`}
                  >
                    <Heart className={`h-4 w-4 ${isLiked ? "fill-current" : ""}`} />
                  </Button>
                  <Button onClick={handleShare} className="bg-white/10 hover:bg-white/20">
                    <Share2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {/* Description */}
              <div className="prose prose-invert mb-6 max-w-none">
                <p className="whitespace-pre-wrap text-gray-300">{project.description}</p>
              </div>

              {/* Tech Stack */}
              <div className="mb-6">
                <h3 className="mb-3 text-xl font-semibold text-white">Tech Stack</h3>
                <div className="flex flex-wrap gap-2">
                  {project.techStack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-full border border-purple-500/30 bg-purple-500/20 px-3 py-1 text-purple-300"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              {/* Links */}
              <div className="flex gap-4">
                {project.githubUrl && (
                  <a href={project.githubUrl} target="_blank" rel="noopener noreferrer">
                    <Button className="bg-gradient-to-r from-gray-700 to-gray-900">
                      <ExternalLink className="mr-2 h-4 w-4" />
                      GitHub
                    </Button>
                  </a>
                )}
                {project.liveUrl && (
                  <a href={project.liveUrl} target="_blank" rel="noopener noreferrer">
                    <Button className="bg-gradient-to-r from-green-600 to-blue-600">
                      <ExternalLink className="mr-2 h-4 w-4" />
                      Live Demo
                    </Button>
                  </a>
                )}
              </div>
            </GlassCard>

            {/* Comments Section */}
            <GlassCard className="p-8">
              <h3 className="mb-6 text-2xl font-bold text-white">
                Comments ({project.commentCount})
              </h3>

              {/* Comment Form */}
              <form onSubmit={handleSubmitComment} className="mb-8">
                <textarea
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Add a comment..."
                  className="w-full resize-none rounded-lg border border-white/20 bg-white/10 px-4 py-3 text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500 focus:outline-none"
                  rows={3}
                />
                <Button
                  type="submit"
                  disabled={submittingComment || !newComment.trim()}
                  className="mt-2 bg-gradient-to-r from-purple-600 to-blue-600"
                >
                  {submittingComment ? "Posting..." : "Post Comment"}
                </Button>
              </form>

              {/* Comments List */}
              <div className="space-y-4">
                {project.comments.map((comment) => (
                  <div key={comment.id} className="flex gap-4">
                    {comment.user.avatar ? (
                      <Image
                        src={comment.user.avatar}
                        alt={comment.user.name}
                        width={40}
                        height={40}
                        className="rounded-full"
                      />
                    ) : (
                      <div className="h-10 w-10 rounded-full bg-gradient-to-br from-purple-500 to-blue-500" />
                    )}
                    <div className="flex-1">
                      <div className="mb-1 flex items-center gap-2">
                        <span className="font-semibold text-white">{comment.user.name}</span>
                        <span className="text-sm text-gray-400">
                          {new Date(comment.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-gray-300">{comment.content}</p>
                    </div>
                  </div>
                ))}
              </div>
            </GlassCard>
          </div>

          {/* Right Column - Author and Team Info */}
          <div className="space-y-6">
            {/* Author Card */}
            <GlassCard className="p-6">
              <h3 className="mb-4 text-xl font-bold text-white">Created By</h3>
              <div className="mb-4 flex items-center gap-3">
                {project.user.avatar ? (
                  <Image
                    src={project.user.avatar}
                    alt={project.user.name}
                    width={48}
                    height={48}
                    className="rounded-full"
                  />
                ) : (
                  <div className="h-12 w-12 rounded-full bg-gradient-to-br from-purple-500 to-blue-500" />
                )}
                <div>
                  <Link href={`/profile/${project.user.id}`}>
                    <h4 className="font-semibold text-white hover:text-purple-300">
                      {project.user.name}
                    </h4>
                  </Link>
                </div>
              </div>
              {project.user.bio && <p className="mb-4 text-sm text-gray-300">{project.user.bio}</p>}
              {project.user.githubUrl && (
                <a href={project.user.githubUrl} target="_blank" rel="noopener noreferrer">
                  <Button className="w-full bg-white/10 hover:bg-white/20">
                    View GitHub Profile
                  </Button>
                </a>
              )}
            </GlassCard>

            {/* Team Card */}
            {project.team && (
              <GlassCard className="p-6">
                <h3 className="mb-4 text-xl font-bold text-white">Team</h3>
                <Link href={`/teams/${project.team.id}`}>
                  <h4 className="mb-2 font-semibold text-white hover:text-purple-300">
                    {project.team.name}
                  </h4>
                </Link>
                {project.team.description && (
                  <p className="mb-4 text-sm text-gray-300">{project.team.description}</p>
                )}
                <div className="space-y-2">
                  {project.team.members.map((member) => (
                    <div key={member.user.id} className="flex items-center gap-2">
                      {member.user.avatar ? (
                        <Image
                          src={member.user.avatar}
                          alt={member.user.name}
                          width={32}
                          height={32}
                          className="rounded-full"
                        />
                      ) : (
                        <div className="h-8 w-8 rounded-full bg-gradient-to-br from-purple-500 to-blue-500" />
                      )}
                      <span className="text-sm text-gray-300">{member.user.name}</span>
                    </div>
                  ))}
                </div>
              </GlassCard>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
