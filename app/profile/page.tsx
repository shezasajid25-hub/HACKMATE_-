"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import {
  Mail,
  MapPin,
  Globe,
  Edit,
  Save,
  X,
  Camera,
  Plus,
  Trash2,
  Award,
  Code,
  Calendar,
  CheckCircle,
  ExternalLink,
} from "lucide-react";
import {
  GlassCard,
  GlassCardHeader,
  GlassCardTitle,
  GlassCardDescription,
  GlassCardContent,
} from "@/components/ui/glass-card";
import { LoadingSpinner } from "@/components/ui/lottie-animation";
import { staggerContainer, staggerItem } from "@/lib/animations";

interface UserProfile {
  id: string;
  email: string;
  name: string;
  bio: string;
  location: string;
  role: string;
  avatar?: string;
  github?: string;
  linkedin?: string;
  website?: string;
  skills: Array<{
    id: string;
    name: string;
    level: "Beginner" | "Intermediate" | "Advanced" | "Expert";
    yearsOfExperience: number;
  }>;
  achievements: Array<{
    id: string;
    title: string;
    description: string;
    date: string;
    icon: string;
  }>;
  stats: {
    projectsCompleted: number;
    hackathonsWon: number;
    teamsFormed: number;
    skillsEndorsed: number;
  };
}

const SKILL_LEVELS = ["Beginner", "Intermediate", "Advanced", "Expert"] as const;

const COMMON_SKILLS = [
  "React",
  "TypeScript",
  "Node.js",
  "Python",
  "Java",
  "C++",
  "UI/UX Design",
  "Figma",
  "Machine Learning",
  "Data Science",
  "DevOps",
  "AWS",
  "Docker",
  "Kubernetes",
  "GraphQL",
  "MongoDB",
  "PostgreSQL",
  "Redis",
  "Next.js",
  "Vue.js",
  "Angular",
  "Flutter",
  "Swift",
  "Kotlin",
  "Go",
  "Rust",
  "Blockchain",
  "Web3",
];

