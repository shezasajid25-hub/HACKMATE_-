"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

export default function Home() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Tracking mouse position for the subtle follow effect
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [_countdown, setCountdown] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [stats, setStats] = useState({ devs: 0, events: 0, match: 0 });

  // 1. Particle background animation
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
        this.x = Math.random() * (canvas?.width || window.innerWidth);
        this.y = Math.random() * (canvas?.height || window.innerHeight);
        this.vx = (Math.random() - 0.5) * 0.5;
        this.vy = (Math.random() - 0.5) * 0.5;
        this.radius = Math.random() * 2 + 1;
        this.color = Math.random() > 0.5 ? "#7C3AED" : "#06B6D4";
      }
      update() {
        this.x += this.vx;
        this.y += this.vy;
        if (this.x < 0 || this.x > (canvas?.width || window.innerWidth)) this.vx *= -1;
        if (this.y < 0 || this.y > (canvas?.height || window.innerHeight)) this.vy *= -1;
      }
      draw() {
        if (!ctx) return;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
      }
    }

    const particles: Particle[] = [];
    for (let i = 0; i < 80; i++) particles.push(new Particle());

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

  // 2. Mouse Tracking Logic (The follow effect)
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      // Divide by 60 to keep the movement very subtle and professional
      const x = (e.clientX - window.innerWidth / 2) / 60;
      const y = (e.clientY - window.innerHeight / 2) / 60;
      setMousePos({ x, y });
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  // 3. Stats/Countdown Logic
  useEffect(() => {
    setStats({ devs: 2400, events: 180, match: 94 });
    const targetDate = new Date();
    targetDate.setDate(targetDate.getDate() + 30);
    const interval = setInterval(() => {
      const now = new Date().getTime();
      const distance = targetDate.getTime() - now;
      setCountdown({
        days: Math.floor(distance / (1000 * 60 * 60 * 24)),
        hours: Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
        minutes: Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((distance % (1000 * 60)) / 1000),
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#0A0A1A] font-sans text-[#E2E8F0]">
      {/* Particle Canvas */}
      <canvas
        ref={canvasRef}
        className="pointer-events-none fixed top-0 left-0 h-full w-full opacity-40"
      />

      <div className="relative z-10 mx-auto max-w-[1400px] px-10">
        <section className="flex min-h-screen items-center justify-between gap-10">
          {/* SMALLER, FLOATING, CURSOR-FOLLOWING MASCOT */}
          <div className="flex flex-1 items-center justify-center">
            <div
              className="relative h-[240px] w-[240px] transition-transform duration-1000 ease-out"
              style={{
                transform: `translate(${mousePos.x}px, ${mousePos.y}px)`,
              }}
            >
              {/* Outer floating wrapper (Weightless space effect) */}
              <div className="flex h-full w-full animate-[spaceFloat_10s_ease-in-out_infinite] flex-col items-center">
                {/* Glow matches the floating movement */}
                <div className="absolute -bottom-6 left-1/2 h-8 w-40 -translate-x-1/2 rounded-full bg-purple-600/10 blur-[50px]" />

                <Image
                  src="/mascot.webp"
                  alt="Astronaut Mascot"
                  width={300}
                  height={300}
                  priority
                  className="object-contain drop-shadow-[0_0_15px_rgba(124,58,237,0.3)] transition-transform duration-500 hover:scale-105"
                />
              </div>
            </div>
          </div>

          {/* Hero Content */}
          <div className="flex flex-1 flex-col gap-6">
            <h1 className="text-6xl leading-tight font-black">
              Find your perfect <br />
              <span className="bg-gradient-to-r from-cyan-400 to-purple-500 bg-clip-text text-transparent">
                hackathon
              </span>{" "}
              team.
            </h1>
            <p className="max-w-lg text-xl text-slate-400">
              The ultimate platform for developers to connect, collaborate, and win. Build something
              legendary with the right crew.
            </p>

            <div className="mt-4 flex flex-col gap-4">
              <div className="flex gap-4">
                <Link
                  href="/events"
                  className="rounded-xl bg-[#7C3AED] px-8 py-4 font-bold text-white shadow-lg shadow-purple-500/20 transition-all hover:bg-[#6D28D9]"
                >
                  Browse Events
                </Link>
                <Link
                  href="/dashboard"
                  className="rounded-xl border border-white/10 px-8 py-4 font-bold transition-all hover:bg-white/5"
                >
                  Find Teammates
                </Link>
              </div>
              <Link
                href="/organizations/login"
                className="rounded-xl border border-cyan-500/30 px-8 py-3 text-center font-semibold text-cyan-400 transition-all hover:bg-cyan-500/10"
              >
                Organization Portal →
              </Link>
            </div>

            {/* Quick Stats */}
            <div className="mt-6 flex gap-8 text-sm font-medium tracking-widest text-slate-500 uppercase">
              <div>
                <span className="text-white">{stats.devs}+</span> Devs
              </div>
              <div>
                <span className="text-white">{stats.events}+</span> Events
              </div>
              <div>
                <span className="text-white">{stats.match}%</span> Match Rate
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Tailwind Custom Animations */}
      <style jsx>{`
        @keyframes spaceFloat {
          0%,
          100% {
            transform: translateY(0) rotate(0deg);
          }
          50% {
            transform: translateY(-15px) rotate(3deg);
          }
        }
      `}</style>
    </div>
  );
}
