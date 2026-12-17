/**
 * src/components/sections/PortraitHub.tsx
 * Root Platform Node Cyber HUD portrait frame.
 */

import React, { useState } from "react";
import type { Portrait } from "@shared/schema";

export interface PortraitHubProps {
  name?: string;
  role?: string;
  portrait?: Portrait;
}

export default function PortraitHub({
  name = "Crupanshu Udani",
  role = "Platform SRE / MLOps Lead",
  portrait,
}: PortraitHubProps) {
  const primarySrc = portrait?.src ?? "/portrait.webp";
  const fallbackSrc = portrait?.fallbackSrc ?? "/profile-pic.jpeg";
  const altText = portrait?.alt ?? name;
  const roleBadge = portrait?.roleBadge ?? "ROOT PLATFORM NODE (ONLINE)";
  const [imageSrc, setImageSrc] = useState<string>(primarySrc);
  const [imageError, setImageError] = useState(false);

  const hasValidImage = imageSrc && !imageError;

  return (
    <div className="relative flex flex-col items-center justify-center p-2">
      {/* Cyber HUD Frame */}
      <div className="relative w-full max-w-[280px] p-4 border border-violet-500/30 bg-card/90 dark:bg-[#05050f]/85 backdrop-blur-2xl rounded-xl group shadow-md dark:shadow-[0_0_25px_rgba(168,85,247,0.15)] transition-all">
        {/* Tech Corner Bracket Ticks */}
        <div className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-violet-400" />
        <div className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-violet-400" />
        <div className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-violet-400" />
        <div className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-violet-400" />

        {/* HUD Status Header */}
        <div className="flex items-center justify-between text-[10px] font-mono text-violet-600 dark:text-violet-300/80 mb-2 select-none">
          <span className="tracking-widest">TARGET_ID // CU_01</span>
          <span className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-ping" />
            <span className="text-emerald-600 dark:text-emerald-400 font-bold">LOCK</span>
          </span>
        </div>

        {/* Portrait Box */}
        <div className="relative w-full h-64 sm:h-72 rounded-lg border border-violet-500/20 bg-black/60 overflow-hidden flex items-center justify-center">
          {/* Scanline Overlay */}
          <div
            className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%)] bg-[length:100%_4px] opacity-35 z-10"
            aria-hidden="true"
          />

          {hasValidImage ? (
            <img
              src={imageSrc}
              alt={altText}
              onError={() => {
                if (fallbackSrc && imageSrc !== fallbackSrc) {
                  setImageSrc(fallbackSrc);
                } else {
                  setImageError(true);
                }
              }}
              className="w-full h-full object-cover object-top z-0 transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex flex-col items-center justify-center text-center p-3 z-0">
              <div className="w-16 h-16 rounded bg-violet-950/60 border border-violet-500/40 flex items-center justify-center mb-1">
                <span className="font-display font-semibold text-2xl text-violet-300">CU</span>
              </div>
              <span className="text-[10px] font-mono text-violet-400 font-bold uppercase tracking-wider">
                {role}
              </span>
            </div>
          )}
        </div>

        {/* Bottom HUD Coordinate Ticks */}
        <div className="mt-2.5 flex items-center justify-between text-[10px] font-mono text-muted-foreground select-none">
          <span>LAT: 37.7749° N</span>
          <span>GRID: TIER-0</span>
        </div>
      </div>

      {/* Live Status Badge */}
      <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-mono font-semibold text-primary shadow-xs dark:border-cyan-500/30 dark:bg-cyan-950/30 dark:text-cyan-300 dark:shadow-[0_0_12px_rgba(6,182,212,0.2)]">
        <span className="h-2 w-2 rounded-full bg-primary dark:bg-cyan-400 animate-pulse" />
        <span>{roleBadge}</span>
      </div>
    </div>
  );
}
