/**
 * src/components/simulators/DriftCircuitSimulator.tsx
 * Interactive Data Drift & Automated Rollback Circuit Simulator.
 * Demonstrates continuous KS statistical drift detection on feature embeddings,
 * automated canary isolation, and zero-downtime rollback in < 30s.
 * Modulates the 3D scene via sceneStore.setDriftState().
 */

import React, { useState } from "react";
import { AlertCircle, AlertOctagon, RotateCcw, ShieldCheck, Zap } from "lucide-react";
import { evaluateDriftCircuit } from "../../data/simulator-presets";
import { sceneStore } from "../../lib/scene-store";

export default function DriftCircuitSimulator() {
  const [driftDelta, setDriftDelta] = useState<number>(0.02);
  const [circuitEnabled, setCircuitEnabled] = useState(true);

  const result = evaluateDriftCircuit(driftDelta, circuitEnabled);

  const applyDrift = (delta: number) => {
    setDriftDelta(delta);
    const evalResult = evaluateDriftCircuit(delta, circuitEnabled);
    sceneStore.setDriftState(delta, evalResult.rollbackExecuted);

    if (evalResult.rollbackExecuted) {
      sceneStore.pulsePacketBurst({
        count: 18,
        speedMultiplier: 2.5,
        color: "#10b981", // Emerald rollback recovery wave
        clusterId: "mlops",
      });
    } else if (evalResult.severity === "critical") {
      sceneStore.pulsePacketBurst({
        count: 14,
        speedMultiplier: 1.5,
        color: "#ef4444", // Red critical breach
        clusterId: "mlops",
      });
    }
  };

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    applyDrift(val);
  };

  const handleSimulateSpike = () => {
    applyDrift(0.22);
  };

  const handleResetNominal = () => {
    applyDrift(0.02);
  };

  return (
    <div
      className="panel bento-card rounded-2xl border border-border bg-card/90 p-6 backdrop-blur-2xl shadow-xl transition-colors transition-shadow dark:border-white/10 dark:bg-[#080d1a]/85 hover:border-violet-500/30"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 dark:border-white/10 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span
              className="h-2 w-2 rounded-full animate-pulse"
              style={{ backgroundColor: result.circuitColor }}
            />
            <span className="font-mono text-xs font-bold uppercase tracking-widest text-violet-600 dark:text-violet-300">
              MLOPS RELIABILITY SIMULATOR // DRIFT GUARDRAIL
            </span>
          </div>
          <h4 className="mt-1 font-sans text-xl sm:text-2xl font-semibold tracking-[-0.014em] text-foreground">
            Data Drift & Auto-Rollback Circuit
          </h4>
          <p className="text-xs text-muted-foreground mt-0.5">
            Continuous Kolmogorov-Smirnov (KS) test on feature vectors with automated canary circuit breaker.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleSimulateSpike}
            className="flex items-center gap-1.5 rounded-lg border border-red-500/40 bg-red-500/10 dark:bg-red-950/30 px-3 py-1.5 text-xs font-mono font-bold text-red-600 dark:text-red-300 hover:bg-red-500/20 dark:hover:bg-red-950/60 transition-all shadow-xs"
          >
            <AlertOctagon className="h-3.5 w-3.5" />
            <span>Spike Drift (0.22)</span>
          </button>
          <button
            type="button"
            onClick={handleResetNominal}
            className="flex items-center gap-1.5 rounded-lg border border-border bg-secondary/70 dark:border-white/10 dark:bg-black/40 px-3 py-1.5 text-xs font-mono font-bold text-muted-foreground hover:text-foreground transition-all"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset (0.02)</span>
          </button>
        </div>
      </div>

      {/* Interactive Controls */}
      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        {/* Drift Slider */}
        <div>
          <div className="flex items-center justify-between text-xs font-mono font-bold uppercase text-muted-foreground mb-2">
            <span>KS-Statistic Distribution Drift Delta</span>
            <span
              className="text-sm font-extrabold"
              style={{ color: result.circuitColor }}
            >
              Δ = {driftDelta.toFixed(2)}
            </span>
          </div>
          <input
            type="range"
            min="0.00"
            max="0.30"
            step="0.01"
            value={driftDelta}
            onChange={handleSliderChange}
            className="w-full accent-violet-500 cursor-pointer h-2 bg-secondary dark:bg-black/40 rounded-lg appearance-none"
          />
          <div className="flex justify-between text-[10px] font-mono text-muted-foreground/80 mt-1">
            <span onClick={() => applyDrift(0.02)} className="cursor-pointer hover:text-emerald-500 dark:hover:text-emerald-400">
              0.02 (Nominal)
            </span>
            <span onClick={() => applyDrift(0.08)} className="cursor-pointer hover:text-amber-500 dark:hover:text-amber-400">
              0.08 (Alert)
            </span>
            <span onClick={() => applyDrift(0.18)} className="cursor-pointer hover:text-red-500 dark:hover:text-red-400">
              0.18 (Critical Shift)
            </span>
          </div>
        </div>

        {/* Circuit Breaker Toggle */}
        <div>
          <div className="text-xs font-mono font-bold uppercase text-muted-foreground mb-2">
            Automated Canary Circuit Breaker
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setCircuitEnabled(true);
                const evalRes = evaluateDriftCircuit(driftDelta, true);
                sceneStore.setDriftState(driftDelta, evalRes.rollbackExecuted);
              }}
              className={`flex items-center justify-center gap-1.5 rounded-lg border p-2 text-xs font-mono transition-all ${
                circuitEnabled
                  ? "border-emerald-500/60 bg-emerald-500/15 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-300 font-bold shadow-xs"
                  : "border-border bg-secondary/50 dark:border-white/5 dark:bg-black/30 text-muted-foreground hover:text-foreground"
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Active Protection</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setCircuitEnabled(false);
                const evalRes = evaluateDriftCircuit(driftDelta, false);
                sceneStore.setDriftState(driftDelta, evalRes.rollbackExecuted);
              }}
              className={`flex items-center justify-center gap-1.5 rounded-lg border p-2 text-xs font-mono transition-all ${
                !circuitEnabled
                  ? "border-red-500/60 bg-red-500/15 dark:bg-red-950/40 text-red-600 dark:text-red-300 font-bold shadow-xs"
                  : "border-border bg-secondary/50 dark:border-white/5 dark:bg-black/30 text-muted-foreground hover:text-foreground"
              }`}
            >
              <AlertCircle className="h-3.5 w-3.5" />
              <span>Manual Triage Only</span>
            </button>
          </div>
        </div>
      </div>

      {/* Real-Time Telemetry Cards */}
      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-border/60 bg-secondary/50 dark:border-white/5 dark:bg-black/30 p-3">
          <p className="text-[10px] font-mono font-bold uppercase tracking-wider text-muted-foreground">
            Circuit Breaker State
          </p>
          <p
            className="mt-1 font-sans text-sm font-semibold line-clamp-1"
            style={{ color: result.circuitColor }}
          >
            {result.circuitState}
          </p>
          <p className="text-[10px] text-muted-foreground/80 mt-0.5">
            {result.rollbackExecuted ? "Auto-rollback tripped" : "Pipeline flow"}
          </p>
        </div>

        <div className="rounded-xl border border-border/60 bg-secondary/50 dark:border-white/5 dark:bg-black/30 p-3">
          <p className="text-[10px] font-mono font-bold uppercase tracking-wider text-muted-foreground">
            Serving Checkpoint
          </p>
          <p className="mt-1 font-sans text-sm font-semibold text-foreground line-clamp-1">
            {result.activeModelVersion}
          </p>
          <p className="text-[10px] text-muted-foreground/80 mt-0.5">
            Canary routing
          </p>
        </div>

        <div className="rounded-xl border border-border/60 bg-secondary/50 dark:border-white/5 dark:bg-black/30 p-3">
          <p className="text-[10px] font-mono font-bold uppercase tracking-wider text-muted-foreground">
            Prediction Error Rate
          </p>
          <p
            className="mt-1 font-display text-2xl font-semibold tracking-[-0.02em] tabular-nums"
            style={{ color: result.circuitColor }}
          >
            {result.predictionError}
          </p>
          <p className="text-[10px] text-muted-foreground/80 mt-0.5">
            Threshold: &lt; 2.5%
          </p>
        </div>

        <div className="rounded-xl border border-border/60 bg-secondary/50 dark:border-white/5 dark:bg-black/30 p-3">
          <p className="text-[10px] font-mono font-bold uppercase tracking-wider text-muted-foreground">
            P99 Serving Latency
          </p>
          <p className="mt-1 font-display text-2xl font-semibold tracking-[-0.02em] tabular-nums text-foreground">
            {result.p99Latency}
          </p>
          <p className="text-[10px] text-muted-foreground/80 mt-0.5">
            vLLM dynamic batching
          </p>
        </div>
      </div>

      {/* Emitted Alert Banner */}
      <div className="mt-4 flex items-center justify-between text-xs font-mono border-t border-border/60 dark:border-white/5 pt-3">
        <span className="flex items-center gap-1.5 text-muted-foreground">
          <Zap className="h-3.5 w-3.5 text-violet-400" />
          <span>STATUS: {result.statusTitle}</span>
        </span>
        {result.alertEmitted && (
          <span className="text-[10px] text-amber-400/90 font-bold hidden sm:inline">
            {result.alertEmitted}
          </span>
        )}
      </div>
    </div>
  );
}
