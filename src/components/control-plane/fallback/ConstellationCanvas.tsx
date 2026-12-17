/**
 * ConstellationCanvas.tsx
 * 2D Canvas Fallback component rendering exactly 240 particles at 30 FPS.
 * Features: Delta-time throttling, DPR clamping, tab visibility pause, ResizeObserver.
 */

import React, { useEffect, useRef } from "react";
import {
  createConstellationParticles,
  updateConstellationParticles,
  findConstellationFilaments,
  drawConstellation,
  PARTICLE_COUNT,
  type ConstellationParticle,
  type ConstellationTheme,
} from "./constellation-math";

export interface ConstellationCanvasProps {
  className?: string;
  isPaused?: boolean;
  interactive?: boolean;
  particleCount?: number;
}

export default function ConstellationCanvas({
  className = "",
  isPaused = false,
  interactive = true,
  particleCount = PARTICLE_COUNT,
}: ConstellationCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const particlesRef = useRef<ConstellationParticle[]>([]);
  const mouseRef = useRef<{ x: number; y: number } | null>(null);
  const isVisibleRef = useRef<boolean>(true);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    // Theme palette resolver
    const resolveTheme = (): ConstellationTheme => {
      const isDark = document.documentElement.classList.contains("dark");
      if (isDark) {
        return {
          primary: "hsl(184, 51%, 58%)",
          accent: "hsl(38, 87%, 62%)",
          muted: "hsl(202, 18%, 75%)",
          filamentRgb: "87, 204, 211",
        };
      }
      return {
        primary: "hsl(188, 78%, 28%)",
        accent: "hsl(37, 73%, 53%)",
        muted: "hsl(198, 13%, 45%)",
        filamentRgb: "15, 89, 99",
      };
    };

    let theme = resolveTheme();

    // 1. Resize handling with DPR clamping (<= 1.25 for ECO mode)
    let width = container.clientWidth || 800;
    let height = container.clientHeight || 540;

    const handleResize = () => {
      if (!container || !canvas) return;
      width = container.clientWidth;
      height = container.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.25);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.scale(dpr, dpr);

      // Re-initialize particles if empty
      if (particlesRef.current.length === 0) {
        particlesRef.current = createConstellationParticles(width, height, particleCount);
      }
    };

    const resizeObserver = new ResizeObserver(() => handleResize());
    resizeObserver.observe(container);
    handleResize();

    // 2. Throttled 30 FPS Render Loop (~33.33ms interval)
    const TARGET_FPS = 30;
    const FRAME_INTERVAL = 1000 / TARGET_FPS;
    let lastTime = performance.now();
    let rafId: number;

    const loop = (currentTime: number) => {
      rafId = requestAnimationFrame(loop);

      if (isPaused || !isVisibleRef.current) return;

      const elapsed = currentTime - lastTime;
      if (elapsed >= FRAME_INTERVAL) {
        // Delta time modulo subtraction eliminates drift on 120Hz/144Hz screens
        lastTime = currentTime - (elapsed % FRAME_INTERVAL);
        const dt = Math.min(Math.max(elapsed / 1000, 0.016), 0.066);

        updateConstellationParticles(
          particlesRef.current,
          width,
          height,
          dt,
          interactive ? mouseRef.current : null,
        );

        const filaments = findConstellationFilaments(particlesRef.current, width, height, 85);
        drawConstellation(ctx, particlesRef.current, filaments, width, height, theme);
      }
    };

    rafId = requestAnimationFrame(loop);

    // 3. Tab Visibility Listener (0% power when backgrounded)
    const handleVisibilityChange = () => {
      if (document.hidden) {
        isVisibleRef.current = false;
      } else {
        isVisibleRef.current = true;
        lastTime = performance.now(); // Reset lastTime to prevent physics explosion
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    // 4. Viewport Intersection Observer (0% power when scrolled past)
    const intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        isVisibleRef.current = entry.isIntersecting && !document.hidden;
        if (isVisibleRef.current) lastTime = performance.now();
      },
      { threshold: 0.05 },
    );
    intersectionObserver.observe(container);

    // 5. Theme change observer
    const themeMutationObserver = new MutationObserver(() => {
      theme = resolveTheme();
    });
    themeMutationObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    // 6. Pointer interactions
    const handlePointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouseRef.current = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      };
    };

    const handlePointerLeave = () => {
      mouseRef.current = null;
    };

    if (interactive) {
      container.addEventListener("pointermove", handlePointerMove, { passive: true });
      container.addEventListener("pointerleave", handlePointerLeave, { passive: true });
    }

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      themeMutationObserver.disconnect();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      if (interactive) {
        container.removeEventListener("pointermove", handlePointerMove);
        container.removeEventListener("pointerleave", handlePointerLeave);
      }
    };
  }, [isPaused, interactive, particleCount]);

  return (
    <div
      ref={containerRef}
      className={`relative h-full w-full overflow-hidden select-none ${className}`}
      data-testid="constellation-canvas-container"
    >
      <canvas
        ref={canvasRef}
        className="block h-full w-full pointer-events-none"
        aria-hidden="true"
      />
    </div>
  );
}
