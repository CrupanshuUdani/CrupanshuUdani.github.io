/**
 * src/components/simulators/PushPullSimulator.tsx
 * Interactive operational simulator comparing cross-region replication models:
 * Push (45–80m, centralized bottleneck) vs Pull (3–10m, P2P peer streaming mesh).
 * Modulates 3D packet stream velocity in real time.
 */

import React, { useState } from "react";
import { FastForward, Play, Server } from "lucide-react";
import { calculateReplicationMetrics, REPLICATION_SIZES } from "../../data/simulator-presets";
import { sceneStore } from "../../lib/scene-store";

export default function PushPullSimulator() {
  const [mode, setMode] = useState<"push" | "pull">("pull");
  const [selectedSizeGb, setSelectedSizeGb] = useState<number>(500);
  const [isDistributing, setIsDistributing] = useState(false);

  const metrics = calculateReplicationMetrics(selectedSizeGb, mode);

  const triggerDistribution = () => {
    setIsDistributing(true);
    sceneStore.pulsePacketBurst({
      count: mode === "pull" ? 20 : 8,
      speedMultiplier: metrics.speedMultiplier,
      color: metrics.color,
      clusterId: "replication",
    });

    setTimeout(() => {
      setIsDistributing(false);
    }, 1800);
  };

  const handleModeChange = (nextMode: "push" | "pull") => {
    setMode(nextMode);
    const nextMetrics = calculateReplicationMetrics(selectedSizeGb, nextMode);
    sceneStore.pulsePacketBurst({
      count: nextMode === "pull" ? 16 : 6,
      speedMultiplier: nextMetrics.speedMultiplier,
      color: nextMetrics.color,
      clusterId: "replication",
    });
  };

  return (
    <div
      className="panel bento-card rounded-2xl border border-border bg-card/90 p-6 backdrop-blur-2xl shadow-xl transition-colors transition-shadow dark:border-white/10 dark:bg-[#080d1a]/85 hover:border-cyan-500/30"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 dark:border-white/10 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-cyan-400 animate-pulse" />
            <span className="font-mono text-xs font-bold uppercase tracking-widest text-primary dark:text-cyan-300">
              OPERATIONAL SIMULATOR 01 // META SCALE
            </span>
          </div>
          <h3 className="mt-1 font-sans text-xl sm:text-2xl font-semibold tracking-[-0.014em] text-foreground">
            Push vs. Pull Replication Latency
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Cross-region remote storage replication transitioning from master push to peer streaming pull.
          </p>
        </div>

        {/* Mode Toggle */}
        <div className="flex items-center rounded-lg border border-border bg-secondary/70 dark:border-white/10 dark:bg-black/50 p-1">
          <button
            type="button"
            onClick={() => handleModeChange("push")}
            className={`rounded-md px-3 py-1.5 text-xs font-mono font-bold transition-all ${
              mode === "push"
                ? "bg-amber-500/20 text-amber-600 dark:text-amber-300 border border-amber-500/40 shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Push (Legacy 45–80m)
          </button>
          <button
            type="button"
            onClick={() => handleModeChange("pull")}
            className={`rounded-md px-3 py-1.5 text-xs font-mono font-bold transition-all ${
              mode === "pull"
                ? "bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 border border-emerald-500/40 shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Pull (Optimized 3–10m)
          </button>
        </div>
      </div>

      {/* Payload Size Selector */}
      <div className="mt-5">
        <label className="text-xs font-mono font-bold uppercase tracking-wider text-muted-foreground flex justify-between">
          <span>Payload Dataset Size</span>
          <span className="text-primary dark:text-cyan-400 font-bold">{selectedSizeGb >= 1000 ? `${selectedSizeGb / 1000} TB` : `${selectedSizeGb} GB`}</span>
        </label>
        <div className="mt-2 grid grid-cols-4 gap-2">
          {REPLICATION_SIZES.map((size) => (
            <button
              key={size.sizeGb}
              type="button"
              onClick={() => setSelectedSizeGb(size.sizeGb)}
              className={`rounded-lg border px-3 py-2 text-xs font-mono transition-all text-center ${
                selectedSizeGb === size.sizeGb
                  ? "border-primary/60 bg-primary/10 dark:border-cyan-500/60 dark:bg-cyan-950/40 text-primary dark:text-cyan-200 font-bold"
                  : "border-border bg-secondary/50 dark:border-white/5 dark:bg-black/30 text-muted-foreground hover:text-foreground hover:border-border/80"
              }`}
            >
              {size.label}
            </button>
          ))}
        </div>
      </div>

      {/* Visual Replication Pipeline Diagram */}
      <div className="mt-5 rounded-xl border border-border/60 bg-secondary/50 dark:border-white/5 dark:bg-black/40 p-4">
        <div className="flex items-center justify-between text-[11px] font-mono text-muted-foreground mb-3">
          <span className="flex items-center gap-1.5">
            <Server className="h-3.5 w-3.5 text-primary dark:text-cyan-400" />
            <span>PRIMARY DC (US-EAST)</span>
          </span>
          <span className="text-xs font-bold text-foreground">
            {mode === "pull" ? "PEER STREAMING CHUNKS (P2P)" : "CENTRAL MASTER FLUSH"}
          </span>
          <span className="flex items-center gap-1.5">
            <Server className="h-3.5 w-3.5 text-emerald-500 dark:text-emerald-400" />
            <span>REPLICA DC (EU-CENTRAL)</span>
          </span>
        </div>

        {/* Animated replication line */}
        <div className="relative h-2 w-full rounded-full bg-secondary dark:bg-white/10 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              mode === "pull"
                ? "bg-gradient-to-r from-cyan-500 via-emerald-400 to-teal-400"
                : "bg-gradient-to-r from-amber-500 via-orange-500 to-red-500"
            }`}
            style={{
              width: "100%",
              animation: isDistributing
                ? `pulse 0.4s ease-in-out infinite`
                : mode === "pull"
                ? `pulse 2.0s ease-in-out infinite`
                : `none`,
            }}
          />
        </div>
      </div>

      {/* Derived Real-Time Telemetry Metrics */}
      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-border/60 bg-secondary/50 dark:border-white/5 dark:bg-black/30 p-3">
          <p className="text-[10px] font-mono font-bold uppercase tracking-wider text-muted-foreground">
            Distribution Time
          </p>
          <p
            className={`mt-1 font-display text-2xl font-semibold tracking-[-0.02em] tabular-nums ${
              mode === "pull" ? "text-emerald-400" : "text-amber-400"
            }`}
          >
            {metrics.distributionMinutes} min
          </p>
          <p className="text-[10px] text-muted-foreground/80 mt-0.5">
            {mode === "pull" ? "92.3% latency reduction" : "WAN saturation"}
          </p>
        </div>

        <div className="rounded-xl border border-border/60 bg-secondary/50 dark:border-white/5 dark:bg-black/30 p-3">
          <p className="text-[10px] font-mono font-bold uppercase tracking-wider text-muted-foreground">
            Aggregate Throughput
          </p>
          <p className="mt-1 font-display text-2xl font-semibold tracking-[-0.02em] tabular-nums text-foreground">
            {metrics.throughputGbps} Gbps
          </p>
          <p className="text-[10px] text-muted-foreground/80 mt-0.5">
            {mode === "pull" ? "15.3x aggregate bandwidth" : "1.2 Gbps master cap"}
          </p>
        </div>

        <div className="rounded-xl border border-border/60 bg-secondary/50 dark:border-white/5 dark:bg-black/30 p-3">
          <p className="text-[10px] font-mono font-bold uppercase tracking-wider text-muted-foreground">
            P99 Tail Latency
          </p>
          <p className="mt-1 font-display text-2xl font-semibold tracking-[-0.02em] tabular-nums text-foreground">
            {metrics.p99Minutes} min
          </p>
          <p className="text-[10px] text-muted-foreground/80 mt-0.5">
            {mode === "pull" ? "Strict SLA bounded" : "Tail starvation"}
          </p>
        </div>

        <div className="rounded-xl border border-border/60 bg-secondary/50 dark:border-white/5 dark:bg-black/30 p-3">
          <p className="text-[10px] font-mono font-bold uppercase tracking-wider text-muted-foreground">
            Blast Radius
          </p>
          <p className="mt-1 font-sans text-sm font-semibold text-foreground line-clamp-1">
            {mode === "pull" ? "Localized" : "Cascade"}
          </p>
          <p className="text-[10px] text-muted-foreground/80 mt-0.5">
            {mode === "pull" ? "Self-healing peer retries" : "Head-of-line cascade"}
          </p>
        </div>
      </div>

      {/* Action Trigger Button */}
      <div className="mt-5 flex items-center justify-between gap-4">
        <span className="text-xs font-mono text-muted-foreground/90">
          Modulates 3D Catmull-Rom packet speed along Replication Bridge in real time.
        </span>

        <button
          type="button"
          onClick={triggerDistribution}
          disabled={isDistributing}
          className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-mono font-bold transition-all ${
            mode === "pull"
              ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/50 hover:bg-emerald-500/30 shadow-[0_0_15px_rgba(16,185,129,0.25)]"
              : "bg-amber-500/20 text-amber-300 border border-amber-500/50 hover:bg-amber-500/30 shadow-[0_0_15px_rgba(245,158,11,0.25)]"
          } active:scale-95 disabled:opacity-50`}
        >
          {isDistributing ? (
            <>
              <FastForward className="h-3.5 w-3.5 animate-spin" />
              <span>STREAMING PACKETS...</span>
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5 fill-current" />
              <span>TRIGGER DISTRIBUTION</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
