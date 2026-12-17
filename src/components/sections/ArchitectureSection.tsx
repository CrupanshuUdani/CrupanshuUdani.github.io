/**
 * src/components/sections/ArchitectureSection.tsx
 * Production MLOps Reference Architecture Section (#architecture).
 * Pre-renders all 5 pipeline stages into semantic HTML for SEO crawlers.
 * Houses interactive stage focus triggers and two MLOps operational simulators:
 * 1. Data Drift & Automated Rollback Circuit
 * 2. Inference Cost & Token Economics Calculator
 */

import React, { useState } from "react";
import type { ArchitectureStage, SectionCopy } from "@shared/schema";
import { portfolio } from "@shared/portfolio";
import DriftCircuitSimulator from "../simulators/DriftCircuitSimulator";
import TokenCostCalculator from "../simulators/TokenCostCalculator";
import { sceneStore } from "../../lib/scene-store";
import { Layers } from "lucide-react";

export interface ArchitectureSectionProps {
  copy?: SectionCopy;
  stages?: ArchitectureStage[];
}

export default function ArchitectureSection({
  copy = portfolio.sections.architecture,
  stages = portfolio.mlopsArchitecture,
}: ArchitectureSectionProps) {
  const [activeStageId, setActiveStageId] = useState<string>("serving");

  const handleStageClick = (stage: ArchitectureStage) => {
    setActiveStageId(stage.id);
    sceneStore.focusCluster(stage.clusterId);
    sceneStore.pulsePacketBurst({
      count: 16,
      speedMultiplier: 2.2,
      color: stage.accentColor,
      clusterId: stage.clusterId,
    });
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8" id="architecture">
      {/* Section Title Header */}
      <div className="mb-12">
        <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-3.5 py-1.5 text-xs font-mono font-bold text-violet-700 shadow-xs dark:bg-violet-950/40 dark:text-violet-300 dark:shadow-[0_0_15px_rgba(168,85,247,0.2)]">
          <Layers className="h-3.5 w-3.5" />
          <span>{copy.kicker}</span>
        </div>
        <h2 className="font-display mt-3 text-3xl sm:text-4xl lg:text-5xl font-medium tracking-[-0.022em] leading-[1.12] text-foreground">
          {copy.title}
        </h2>
        {copy.subtitle ? (
          <p className="mt-4 max-w-3xl text-base sm:text-lg leading-7 text-muted-foreground">
            {copy.subtitle}
          </p>
        ) : null}
      </div>

      {/* 5-Stage Interactive Pipeline Stepper / Tabs */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5 mb-8">
        {stages.map((stage) => {
          const isActive = stage.id === activeStageId;
          return (
            <button
              key={stage.id}
              type="button"
              onClick={() => handleStageClick(stage)}
              className={`flex flex-col text-left rounded-xl border p-4 transition-colors transition-shadow duration-200 ${
                isActive
                  ? "border-violet-500 bg-violet-500/15 text-foreground shadow-sm dark:bg-violet-950/30 dark:shadow-[0_0_20px_rgba(168,85,247,0.25)]"
                  : "border-border bg-card/80 text-muted-foreground hover:bg-secondary dark:border-white/10 dark:bg-[#080d1a]/70 dark:hover:border-white/20 dark:hover:bg-[#080d1a]/90"
              }`}
            >
              <div className="flex items-center justify-between text-xs font-mono mb-2">
                <span className="font-bold text-muted-foreground">STAGE 0{stage.stageNumber}</span>
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: stage.accentColor }}
                />
              </div>
              <h3 className="font-sans text-sm font-semibold tracking-[-0.01em] text-foreground leading-snug line-clamp-1">
                {stage.title}
              </h3>
              <p className="mt-1 text-[11px] text-muted-foreground line-clamp-1">
                {stage.subtitle}
              </p>
            </button>
          );
        })}
      </div>

      {/* Pre-Rendered Semantic HTML Stage Cards (Ensures 100% Static Raw-HTML SEO) */}
      <div className="grid gap-6 lg:grid-cols-5 mb-16">
        {stages.map((stage) => {
          const isSelected = stage.id === activeStageId;
          return (
            <article
              key={stage.id}
              data-tilt
              onClick={() => handleStageClick(stage)}
              className={`panel bento-card rounded-xl p-5 border cursor-pointer ${
                isSelected
                  ? "border-violet-500/70 bg-card/95 dark:bg-[#0c1224]/90 shadow-md dark:shadow-[0_0_25px_rgba(168,85,247,0.2)]"
                  : "border-border bg-card/80 dark:border-white/10 dark:bg-[#080d1a]/75 hover:border-violet-500/40 dark:hover:border-white/25"
              }`}
            >
              <div className="flex items-center justify-between text-xs font-mono mb-2">
                <span className="font-bold text-violet-500 dark:text-violet-400">STAGE {stage.stageNumber}</span>
                <span className="text-[10px] text-muted-foreground uppercase">{stage.clusterId}</span>
              </div>

              <h3 className="font-sans text-lg font-semibold text-foreground tracking-[-0.014em]">
                {stage.title}
              </h3>
              <p className="mt-1 text-xs font-medium text-violet-600 dark:text-violet-300/90">{stage.subtitle}</p>

              <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
                {stage.sreNuance}
              </p>

              {/* Technologies Stack Tags */}
              <div className="mt-4 flex flex-wrap gap-1.5">
                {stage.stack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-full bg-secondary border border-border px-2 py-0.5 text-[10px] font-mono font-medium text-foreground dark:bg-white/5 dark:border-white/10"
                  >
                    {tech}
                  </span>
                ))}
              </div>

              {/* Metrics */}
              <div className="mt-4 pt-3 border-t border-border/60 dark:border-white/5 space-y-1.5">
                {stage.metrics.map((m) => (
                  <div key={m.label} className="flex justify-between items-center text-[11px]">
                    <span className="text-muted-foreground">{m.label}:</span>
                    <span className="font-mono font-bold text-foreground">{m.value}</span>
                  </div>
                ))}
              </div>
            </article>
          );
        })}
      </div>

      {/* Embedded MLOps Simulators */}
      <div className="space-y-8">
        <DriftCircuitSimulator />
        <TokenCostCalculator />
      </div>
    </section>
  );
}
