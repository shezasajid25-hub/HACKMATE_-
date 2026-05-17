"use client";

import { useState, useEffect, useRef } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";

export default function SignupForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  const router = useRouter();
  const supabase = createClient();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      // Validate password length
      if (password.length < 8) {
        throw new Error("Password must be at least 8 characters long");
      }

      // Sign up with Supabase
      const { data, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            name,
          },
          emailRedirectTo: `${window.location.origin}/auth/callback?next=/dashboard`,
        },
      });

      if (signUpError) throw signUpError;

      if (data.user) {
        // Check if email confirmation is required
        if (data.user.identities && data.user.identities.length === 0) {
          setError("An account with this email already exists. Please sign in instead.");
        } else {
          setSuccess(true);
          // If email confirmation is disabled, redirect to dashboard
          if (data.session) {
            setTimeout(() => {
              router.push("/dashboard");
              router.refresh();
            }, 2000);
          }
        }
      }
    } catch (err: unknown) {
      const errorMessage =
        err instanceof Error
          ? err.message
          : typeof err === "string"
            ? err
            : "Failed to create account";
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleOAuthSignup = async (provider: "google" | "github") => {
    setLoading(true);
    setError(null);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: `${window.location.origin}/auth/callback?next=/dashboard`,
        },
      });
      if (error) throw error;
    } catch (err: unknown) {
      const errorMessage =
        err instanceof Error ? err.message : typeof err === "string" ? err : "Failed to sign up";
      setError(errorMessage);
      setLoading(false);
    }
  };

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
  }, []);

  // Mouse Tracking
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const x = (e.clientX - window.innerWidth / 2) / 80;
      const y = (e.clientY - window.innerHeight / 2) / 80;
      setMousePos({ x, y });
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#0A0A1A] px-4 font-sans text-[#E2E8F0]">
      <canvas
        ref={canvasRef}
        className="pointer-events-none fixed top-0 left-0 h-full w-full opacity-30"
      />

      {/* FLOATING ROCKET ASTRONAUT - On the right side for desktop */}
      <div
        className="pointer-events-none absolute top-1/2 right-[8%] z-0 hidden -translate-y-1/2 lg:block"
        style={{
          transform: `translate(calc(${mousePos.x}px), calc(-50% + ${mousePos.y}px))`,
        }}
      >
        <div className="animate-float">
          <Image
            src="/mascot_rocket.webp"
            alt="Rocket Mascot"
            width={450}
            height={550}
            priority
            className="object-contain drop-shadow-[0_0_40px_rgba(6,182,212,0.2)]"
          />
        </div>
      </div>

      <div className="relative z-10 w-full max-w-[440px]">
        {/* SIGNUP CARD */}
        <div className="relative z-10 rounded-3xl border border-white/[0.08] bg-[#111122]/90 p-8 shadow-2xl backdrop-blur-2xl md:p-10">
          <h1 className="mb-2 text-center text-3xl font-semibold">Create Account</h1>
          <p className="mb-8 text-center text-[#64748B]">Join HackMate and find your team</p>

          {error && (
            <div className="mb-5 rounded-xl border border-red-500/20 bg-red-500/10 p-4">
              <p className="text-sm text-red-400">{error}</p>
            </div>
          )}

          {success && (
            <div className="mb-5 rounded-xl border border-green-500/20 bg-green-500/10 p-4">
              <p className="text-sm text-green-400">
                Account created successfully! Please check your email to verify your account.
              </p>
            </div>
          )}

          <form onSubmit={handleSignup}>
            <div className="mb-5">
              <label className="mb-2 block text-sm font-semibold text-slate-300">Name</label>
              <input
                type="text"
                placeholder="Your name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-[12px] border border-white/[0.12] bg-white/[0.06] px-4 py-3.5 text-[#E2E8F0] transition-all focus:border-purple-500 focus:ring-1 focus:ring-purple-500 focus:outline-none"
              />
            </div>

            <div className="mb-5">
              <label className="mb-2 block text-sm font-semibold text-slate-300">Email</label>
              <input
                type="email"
                placeholder="you@example.com"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-[12px] border border-white/[0.12] bg-white/[0.06] px-4 py-3.5 text-[#E2E8F0] transition-all focus:border-purple-500 focus:ring-1 focus:ring-purple-500 focus:outline-none"
              />
            </div>

            <div className="mb-6">
              <label className="mb-2 block text-sm font-semibold text-slate-300">Password</label>
              <input
                type="password"
                placeholder="••••••••"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-[12px] border border-white/[0.12] bg-white/[0.06] px-4 py-3.5 text-[#E2E8F0] transition-all focus:border-purple-500 focus:ring-1 focus:ring-purple-500 focus:outline-none"
              />
              <p className="mt-1 text-xs text-[#64748B]">Must be at least 8 characters</p>
            </div>

            <button
              type="submit"
              disabled={loading || success}
              className="w-full rounded-xl bg-purple-600 py-3.5 font-semibold text-white transition-all hover:bg-purple-700 active:scale-[0.98] disabled:opacity-50"
            >
              {loading ? "Creating Account..." : "Sign Up"}
            </button>
          </form>

          <div className="my-6 flex items-center text-sm text-[#64748B]">
            <div className="h-px flex-1 bg-white/[0.12]"></div>
            <span className="mx-3 whitespace-nowrap">or continue with</span>
            <div className="h-px flex-1 bg-white/[0.12]"></div>
          </div>

          <div className="mb-6 flex gap-3">
            <button
              onClick={() => handleOAuthSignup("google")}
              disabled={loading || success}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-white/[0.12] bg-white/[0.06] py-3 transition-colors hover:bg-white/[0.1] disabled:opacity-50"
            >
              Google
            </button>
            <button
              onClick={() => handleOAuthSignup("github")}
              disabled={loading || success}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-white/[0.12] bg-white/[0.06] py-3 transition-colors hover:bg-white/[0.1] disabled:opacity-50"
            >
              GitHub
            </button>
          </div>

          <div className="text-center text-sm text-[#64748B]">
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-purple-400 hover:underline">
              Log in
            </Link>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes float {
          0%,
          100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-20px);
          }
        }
        .animate-float {
          animation: float 6s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}