export default function ProfilePage() {
  const router = useRouter();
  const supabase = createClient();
  const [loading, setLoading] = React.useState(true);
  const [editing, setEditing] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [profile, setProfile] = React.useState<UserProfile | null>(null);
  const [editedProfile, setEditedProfile] = React.useState<UserProfile | null>(null);
  const [newSkill, setNewSkill] = React.useState({
    name: "",
    level: "Intermediate" as const,
    yearsOfExperience: 1,
  });
  const [showSkillForm, setShowSkillForm] = React.useState(false);
  const [avatarFile, setAvatarFile] = React.useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = React.useState<string | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    async function loadProfile() {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!user) {
          router.push("/login");
          return;
        }

        // Mock profile data - replace with actual API call
        const profileData: UserProfile = {
          id: user.id,
          email: user.email || "",
          name: user.user_metadata?.name || "John Doe",
          bio: "Full-stack developer passionate about building innovative solutions. Love hackathons and collaborative projects!",
          location: "San Francisco, CA",
          role: "Senior Software Engineer",
          avatar: user.user_metadata?.avatar_url,
          github: "johndoe",
          linkedin: "johndoe",
          website: "https://johndoe.dev",
          skills: [
            { id: "1", name: "React", level: "Expert", yearsOfExperience: 5 },
            { id: "2", name: "TypeScript", level: "Advanced", yearsOfExperience: 4 },
            { id: "3", name: "Node.js", level: "Advanced", yearsOfExperience: 4 },
            { id: "4", name: "Python", level: "Intermediate", yearsOfExperience: 2 },
            { id: "5", name: "UI/UX Design", level: "Intermediate", yearsOfExperience: 3 },
          ],
          achievements: [
            {
              id: "1",
              title: "HackTech 2023 Winner",
              description: "First place in the AI/ML category",
              date: "2023-11-15",
              icon: "🏆",
            },
            {
              id: "2",
              title: "Top Contributor",
              description: "Most active team member in Q4 2023",
              date: "2023-12-31",
              icon: "⭐",
            },
            {
              id: "3",
              title: "Innovation Award",
              description: "Best innovative solution at Web3 Summit",
              date: "2024-01-20",
              icon: "💡",
            },
          ],
          stats: {
            projectsCompleted: 24,
            hackathonsWon: 5,
            teamsFormed: 12,
            skillsEndorsed: 48,
          },
        };

        setProfile(profileData);
        setEditedProfile(profileData);
      } catch (error) {
        console.error("Error loading profile:", error);
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, [router, supabase]);

  const handleEdit = () => {
    setEditing(true);
    setEditedProfile(profile);
  };

  const handleCancel = () => {
    setEditing(false);
    setEditedProfile(profile);
    setAvatarFile(null);
    setAvatarPreview(null);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Upload avatar if changed
      if (avatarFile) {
        // Upload logic here
        console.log("Uploading avatar:", avatarFile);
      }

      setProfile(editedProfile);
      setEditing(false);
      setAvatarFile(null);
      setAvatarPreview(null);
    } catch (error) {
      console.error("Error saving profile:", error);
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAvatarFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddSkill = () => {
    if (!editedProfile || !newSkill.name) return;

    const skill = {
      id: Date.now().toString(),
      ...newSkill,
    };

    setEditedProfile({
      ...editedProfile,
      skills: [...editedProfile.skills, skill],
    });

    setNewSkill({ name: "", level: "Intermediate", yearsOfExperience: 1 });
    setShowSkillForm(false);
  };

  const handleRemoveSkill = (skillId: string) => {
    if (!editedProfile) return;

    setEditedProfile({
      ...editedProfile,
      skills: editedProfile.skills.filter((s) => s.id !== skillId),
    });
  };

  const getLevelColor = (level: string) => {
    switch (level) {
      case "Expert":
        return "text-[var(--accent-purple)] bg-[var(--accent-purple)]/10";
      case "Advanced":
        return "text-[var(--accent-teal)] bg-[var(--accent-teal)]/10";
      case "Intermediate":
        return "text-[var(--accent-pink)] bg-[var(--accent-pink)]/10";
      default:
        return "text-[var(--text-tertiary)] bg-[var(--bg-tertiary)]";
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg-primary)]">
        <LoadingSpinner size="lg" color="purple" />
      </div>
    );
  }

  if (!profile || !editedProfile) {
    return null;
  }

  const currentProfile = editing ? editedProfile : profile;

  return (
    <div className="min-h-screen bg-[var(--bg-primary)]">
      {/* Header */}
      <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-glass)] backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <button
              onClick={() => router.push("/dashboard")}
              className="text-sm font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--accent-purple)]"
            >
              ← Back to Dashboard
            </button>
            {!editing ? (
              <button
                onClick={handleEdit}
                className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-[var(--accent-purple)] to-[var(--accent-teal)] px-4 py-2 font-semibold text-white transition-all hover:shadow-xl"
              >
                <Edit className="h-4 w-4" />
                Edit Profile
              </button>
            ) : (
              <div className="flex gap-3">
                <button
                  onClick={handleCancel}
                  disabled={saving}
                  className="flex items-center gap-2 rounded-lg border border-[var(--border-default)] px-4 py-2 font-semibold text-[var(--text-primary)] transition-all hover:bg-[var(--bg-secondary)] disabled:opacity-50"
                >
                  <X className="h-4 w-4" />
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-[var(--accent-purple)] to-[var(--accent-teal)] px-4 py-2 font-semibold text-white transition-all hover:shadow-xl disabled:opacity-50"
                >
                  {saving ? (
                    <LoadingSpinner size="sm" color="white" />
                  ) : (
                    <Save className="h-4 w-4" />
                  )}
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="space-y-8"
        >
          {/* Profile Header */}
          <motion.div variants={staggerItem}>
            <GlassCard variant="strong" glow="purple">
              <GlassCardContent className="p-8">
                <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-start">
                  {/* Avatar */}
                  <div className="relative">
                    <div className="h-32 w-32 overflow-hidden rounded-full border-4 border-[var(--accent-purple)] bg-gradient-to-br from-[var(--accent-purple)] to-[var(--accent-teal)]">
                      {avatarPreview || currentProfile.avatar ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={avatarPreview || currentProfile.avatar}
                          alt={currentProfile.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-4xl font-bold text-white">
                          {currentProfile.name.charAt(0)}
                        </div>
                      )}
                    </div>
                    {editing && (
                      <button
                        onClick={() => fileInputRef.current?.click()}
                        className="absolute right-0 bottom-0 rounded-full bg-[var(--accent-purple)] p-2 text-white shadow-lg transition-all hover:bg-[var(--accent-purple-light)]"
                        aria-label="Upload profile picture"
                      >
                        <Camera className="h-5 w-5" />
                      </button>
                    )}
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarChange}
                      className="hidden"
                      aria-label="Profile picture upload"
                    />
                  </div>

                  {/* Profile Info */}
                  <div className="flex-1 text-center sm:text-left">
                    {editing ? (
                      <div className="space-y-4">
                        <input
                          type="text"
                          value={editedProfile.name}
                          onChange={(e) =>
                            setEditedProfile({ ...editedProfile, name: e.target.value })
                          }
                          className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-secondary)] px-4 py-2 text-2xl font-bold text-[var(--text-primary)] focus:border-[var(--accent-purple)] focus:outline-none"
                          placeholder="Your Name"
                        />
                        <input
                          type="text"
                          value={editedProfile.role}
                          onChange={(e) =>
                            setEditedProfile({ ...editedProfile, role: e.target.value })
                          }
                          className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-secondary)] px-4 py-2 text-[var(--text-secondary)] focus:border-[var(--accent-purple)] focus:outline-none"
                          placeholder="Your Role"
                        />
                        <textarea
                          value={editedProfile.bio}
                          onChange={(e) =>
                            setEditedProfile({ ...editedProfile, bio: e.target.value })
                          }
                          rows={3}
                          className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-secondary)] px-4 py-2 text-[var(--text-secondary)] focus:border-[var(--accent-purple)] focus:outline-none"
                          placeholder="Tell us about yourself..."
                        />
                      </div>
                    ) : (
                      <>
                        <h1 className="text-3xl font-bold text-[var(--text-primary)]">
                          {currentProfile.name}
                        </h1>
                        <p className="mt-2 text-lg text-[var(--text-secondary)]">
                          {currentProfile.role}
                        </p>
                        <p className="mt-4 text-[var(--text-secondary)]">{currentProfile.bio}</p>
                      </>
                    )}

                    {/* Contact Info */}
                    <div className="mt-6 flex flex-wrap gap-4 text-sm text-[var(--text-secondary)]">
                      <div className="flex items-center gap-2">
                        <Mail className="h-4 w-4" />
                        {currentProfile.email}
                      </div>
                      {editing ? (
                        <input
                          type="text"
                          value={editedProfile.location}
                          onChange={(e) =>
                            setEditedProfile({ ...editedProfile, location: e.target.value })
                          }
                          className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-secondary)] px-3 py-1 text-[var(--text-secondary)] focus:border-[var(--accent-purple)] focus:outline-none"
                          placeholder="Location"
                        />
                      ) : (
                        <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4" />
                          {currentProfile.location}
                        </div>
                      )}
                    </div>

                    {/* Social Links */}
                    <div className="mt-4 flex flex-wrap gap-3">
                      {editing ? (
                        <>
                          <input
                            type="text"
                            value={editedProfile.github || ""}
                            onChange={(e) =>
                              setEditedProfile({ ...editedProfile, github: e.target.value })
                            }
                            className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-secondary)] px-3 py-1 text-sm text-[var(--text-secondary)] focus:border-[var(--accent-purple)] focus:outline-none"
                            placeholder="GitHub username"
                          />
                          <input
                            type="text"
                            value={editedProfile.linkedin || ""}
                            onChange={(e) =>
                              setEditedProfile({ ...editedProfile, linkedin: e.target.value })
                            }
                            className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-secondary)] px-3 py-1 text-sm text-[var(--text-secondary)] focus:border-[var(--accent-purple)] focus:outline-none"
                            placeholder="LinkedIn username"
                          />
                          <input
                            type="url"
                            value={editedProfile.website || ""}
                            onChange={(e) =>
                              setEditedProfile({ ...editedProfile, website: e.target.value })
                            }
                            className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-secondary)] px-3 py-1 text-sm text-[var(--text-secondary)] focus:border-[var(--accent-purple)] focus:outline-none"
                            placeholder="Website URL"
                          />
                        </>
                      ) : (
                        <>
                          {currentProfile.github && (
                            <a
                              href={`https://github.com/${currentProfile.github}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center gap-2 rounded-lg border border-[var(--border-default)] px-3 py-1 text-sm transition-all hover:border-[var(--accent-purple)] hover:text-[var(--accent-purple)]"
                            >
                              <ExternalLink className="h-4 w-4" />
                              GitHub
                            </a>
                          )}
                          {currentProfile.linkedin && (
                            <a
                              href={`https://linkedin.com/in/${currentProfile.linkedin}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center gap-2 rounded-lg border border-[var(--border-default)] px-3 py-1 text-sm transition-all hover:border-[var(--accent-purple)] hover:text-[var(--accent-purple)]"
                            >
                              <ExternalLink className="h-4 w-4" />
                              LinkedIn
                            </a>
                          )}
                          {currentProfile.website && (
                            <a
                              href={currentProfile.website}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center gap-2 rounded-lg border border-[var(--border-default)] px-3 py-1 text-sm transition-all hover:border-[var(--accent-purple)] hover:text-[var(--accent-purple)]"
                            >
                              <Globe className="h-4 w-4" />
                              Website
                            </a>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </GlassCardContent>
            </GlassCard>
          </motion.div>

          {/* Stats Grid */}
          <motion.div variants={staggerItem} className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <GlassCard variant="strong" className="text-center">
              <GlassCardContent className="py-6">
                <div className="text-3xl font-bold text-[var(--accent-purple)]">
                  {currentProfile.stats.projectsCompleted}
                </div>
                <div className="mt-2 text-sm text-[var(--text-secondary)]">Projects Completed</div>
              </GlassCardContent>
            </GlassCard>
            <GlassCard variant="strong" className="text-center">
              <GlassCardContent className="py-6">
                <div className="text-3xl font-bold text-[var(--accent-teal)]">
                  {currentProfile.stats.hackathonsWon}
                </div>
                <div className="mt-2 text-sm text-[var(--text-secondary)]">Hackathons Won</div>
              </GlassCardContent>
            </GlassCard>
            <GlassCard variant="strong" className="text-center">
              <GlassCardContent className="py-6">
                <div className="text-3xl font-bold text-[var(--accent-pink)]">
                  {currentProfile.stats.teamsFormed}
                </div>
                <div className="mt-2 text-sm text-[var(--text-secondary)]">Teams Formed</div>
              </GlassCardContent>
            </GlassCard>
            <GlassCard variant="strong" className="text-center">
              <GlassCardContent className="py-6">
                <div className="text-3xl font-bold text-[var(--accent-purple)]">
                  {currentProfile.stats.skillsEndorsed}
                </div>
                <div className="mt-2 text-sm text-[var(--text-secondary)]">Skills Endorsed</div>
              </GlassCardContent>
            </GlassCard>
          </motion.div>

          {/* Skills Section */}
          <motion.div variants={staggerItem}>
            <GlassCard variant="strong">
              <GlassCardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <GlassCardTitle>
                      <Code className="mr-2 inline h-6 w-6" />
                      Skills & Expertise
                    </GlassCardTitle>
                    <GlassCardDescription>
                      Your technical skills and proficiency levels
                    </GlassCardDescription>
                  </div>
                  {editing && (
                    <button
                      onClick={() => setShowSkillForm(!showSkillForm)}
                      className="flex items-center gap-2 rounded-lg bg-[var(--accent-purple)] px-4 py-2 text-sm font-semibold text-white transition-all hover:bg-[var(--accent-purple-light)]"
                    >
                      <Plus className="h-4 w-4" />
                      Add Skill
                    </button>
                  )}
                </div>
              </GlassCardHeader>
              <GlassCardContent>
                <AnimatePresence>
                  {editing && showSkillForm && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="mb-6 rounded-lg border border-[var(--border-default)] bg-[var(--bg-secondary)] p-4"
                    >
                      <div className="grid gap-4 sm:grid-cols-3">
                        <div>
                          <label className="mb-2 block text-sm font-medium text-[var(--text-secondary)]">
                            Skill Name
                          </label>
                          <input
                            type="text"
                            list="common-skills"
                            value={newSkill.name}
                            onChange={(e) => setNewSkill({ ...newSkill, name: e.target.value })}
                            className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-tertiary)] px-3 py-2 text-[var(--text-primary)] focus:border-[var(--accent-purple)] focus:outline-none"
                            placeholder="e.g., React"
                          />
                          <datalist id="common-skills">
                            {COMMON_SKILLS.map((skill) => (
                              <option key={skill} value={skill} />
                            ))}
                          </datalist>
                        </div>
                        <div>
                          <label className="mb-2 block text-sm font-medium text-[var(--text-secondary)]">
                            Proficiency Level
                          </label>
                          <select
                            value={newSkill.level}
                            onChange={(e) =>
                              setNewSkill({
                                ...newSkill,
                                level: e.target.value as typeof newSkill.level,
                              })
                            }
                            className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-tertiary)] px-3 py-2 text-[var(--text-primary)] focus:border-[var(--accent-purple)] focus:outline-none"
                          >
                            {SKILL_LEVELS.map((level) => (
                              <option key={level} value={level}>
                                {level}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="mb-2 block text-sm font-medium text-[var(--text-secondary)]">
                            Years of Experience
                          </label>
                          <input
                            type="number"
                            min="0"
                            max="50"
                            value={newSkill.yearsOfExperience}
                            onChange={(e) =>
                              setNewSkill({
                                ...newSkill,
                                yearsOfExperience: parseInt(e.target.value) || 0,
                              })
                            }
                            className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-tertiary)] px-3 py-2 text-[var(--text-primary)] focus:border-[var(--accent-purple)] focus:outline-none"
                          />
                        </div>
                      </div>
                      <div className="mt-4 flex justify-end gap-3">
                        <button
                          onClick={() => setShowSkillForm(false)}
                          className="rounded-lg border border-[var(--border-default)] px-4 py-2 text-sm font-semibold text-[var(--text-primary)] transition-all hover:bg-[var(--bg-tertiary)]"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={handleAddSkill}
                          disabled={!newSkill.name}
                          className="rounded-lg bg-[var(--accent-purple)] px-4 py-2 text-sm font-semibold text-white transition-all hover:bg-[var(--accent-purple-light)] disabled:opacity-50"
                        >
                          Add Skill
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {currentProfile.skills.map((skill, index) => (
                    <motion.div
                      key={skill.id}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: index * 0.05 }}
                      className="group relative rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)]/50 p-4 transition-all hover:border-[var(--accent-purple)] hover:bg-[var(--bg-secondary)]"
                    >
                      {editing && (
                        <button
                          onClick={() => handleRemoveSkill(skill.id)}
                          className="absolute top-2 right-2 rounded-full bg-[var(--error)]/10 p-1 text-[var(--error)] opacity-0 transition-opacity group-hover:opacity-100"
                          aria-label={`Remove ${skill.name}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h4 className="font-semibold text-[var(--text-primary)]">{skill.name}</h4>
                          <div className="mt-2 flex items-center gap-2">
                            <span
                              className={`rounded-full px-2 py-1 text-xs font-medium ${getLevelColor(
                                skill.level
                              )}`}
                            >
                              {skill.level}
                            </span>
                            <span className="text-xs text-[var(--text-tertiary)]">
                              {skill.yearsOfExperience}y exp
                            </span>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </GlassCardContent>
            </GlassCard>
          </motion.div>

          {/* Achievements */}
          <motion.div variants={staggerItem}>
            <GlassCard variant="strong">
              <GlassCardHeader>
                <GlassCardTitle>
                  <Award className="mr-2 inline h-6 w-6" />
                  Achievements & Awards
                </GlassCardTitle>
                <GlassCardDescription>Your accomplishments and recognitions</GlassCardDescription>
              </GlassCardHeader>
              <GlassCardContent>
                <div className="space-y-4">
                  {currentProfile.achievements.map((achievement, index) => (
                    <motion.div
                      key={achievement.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="flex items-start gap-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)]/50 p-4 transition-all hover:border-[var(--accent-purple)] hover:bg-[var(--bg-secondary)]"
                    >
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--accent-purple)]/10 text-2xl">
                        {achievement.icon}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-[var(--text-primary)]">
                          {achievement.title}
                        </h4>
                        <p className="mt-1 text-sm text-[var(--text-secondary)]">
                          {achievement.description}
                        </p>
                        <p className="mt-2 flex items-center gap-1 text-xs text-[var(--text-tertiary)]">
                          <Calendar className="h-3 w-3" />
                          {new Date(achievement.date).toLocaleDateString("en-US", {
                            month: "long",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </p>
                      </div>
                      <CheckCircle className="h-5 w-5 text-[var(--success)]" />
                    </motion.div>
                  ))}
                </div>
              </GlassCardContent>
            </GlassCard>
          </motion.div>
        </motion.div>
      </main>
    </div>
  );
}
