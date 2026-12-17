/**
 * src/components/sections/BentoHud.tsx
 * High-contrast 6-metric Bento HUD with 3D mouse tilt and interactive
 * 3D scene packet burst triggers.
 */

import React from "react";
import type { Metric } from "@shared/schema";
import { sceneStore, type ClusterId } from "../../lib/scene-store";
import { Activity, Cpu, Database, Gauge, Network, Zap } from "lucide-react";

export interface BentoHudProps {
  metrics: Metric[];
}

const METRIC_ICONS: Record<string, React.ElementType> = {
  "QPS supported": Gauge,
  Servers: Cpu,
  "Indexed daily": Database,
  "Faster turnup": Zap,
  "Distribution time": Network,
  "Power savings": Activity,
};

const METRIC_CLUSTERS: Record<string, ClusterId> = {
  "QPS supported": "memcache",
  Servers: "memcache",
  "Indexed daily": "identity",
  "Faster turnup": "milestones",
  "Distribution time": "replication",
  "Power savings": "memcache",
};

const METRIC_ACCENTS: Record<string, { border: string; glow: string; text: string; tag: string }> = {
  "QPS supported": {
    border: "hover:border-amber-500/50",
    glow: "hover:shadow-[0_0_24px_rgba(245,158,11,0.25)]",
    text: "text-amber-400",
    tag: "TIER-0 COUNTERS",
  },
  Servers: {
    border: "hover:border-cyan-500/50",
    glow: "hover:shadow-[0_0_24px_rgba(6,182,212,0.25)]",
    text: "text-cyan-400",
    tag: "FLEET SCALE",
  },
  "Indexed daily": {
    border: "hover:border-blue-500/50",
    glow: "hover:shadow-[0_0_24px_rgba(59,130,246,0.25)]",
    text: "text-blue-400",
    tag: "STREAMING STORAGE",
  },
  "Faster turnup": {
    border: "hover:border-emerald-500/50",
    glow: "hover:shadow-[0_0_24px_rgba(16,185,129,0.25)]",
    text: "text-emerald-400",
    tag: "AUTOMATION",
  },
  "Distribution time": {
    border: "hover:border-teal-500/50",
    glow: "hover:shadow-[0_0_24px_rgba(20,184,166,0.25)]",
    text: "text-teal-400",
    tag: "PULL REPLICATION",
  },
  "Power savings": {
    border: "hover:border-yellow-500/50",
    glow: "hover:shadow-[0_0_24px_rgba(234,179,8,0.25)]",
    text: "text-yellow-400",
    tag: "AUTOSCALING",
  },
};

export default function BentoHud({ metrics }: BentoHudProps) {
  const handleTriggerBurst = (metric: Metric) => {
    const clusterId = METRIC_CLUSTERS[metric.label] || "identity";
    sceneStore.pulsePacketBurst({
      count: 12,
      speedMultiplier: 2.2,
      clusterId,
    });
  };

  return (
    <div className="w-full">
      <div className="mb-3 flex items-center justify-between text-xs font-mono text-muted-foreground">
        <span className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-primary dark:bg-cyan-400 animate-ping" />
          <span className="tracking-widest uppercase font-bold text-primary dark:text-cyan-300/90">
            PROVEN SCALE TELEMETRY HUD
          </span>
        </span>
        <span className="text-[11px] text-muted-foreground/80 hidden sm:inline">
          CLICK OR HOVER TO TRIGGER 3D PACKET BURST
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {metrics.map((metric) => {
          const IconComponent = METRIC_ICONS[metric.label] || Activity;
          const styling = METRIC_ACCENTS[metric.label] || {
            border: "hover:border-cyan-500/50",
            glow: "hover:shadow-[0_0_24px_rgba(6,182,212,0.25)]",
            text: "text-cyan-400",
            tag: "METRIC",
          };

          return (
            <div
              key={metric.label}
              data-tilt
              data-testid={`card-hero-metric-${metric.label}`}
              onClick={() => handleTriggerBurst(metric)}
              onMouseEnter={() => handleTriggerBurst(metric)}
              className={`group relative flex flex-col justify-between overflow-hidden rounded-xl border border-border bg-card/85 p-4 backdrop-blur-xl cursor-pointer dark:border-white/10 dark:bg-[#080d1a]/75 ${styling.border} ${styling.glow} select-none shadow-sm`}
            >
              {/* Corner subtle glow gradient */}
              <div
                className="absolute -top-10 -right-10 h-24 w-24 rounded-full bg-white/5 blur-2xl group-hover:bg-cyan-500/10 transition-colors pointer-events-none"
                aria-hidden="true"
              />

              {/* Header row: Tag and Icon */}
              <div className="flex items-center justify-between gap-1 mb-2">
                <span className="text-[9px] font-mono font-bold tracking-wider text-muted-foreground uppercase">
                  {styling.tag}
                </span>
                <IconComponent className={`h-4 w-4 text-muted-foreground group-hover:${styling.text} transition-colors`} />
              </div>

              {/* Main value */}
              <div>
                <p className={`font-display text-2xl sm:text-3xl font-semibold tracking-[-0.02em] tabular-nums text-foreground group-hover:${styling.text} transition-colors`}>
                  {metric.value}
                </p>
                <p className="mt-1 text-xs font-bold uppercase tracking-[0.14em] text-muted-foreground/90 leading-tight">
                  {metric.label}
                </p>
              </div>

              {/* Subtle bottom interactive indicator */}
              <div className="mt-2 flex items-center gap-1.5 text-[10px] font-mono text-muted-foreground/60 group-hover:text-cyan-400 transition-colors">
                <span className="h-1 w-1 rounded-full bg-cyan-400/60 group-hover:bg-cyan-400" />
                <span className="text-[9px] uppercase tracking-tighter">PULSE</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
