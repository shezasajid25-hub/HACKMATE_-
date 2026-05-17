"use client";

import { useState, useEffect, useRef } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import Link from "next/link";

type SignupStep = "credentials" | "profile" | "skills" | "interests";

const SKILL_LEVELS = ["BEGINNER", "INTERMEDIATE", "ADVANCED", "EXPERT"];

const POPULAR_SKILLS = [
  "JavaScript",
  "Python",
  "React",
  "Node.js",
  "TypeScript",
  "Java",
  "C++",
  "Go",
  "Rust",
  "Swift",
  "Kotlin",
  "Flutter",
  "React Native",
  "Vue.js",
  "Angular",
  "Django",
  "Flask",
  "FastAPI",
  "Express",
  "MongoDB",
  "PostgreSQL",
  "MySQL",
  "Redis",
  "Docker",
  "Kubernetes",
  "AWS",
  "Azure",
  "GCP",
  "Machine Learning",
  "AI",
  "Data Science",
  "UI/UX Design",
  "Figma",
  "Product Management",
  "DevOps",
];

const POPULAR_INTERESTS = [
  "Web Development",
  "Mobile Development",
  "Machine Learning",
  "AI",
  "Blockchain",
  "IoT",
  "Cybersecurity",
  "Cloud Computing",
  "DevOps",
  "Data Science",
  "Game Development",
  "AR/VR",
  "Robotics",
  "FinTech",
  "HealthTech",
  "EdTech",
  "Social Impact",
  "Sustainability",
];

