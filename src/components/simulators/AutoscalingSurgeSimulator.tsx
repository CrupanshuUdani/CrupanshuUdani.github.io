/**
 * src/components/simulators/AutoscalingSurgeSimulator.tsx
 * Interactive operational simulator for 10B QPS Surge & Fleet Autoscaling.
 * Demonstrates 0.8 MW/hr compute power saved across ~100K servers and 10x faster turnup.
 * Modulates the 3D scene via sceneStore.setSurgeMode().
 */

import React, { useState } from "react";
import { AlertTriangle, Flame, ShieldCheck } from "lucide-react";
import { calculateAutoscalingMetrics } from "../../data/simulator-presets";
import { sceneStore } from "../../lib/scene-store";

export default function AutoscalingSurgeSimulator() {
  const [isSurge, setIsSurge] = useState(false);
  const [qpsLevel, setQpsLevel] = useState<number>(4.2);
  const [intelligentPolicy, setIntelligentPolicy] = useState(true);

  const metrics = calculateAutoscalingMetrics(qpsLevel, isSurge, intelligentPolicy);

  const handleToggleSurge = () => {
    const nextSurge = !isSurge;
    const nextQps = nextSurge ? 10.4 : 4.2;
    setIsSurge(nextSurge);
    setQpsLevel(nextQps);

    // Update 3D scene surge mode
    sceneStore.setSurgeMode(nextSurge, nextQps);

    if (nextSurge) {
      sceneStore.pulsePacketBurst({
        count: 24,
        speedMultiplier: 2.8,
        color: "#f59e0b",
        clusterId: "memcache",
      });
    }
  };

  const handleQpsSlider = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setQpsLevel(val);
    const surgeActive = val >= 8.5;
    setIsSurge(surgeActive);
    sceneStore.setSurgeMode(surgeActive, val);
  };

  return (
    <div
      className="panel bento-card rounded-2xl border border-border bg-card/90 p-6 backdrop-blur-2xl shadow-xl transition-colors transition-shadow dark:border-white/10 dark:bg-[#080d1a]/85 hover:border-amber-500/30"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 dark:border-white/10 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-amber-400 animate-pulse" />
            <span className="font-mono text-xs font-bold uppercase tracking-widest text-amber-600 dark:text-amber-300">
              OPERATIONAL SIMULATOR 02 // TIER-0 FLEET
            </span>
          </div>
          <h3 className="mt-1 font-sans text-xl sm:text-2xl font-semibold tracking-[-0.014em] text-foreground">
            10B QPS Surge & Fleet Autoscaling
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Tier-0 distributed counter and caching cluster: dynamic capacity right-sizing and power efficiency.
          </p>
        </div>

        {/* Global Surge Toggle Button */}
        <button
          type="button"
          onClick={handleToggleSurge}
          className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-mono font-bold transition-all ${
            isSurge
              ? "bg-amber-500/25 text-amber-600 dark:text-amber-300 border border-amber-500/60 shadow-[0_0_20px_rgba(245,158,11,0.4)] animate-pulse"
              : "bg-secondary/70 text-muted-foreground border border-border hover:text-foreground hover:bg-secondary dark:bg-white/5 dark:border-white/10 dark:hover:bg-white/10"
          }`}
        >
          <Flame className={`h-4 w-4 ${isSurge ? "text-amber-500 dark:text-amber-400" : "text-muted-foreground"}`} />
          <span>{isSurge ? "SURGE ACTIVE (10.4B QPS)" : "TRIGGER 10B QPS SURGE"}</span>
        </button>
      </div>

      {/* Sliders and Policy Controls */}
      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        {/* QPS Load Slider */}
        <div>
          <div className="flex items-center justify-between text-xs font-mono font-bold uppercase text-muted-foreground mb-2">
            <span>Global Traffic Load</span>
            <span className="text-amber-500 dark:text-amber-400 text-sm font-extrabold">{qpsLevel.toFixed(1)}B QPS</span>
          </div>
          <input
            type="range"
            min="2.0"
            max="12.0"
            step="0.2"
            value={qpsLevel}
            onChange={handleQpsSlider}
            className="w-full accent-amber-500 cursor-pointer h-2 bg-secondary dark:bg-black/40 rounded-lg appearance-none"
          />
          <div className="flex justify-between text-[10px] font-mono text-muted-foreground/80 mt-1">
            <span>2.0B (Trough)</span>
            <span>4.2B (Nominal)</span>
            <span>10.0B (Peak)</span>
            <span>12.0B (Extreme)</span>
          </div>
        </div>

        {/* Autoscaling Policy Selection */}
        <div>
          <div className="text-xs font-mono font-bold uppercase text-muted-foreground mb-2">
            Fleet Provisioning Strategy
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setIntelligentPolicy(true)}
              className={`flex items-center justify-center gap-1.5 rounded-lg border p-2 text-xs font-mono transition-all ${
                intelligentPolicy
                  ? "border-emerald-500/60 bg-emerald-500/15 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-300 font-bold shadow-xs"
                  : "border-border bg-secondary/50 dark:border-white/5 dark:bg-black/30 text-muted-foreground hover:text-foreground"
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Predictive Scale</span>
            </button>
            <button
              type="button"
              onClick={() => setIntelligentPolicy(false)}
              className={`flex items-center justify-center gap-1.5 rounded-lg border p-2 text-xs font-mono transition-all ${
                !intelligentPolicy
                  ? "border-red-500/60 bg-red-500/15 dark:bg-red-950/40 text-red-600 dark:text-red-300 font-bold shadow-xs"
                  : "border-border bg-secondary/50 dark:border-white/5 dark:bg-black/30 text-muted-foreground hover:text-foreground"
              }`}
            >
              <AlertTriangle className="h-3.5 w-3.5" />
              <span>Static 100K Pool</span>
            </button>
          </div>
        </div>
      </div>

      {/* 4 Telemetry Highlight Pods */}
      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {/* Active Servers */}
        <div className="rounded-xl border border-border/60 bg-secondary/50 dark:border-white/5 dark:bg-black/30 p-3">
          <p className="text-[10px] font-mono font-bold uppercase tracking-wider text-muted-foreground">
            Active Servers
          </p>
          <p className="mt-1 font-display text-2xl font-semibold tracking-[-0.02em] tabular-nums text-foreground">
            {metrics.activeServers}
          </p>
          <p className="text-[10px] text-muted-foreground/80 mt-0.5">
            {intelligentPolicy ? "Dynamic right-sizing" : "Over-provisioned idle"}
          </p>
        </div>

        {/* Power Saved */}
        <div className="rounded-xl border border-border/60 bg-secondary/50 dark:border-white/5 dark:bg-black/30 p-3">
          <p className="text-[10px] font-mono font-bold uppercase tracking-wider text-muted-foreground">
            Fleet Power Saved
          </p>
          <p className="mt-1 font-display text-2xl font-semibold tracking-[-0.02em] tabular-nums text-amber-500 dark:text-amber-400">
            {metrics.powerSaved}
          </p>
          <p className="text-[10px] text-muted-foreground/80 mt-0.5">
            {metrics.powerMw} consumed (vs 5.0 MW)
          </p>
        </div>

        {/* Turnup Automation */}
        <div className="rounded-xl border border-border/60 bg-secondary/50 dark:border-white/5 dark:bg-black/30 p-3">
          <p className="text-[10px] font-mono font-bold uppercase tracking-wider text-muted-foreground">
            Region Turnup
          </p>
          <p className="mt-1 font-display text-2xl font-semibold tracking-[-0.02em] tabular-nums text-emerald-500 dark:text-emerald-400">
            10x Faster
          </p>
          <p className="text-[10px] text-muted-foreground/80 mt-0.5">
            {metrics.turnupTime}
          </p>
        </div>

        {/* P99 Read SLA */}
        <div className="rounded-xl border border-border/60 bg-secondary/50 dark:border-white/5 dark:bg-black/30 p-3">
          <p className="text-[10px] font-mono font-bold uppercase tracking-wider text-muted-foreground">
            P99 Read Latency
          </p>
          <p className="mt-1 font-display text-2xl font-semibold tracking-[-0.02em] tabular-nums text-foreground">
            {metrics.p99Latency}
          </p>
          <p className="text-[10px] text-muted-foreground/80 mt-0.5">
            Cache hit: {metrics.cacheHitRate}
          </p>
        </div>
      </div>

      {/* Status Bar */}
      <div className="mt-4 flex items-center justify-between text-xs font-mono text-muted-foreground/90 border-t border-border/60 dark:border-white/5 pt-3">
        <span className="flex items-center gap-1.5">
          <span className={`h-2 w-2 rounded-full ${isSurge ? "bg-amber-400 animate-ping" : "bg-emerald-400"}`} />
          <span>STATUS: {metrics.status}</span>
        </span>
        <span className="text-[11px] text-muted-foreground/60 hidden sm:inline">
          Coupled to 3D Memcache Ring & Storage Wave
        </span>
      </div>
    </div>
  );
}
