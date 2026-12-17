/**
 * src/components/simulators/TokenCostCalculator.tsx
 * Interactive Inference Cost & Token Economics Calculator.
 * Bridges Platform SRE engineering with MBA financial strategy:
 * PagedAttention dynamic batching vs unbatched shared VMs.
 */

import React, { useState } from "react";
import { DollarSign, TrendingDown } from "lucide-react";
import { calculateTokenEconomics } from "../../data/simulator-presets";
import { sceneStore } from "../../lib/scene-store";

export default function TokenCostCalculator() {
  const [qps, setQps] = useState<number>(250);
  const [tokensPerReq, setTokensPerReq] = useState<number>(1024);
  const [modelType, setModelType] = useState<"8b-dense" | "70b-moe">("8b-dense");

  const economics = calculateTokenEconomics(qps, tokensPerReq, modelType);

  const handleQpsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseInt(e.target.value, 10);
    setQps(val);
    if (val % 250 === 0) {
      sceneStore.pulsePacketBurst({
        count: 10,
        speedMultiplier: 1.8,
        color: "#10b981",
        clusterId: "mlops",
      });
    }
  };

  const handleTokensChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTokensPerReq(parseInt(e.target.value, 10));
  };

  return (
    <div
      className="panel bento-card rounded-2xl border border-border bg-card/90 p-6 backdrop-blur-2xl shadow-xl transition-colors transition-shadow dark:border-white/10 dark:bg-[#080d1a]/85 hover:border-emerald-500/30"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 dark:border-white/10 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="font-mono text-xs font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-300">
              MBA + MLOPS CALCULATOR // UNIT ECONOMICS
            </span>
          </div>
          <h4 className="mt-1 font-sans text-xl sm:text-2xl font-semibold tracking-[-0.014em] text-foreground">
            Inference Cost & GPU Fleet Economics
          </h4>
          <p className="text-xs text-muted-foreground mt-0.5">
            Unit economics comparison: Shared multi-tenant VMs vs. Dedicated GPU Pool with vLLM PagedAttention.
          </p>
        </div>

        {/* Model Architecture Selection */}
        <div className="flex items-center rounded-lg border border-border bg-secondary/70 dark:border-white/10 dark:bg-black/50 p-1">
          <button
            type="button"
            onClick={() => setModelType("8b-dense")}
            className={`rounded-md px-3 py-1.5 text-xs font-mono font-bold transition-all ${
              modelType === "8b-dense"
                ? "bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 border border-emerald-500/40 shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            8B Dense (vLLM / FP16)
          </button>
          <button
            type="button"
            onClick={() => setModelType("70b-moe")}
            className={`rounded-md px-3 py-1.5 text-xs font-mono font-bold transition-all ${
              modelType === "70b-moe"
                ? "bg-primary/20 text-primary dark:text-cyan-300 border border-primary/40 dark:border-cyan-500/40 shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            70B MoE (vLLM / AWQ-INT4)
          </button>
        </div>
      </div>

      {/* Sliders */}
      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        {/* QPS Slider */}
        <div>
          <div className="flex items-center justify-between text-xs font-mono font-bold uppercase text-muted-foreground mb-2">
            <span>Inference Workload Scale</span>
            <span className="text-emerald-600 dark:text-emerald-400 text-sm font-extrabold">{qps.toLocaleString()} QPS</span>
          </div>
          <input
            type="range"
            min="10"
            max="3000"
            step="10"
            value={qps}
            onChange={handleQpsChange}
            className="w-full accent-emerald-500 cursor-pointer h-2 bg-secondary dark:bg-black/40 rounded-lg appearance-none"
          />
          <div className="flex justify-between text-[10px] font-mono text-muted-foreground/80 mt-1">
            <span>10 QPS (Proof-of-Concept)</span>
            <span>250 QPS (Nominal)</span>
            <span>3,000 QPS (Enterprise Scale)</span>
          </div>
        </div>

        {/* Tokens per Request */}
        <div>
          <div className="flex items-center justify-between text-xs font-mono font-bold uppercase text-muted-foreground mb-2">
            <span>Average Tokens / Request</span>
            <span className="text-primary dark:text-cyan-400 text-sm font-extrabold">{tokensPerReq.toLocaleString()} Tokens</span>
          </div>
          <input
            type="range"
            min="256"
            max="4096"
            step="128"
            value={tokensPerReq}
            onChange={handleTokensChange}
            className="w-full accent-primary dark:accent-cyan-500 cursor-pointer h-2 bg-secondary dark:bg-black/40 rounded-lg appearance-none"
          />
          <div className="flex justify-between text-[10px] font-mono text-muted-foreground/80 mt-1">
            <span>256 (Classification)</span>
            <span>1,024 (RAG / Agent)</span>
            <span>4,096 (Long Context)</span>
          </div>
        </div>
      </div>

      {/* Comparison Grid */}
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {/* Architecture A: Shared Multi-Tenant VMs */}
        <div className="rounded-xl border border-border/60 bg-secondary/50 dark:border-white/5 dark:bg-black/30 p-4">
          <div className="flex items-center justify-between text-xs font-mono text-muted-foreground pb-2 border-b border-border/60 dark:border-white/5">
            <span className="font-bold">ARCHITECTURE A</span>
            <span className="text-amber-500 dark:text-amber-400">UNBATCHED SHARED VMs</span>
          </div>

          <div className="mt-3 space-y-2.5">
            <div className="flex justify-between items-center text-xs">
              <span className="text-muted-foreground">Cost per 1M Tokens:</span>
              <span className="font-mono font-bold text-foreground">${economics.sharedVmCostPerMillion.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-muted-foreground">P99 Serving Latency:</span>
              <span className="font-mono font-bold text-foreground">{economics.p99SharedLatency} ms</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-muted-foreground">GPU / VRAM Utilization:</span>
              <span className="font-mono font-bold text-amber-500 dark:text-amber-400">{economics.gpuUtilizationShared}% (Head-of-Line Idle)</span>
            </div>
            <div className="flex justify-between items-center text-xs pt-2 border-t border-border/60 dark:border-white/5">
              <span className="text-muted-foreground font-semibold">Monthly Cloud Spend:</span>
              <span className="font-mono font-extrabold text-foreground text-sm">
                ${economics.sharedVmMonthlySpend.toLocaleString()} / mo
              </span>
            </div>
          </div>
        </div>

        {/* Architecture B: Dedicated GPU Pool + vLLM */}
        <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 dark:bg-emerald-950/20 p-4 shadow-sm dark:shadow-[0_0_20px_rgba(16,185,129,0.15)]">
          <div className="flex items-center justify-between text-xs font-mono pb-2 border-b border-emerald-500/20">
            <span className="font-bold text-emerald-600 dark:text-emerald-400">ARCHITECTURE B</span>
            <span className="text-emerald-600 dark:text-emerald-300 font-bold">DEDICATED GPU POOL + vLLM</span>
          </div>

          <div className="mt-3 space-y-2.5">
            <div className="flex justify-between items-center text-xs">
              <span className="text-muted-foreground">Cost per 1M Tokens:</span>
              <span className="font-mono font-bold text-emerald-600 dark:text-emerald-300">${economics.dedicatedVllmCostPerMillion.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-muted-foreground">P99 Serving Latency:</span>
              <span className="font-mono font-bold text-emerald-600 dark:text-emerald-300">{economics.p99DedicatedLatency} ms (83% reduction)</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-muted-foreground">GPU / VRAM Utilization:</span>
              <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">{economics.gpuUtilizationDedicated}% (PagedAttention)</span>
            </div>
            <div className="flex justify-between items-center text-xs pt-2 border-t border-emerald-500/20">
              <span className="text-muted-foreground font-semibold">Monthly Cloud Spend:</span>
              <span className="font-mono font-extrabold text-emerald-600 dark:text-emerald-300 text-sm">
                ${economics.dedicatedVllmMonthlySpend.toLocaleString()} / mo
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Summary Highlight Banner: Annualized Savings */}
      <div className="mt-5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 dark:bg-emerald-950/30 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-400">
            <TrendingDown className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] font-mono font-bold uppercase tracking-widest text-emerald-700 dark:text-emerald-300">
              ANNUAL INFRASTRUCTURE CAPITAL SAVED
            </p>
            <p className="font-display text-2xl font-semibold tracking-[-0.02em] tabular-nums text-foreground">
              ${economics.annualSavings.toLocaleString()} / year
            </p>
          </div>
        </div>

        <div className="text-right">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-card/80 dark:bg-black/40 px-3 py-1 text-xs font-mono font-semibold text-emerald-700 dark:text-emerald-300">
            <DollarSign className="h-3 w-3" />
            <span>5.4x GPU Hardware ROI</span>
          </span>
          <p className="text-[10px] text-muted-foreground mt-1">
            {(economics.dailyTokensBillion).toFixed(1)} Billion tokens/day throughput
          </p>
        </div>
      </div>
    </div>
  );
}
