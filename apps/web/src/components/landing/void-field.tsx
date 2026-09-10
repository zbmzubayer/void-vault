"use client";

import { useEffect, useRef } from "react";

import { cn } from "@/lib/cn";

type VoidFieldProps = {
  className?: string;
  density?: number;
  interactive?: boolean;
};

type Particle = {
  angle: number;
  radius: number;
  speed: number;
  size: number;
  alpha: number;
  wobble: number;
};

export function VoidField({ className, density = 120, interactive = true }: VoidFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;
    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const mouse = { x: 0.5, y: 0.42 };
    const target = { x: 0.5, y: 0.42 };

    const isMobile = window.matchMedia("(max-width: 768px)").matches;
    const count = isMobile ? Math.floor(density * 0.45) : density;

    const particles: Particle[] = Array.from({ length: count }, (_, i) => ({
      angle: Math.random() * Math.PI * 2,
      radius: 40 + Math.random() * 320 + (i % 5) * 18,
      speed: 0.0006 + Math.random() * 0.0022,
      size: 0.6 + Math.random() * 1.7,
      alpha: 0.25 + Math.random() * 0.65,
      wobble: Math.random() * Math.PI * 2,
    }));

    function resize() {
      const rect = canvas?.getBoundingClientRect();
      if (!canvas || !rect) return;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
      // Resetting canvas dimensions clears it — redraw the static frame
      // for reduced-motion users who otherwise get a blank canvas.
      if (media.matches) drawStatic();
    }

    function onPointerMove(event: PointerEvent) {
      const rect = canvas?.getBoundingClientRect();
      if (!rect) return;
      target.x = (event.clientX - rect.left) / rect.width;
      target.y = (event.clientY - rect.top) / rect.height;
    }

    function drawStatic() {
      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);
      const cx = width * 0.5;
      const cy = height * 0.42;
      drawCore(cx, cy, 0);
    }

    function drawCore(cx: number, cy: number, time: number) {
      if (!ctx) return;
      // Accretion glow
      const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, 190);
      glow.addColorStop(0, "rgba(0,0,0,0.9)");
      glow.addColorStop(0.22, "rgba(139,92,246,0.28)");
      glow.addColorStop(0.45, "rgba(34,211,238,0.1)");
      glow.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, cy, 190, 0, Math.PI * 2);
      ctx.fill();

      // Event horizon
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, 46 + Math.sin(time * 0.001) * 1.5, 0, Math.PI * 2);
      ctx.fillStyle = "#030308";
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = "rgba(167,139,250,0.85)";
      ctx.shadowColor = "rgba(139,92,246,0.8)";
      ctx.shadowBlur = 24;
      ctx.stroke();
      ctx.restore();

      // Thin photon ring
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(cx, cy, 68, 22, -0.35, 0, Math.PI * 2);
      ctx.lineWidth = 1;
      ctx.strokeStyle = "rgba(103,232,249,0.35)";
      ctx.stroke();
      ctx.restore();
    }

    function frame(time: number) {
      if (!ctx) return;
      mouse.x += (target.x - mouse.x) * 0.04;
      mouse.y += (target.y - mouse.y) * 0.04;

      ctx.clearRect(0, 0, width, height);
      const cx = width * (0.5 + (mouse.x - 0.5) * 0.06);
      const cy = height * (0.42 + (mouse.y - 0.42) * 0.08);

      drawCore(cx, cy, time);

      const pull = Math.hypot(mouse.x - 0.5, mouse.y - 0.42);
      for (const p of particles) {
        p.angle += p.speed * (1 + pull * 2.2);
        p.wobble += 0.01;
        const orbit = p.radius + Math.sin(p.wobble) * 6 - pull * 24;
        const x = cx + Math.cos(p.angle) * orbit;
        const y = cy + Math.sin(p.angle) * orbit * 0.62;
        const tw = 0.6 + Math.sin(time * 0.002 + p.wobble * 3) * 0.4;
        ctx.beginPath();
        ctx.arc(x, y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(196,181,253,${(p.alpha * tw).toFixed(3)})`;
        ctx.fill();
      }

      raf = requestAnimationFrame(frame);
    }

    resize();
    if (media.matches) {
      drawStatic();
    } else {
      raf = requestAnimationFrame(frame);
    }

    window.addEventListener("resize", resize);
    const parent = canvas.parentElement;
    if (interactive && parent)
      parent.addEventListener("pointermove", onPointerMove as EventListener);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      if (parent) parent.removeEventListener("pointermove", onPointerMove as EventListener);
    };
  }, [density, interactive]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className={cn("pointer-events-none absolute inset-0 h-full w-full", className)}
    />
  );
}