export default function EnhancedSignupForm() {
  const [step, setStep] = useState<SignupStep>("credentials");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const router = useRouter();
  const supabase = createClient();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Form data
  const [credentials, setCredentials] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [profile, setProfile] = useState({
    bio: "",
    location: "",
    githubUrl: "",
    linkedinUrl: "",
    portfolioUrl: "",
    lookingForTeam: true,
    availableForHire: false,
  });

  const [skills, setSkills] = useState<
    Array<{ skillName: string; proficiency: string; yearsOfExp: number }>
  >([]);
  const [newSkill, setNewSkill] = useState({
    skillName: "",
    proficiency: "INTERMEDIATE",
    yearsOfExp: 0,
  });

  const [interests, setInterests] = useState<string[]>([]);

  // Particle Background
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    class Particle {
      x: number;
      y: number;
      vx: number;
      vy: number;
      radius: number;
      color: string;
      constructor() {
        this.x = Math.random() * canvas!.width;
        this.y = Math.random() * canvas!.height;
        this.vx = (Math.random() - 0.5) * 0.5;
        this.vy = (Math.random() - 0.5) * 0.5;
        this.radius = Math.random() * 2 + 1;
        this.color = Math.random() > 0.5 ? "#7C3AED" : "#06B6D4";
      }
      update() {
        this.x += this.vx;
        this.y += this.vy;
        if (this.x < 0 || this.x > canvas!.width) this.vx *= -1;
        if (this.y < 0 || this.y > canvas!.height) this.vy *= -1;
      }
      draw() {
        if (!ctx) return;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
      }
    }

    const particles: Particle[] = Array.from({ length: 60 }, () => new Particle());

    function animate() {
      if (!ctx || !canvas) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p) => {
        p.update();
        p.draw();
      });
      requestAnimationFrame(animate);
    }
    animate();

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const handleCredentialsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (credentials.password !== credentials.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (credentials.password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    setStep("profile");
  };

  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStep("skills");
  };

  const handleSkillsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStep("interests");
  };

  const addSkill = () => {
    if (newSkill.skillName.trim()) {
      setSkills([...skills, { ...newSkill }]);
      setNewSkill({ skillName: "", proficiency: "INTERMEDIATE", yearsOfExp: 0 });
    }
  };

  const removeSkill = (index: number) => {
    setSkills(skills.filter((_, i) => i !== index));
  };

  const toggleInterest = (interest: string) => {
    if (interests.includes(interest)) {
      setInterests(interests.filter((i) => i !== interest));
    } else {
      setInterests([...interests, interest]);
    }
  };

  const handleFinalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      // Create Supabase account
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: credentials.email,
        password: credentials.password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback`,
          data: { full_name: credentials.name },
        },
      });

      if (authError) throw authError;

      if (authData.user) {
        if (authData.user.identities && authData.user.identities.length === 0) {
          setError("An account with this email already exists");
          return;
        }

        // Create user profile in database
        const profileResponse = await fetch("/api/users", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: credentials.email,
            name: credentials.name,
            ...profile,
            profileCompleted: true,
          }),
        });

        if (!profileResponse.ok) {
          throw new Error("Failed to create profile");
        }

        const profileData = await profileResponse.json();
        const userId = profileData.data.id;

        // Add skills
        if (skills.length > 0) {
          await fetch(`/api/users/${userId}/skills`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ skills }),
          });
        }

        // Add interests
        if (interests.length > 0) {
          await fetch(`/api/users/${userId}/interests`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ interests }),
          });
        }

        setMessage("Account created successfully! Redirecting to dashboard...");
        setTimeout(() => {
          router.push("/dashboard");
          router.refresh();
        }, 1500);
      }
    } catch (err: unknown) {
      const errorMessage =
        err instanceof Error ? err.message : typeof err === "string" ? err : "Failed to sign up";
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const renderStepIndicator = () => (
    <div className="mb-8 flex items-center justify-center">
      {["credentials", "profile", "skills", "interests"].map((s, index) => (
        <div key={s} className="flex items-center">
          <div
            className={`flex h-10 w-10 items-center justify-center rounded-full font-semibold ${
              step === s
                ? "bg-purple-600 text-white"
                : ["credentials", "profile", "skills", "interests"].indexOf(step) > index
                  ? "bg-green-600 text-white"
                  : "bg-white/10 text-gray-400"
            }`}
          >
            {index + 1}
          </div>
          {index < 3 && <div className="mx-2 h-1 w-12 bg-white/10" />}
        </div>
      ))}
    </div>
  );

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#0A0A1A] font-sans text-[#E2E8F0]">
      <canvas
        ref={canvasRef}
        className="pointer-events-none fixed top-0 left-0 h-full w-full opacity-30"
      />

      <div className="relative z-10 w-full max-w-[600px] px-5 py-10">
        <div className="relative z-10 rounded-3xl border border-white/[0.08] bg-[#111122]/90 p-10 shadow-2xl backdrop-blur-2xl">
          <h1 className="mb-2 text-center text-3xl font-semibold">Join HackMate</h1>
          <p className="mb-8 text-center text-[#64748B]">Create your complete profile</p>

          {renderStepIndicator()}

          {error && (
            <div className="mb-5 rounded-xl border border-red-500/20 bg-red-500/10 p-4">
              <p className="text-sm text-red-400">{error}</p>
            </div>
          )}

          {message && (
            <div className="mb-5 rounded-xl border border-green-500/20 bg-green-500/10 p-4">
              <p className="text-sm text-green-400">{message}</p>
            </div>
          )}

          {/* Step 1: Credentials */}
          {step === "credentials" && (
            <form onSubmit={handleCredentialsSubmit}>
              <div className="space-y-4">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-300">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={credentials.name}
                    onChange={(e) => setCredentials({ ...credentials, name: e.target.value })}
                    className="w-full rounded-[12px] border border-white/[0.12] bg-white/[0.06] px-4 py-3.5 text-[#E2E8F0] focus:border-purple-500 focus:ring-1 focus:ring-purple-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-300">Email</label>
                  <input
                    type="email"
                    required
                    value={credentials.email}
                    onChange={(e) => setCredentials({ ...credentials, email: e.target.value })}
                    className="w-full rounded-[12px] border border-white/[0.12] bg-white/[0.06] px-4 py-3.5 text-[#E2E8F0] focus:border-purple-500 focus:ring-1 focus:ring-purple-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-300">
                    Password
                  </label>
                  <input
                    type="password"
                    required
                    value={credentials.password}
                    onChange={(e) => setCredentials({ ...credentials, password: e.target.value })}
                    className="w-full rounded-[12px] border border-white/[0.12] bg-white/[0.06] px-4 py-3.5 text-[#E2E8F0] focus:border-purple-500 focus:ring-1 focus:ring-purple-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-300">
                    Confirm Password
                  </label>
                  <input
                    type="password"
                    required
                    value={credentials.confirmPassword}
                    onChange={(e) =>
                      setCredentials({ ...credentials, confirmPassword: e.target.value })
                    }
                    className="w-full rounded-[12px] border border-white/[0.12] bg-white/[0.06] px-4 py-3.5 text-[#E2E8F0] focus:border-purple-500 focus:ring-1 focus:ring-purple-500 focus:outline-none"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="mt-6 w-full rounded-xl bg-purple-600 py-3.5 font-semibold text-white hover:bg-purple-700"
              >
                Next: Profile
              </button>
            </form>
          )}

          {/* Step 2: Profile */}
          {step === "profile" && (
            <form onSubmit={handleProfileSubmit}>
              <div className="space-y-4">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-300">Bio</label>
                  <textarea
                    rows={3}
                    value={profile.bio}
                    onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                    className="w-full rounded-[12px] border border-white/[0.12] bg-white/[0.06] px-4 py-3.5 text-[#E2E8F0] focus:border-purple-500 focus:ring-1 focus:ring-purple-500 focus:outline-none"
                    placeholder="Tell us about yourself..."
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-300">
                    Location
                  </label>
                  <input
                    type="text"
                    value={profile.location}
                    onChange={(e) => setProfile({ ...profile, location: e.target.value })}
                    className="w-full rounded-[12px] border border-white/[0.12] bg-white/[0.06] px-4 py-3.5 text-[#E2E8F0] focus:border-purple-500 focus:ring-1 focus:ring-purple-500 focus:outline-none"
                    placeholder="City, Country"
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-300">
                    GitHub URL
                  </label>
                  <input
                    type="url"
                    value={profile.githubUrl}
                    onChange={(e) => setProfile({ ...profile, githubUrl: e.target.value })}
                    className="w-full rounded-[12px] border border-white/[0.12] bg-white/[0.06] px-4 py-3.5 text-[#E2E8F0] focus:border-purple-500 focus:ring-1 focus:ring-purple-500 focus:outline-none"
                    placeholder="https://github.com/username"
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-300">
                    LinkedIn URL
                  </label>
                  <input
                    type="url"
                    value={profile.linkedinUrl}
                    onChange={(e) => setProfile({ ...profile, linkedinUrl: e.target.value })}
                    className="w-full rounded-[12px] border border-white/[0.12] bg-white/[0.06] px-4 py-3.5 text-[#E2E8F0] focus:border-purple-500 focus:ring-1 focus:ring-purple-500 focus:outline-none"
                    placeholder="https://linkedin.com/in/username"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={profile.lookingForTeam}
                    onChange={(e) => setProfile({ ...profile, lookingForTeam: e.target.checked })}
                    className="h-4 w-4"
                  />
                  <label className="text-sm text-slate-300">Looking for team</label>
                </div>
              </div>
              <div className="mt-6 flex gap-3">
                <button
                  type="button"
                  onClick={() => setStep("credentials")}
                  className="flex-1 rounded-xl bg-white/10 py-3.5 font-semibold text-white hover:bg-white/20"
                >
                  Back
                </button>
                <button
                  type="submit"
                  className="flex-1 rounded-xl bg-purple-600 py-3.5 font-semibold text-white hover:bg-purple-700"
                >
                  Next: Skills
                </button>
              </div>
            </form>
          )}

          {/* Step 3: Skills */}
          {step === "skills" && (
            <form onSubmit={handleSkillsSubmit}>
              <div className="space-y-4">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newSkill.skillName}
                    onChange={(e) => setNewSkill({ ...newSkill, skillName: e.target.value })}
                    className="flex-1 rounded-[12px] border border-white/[0.12] bg-white/[0.06] px-4 py-2 text-[#E2E8F0] focus:border-purple-500 focus:outline-none"
                    placeholder="Skill name"
                    list="popular-skills"
                  />
                  <datalist id="popular-skills">
                    {POPULAR_SKILLS.map((skill) => (
                      <option key={skill} value={skill} />
                    ))}
                  </datalist>
                  <select
                    value={newSkill.proficiency}
                    onChange={(e) => setNewSkill({ ...newSkill, proficiency: e.target.value })}
                    className="rounded-[12px] border border-white/[0.12] bg-white/[0.06] px-3 py-2 text-[#E2E8F0]"
                  >
                    {SKILL_LEVELS.map((level) => (
                      <option key={level} value={level}>
                        {level}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={addSkill}
                    className="rounded-xl bg-purple-600 px-4 py-2 hover:bg-purple-700"
                  >
                    Add
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {skills.map((skill, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-2 rounded-lg border border-purple-500/30 bg-purple-600/20 px-3 py-1"
                    >
                      <span className="text-sm">
                        {skill.skillName} ({skill.proficiency})
                      </span>
                      <button
                        type="button"
                        onClick={() => removeSkill(index)}
                        className="text-red-400 hover:text-red-300"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>
              <div className="mt-6 flex gap-3">
                <button
                  type="button"
                  onClick={() => setStep("profile")}
                  className="flex-1 rounded-xl bg-white/10 py-3.5 font-semibold text-white hover:bg-white/20"
                >
                  Back
                </button>
                <button
                  type="submit"
                  className="flex-1 rounded-xl bg-purple-600 py-3.5 font-semibold text-white hover:bg-purple-700"
                >
                  Next: Interests
                </button>
              </div>
            </form>
          )}

          {/* Step 4: Interests */}
          {step === "interests" && (
            <form onSubmit={handleFinalSubmit}>
              <div className="space-y-4">
                <p className="text-sm text-slate-300">Select your interests:</p>
                <div className="flex flex-wrap gap-2">
                  {POPULAR_INTERESTS.map((interest) => (
                    <button
                      key={interest}
                      type="button"
                      onClick={() => toggleInterest(interest)}
                      className={`rounded-lg px-4 py-2 text-sm font-medium transition-all ${
                        interests.includes(interest)
                          ? "bg-purple-600 text-white"
                          : "bg-white/10 text-slate-300 hover:bg-white/20"
                      }`}
                    >
                      {interest}
                    </button>
                  ))}
                </div>
              </div>
              <div className="mt-6 flex gap-3">
                <button
                  type="button"
                  onClick={() => setStep("skills")}
                  className="flex-1 rounded-xl bg-white/10 py-3.5 font-semibold text-white hover:bg-white/20"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 rounded-xl bg-purple-600 py-3.5 font-semibold text-white hover:bg-purple-700 disabled:opacity-50"
                >
                  {loading ? "Creating..." : "Complete Signup"}
                </button>
              </div>
            </form>
          )}

          <div className="mt-6 text-center text-sm text-[#64748B]">
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-purple-400 hover:underline">
              Sign in
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
