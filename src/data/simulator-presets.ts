/**
 * src/data/simulator-presets.ts
 * Operational parameters, mathematical formulas, and simulation presets
 * for the 4 interactive simulators, backed by @shared/portfolio.
 */

import { portfolio } from "@shared/portfolio";
import type { ReplicationConfig } from "@shared/schema";

export type { ReplicationConfig };

export const SIMULATOR_PRESETS = portfolio.simulatorPresets;

// 1. Push vs Pull Cross-Region Replication Simulator
export const REPLICATION_SIZES: ReplicationConfig[] = SIMULATOR_PRESETS.replicationSizes;

export function calculateReplicationMetrics(sizeGb: number, mode: "push" | "pull") {
  if (mode === "push") {
    // Push model: centralized master egress saturation (1.2 Gbps bottleneck)
    const rawMinutes = Math.round((sizeGb / 500) * 62 * 10) / 10;
    const minutes = Math.max(1.0, rawMinutes);
    const p99Minutes = Math.max(1.0, Math.round(minutes * 1.25 * 10) / 10);
    return {
      distributionMinutes: minutes,
      p99Minutes,
      throughputGbps: 1.2,
      modelLabel: "Push Model (Legacy Centralized)",
      bottleneck: "Master Egress Saturation & Head-of-Line Blocking",
      blastRadius: "Cascade timeouts on single-link failure",
      speedMultiplier: 1.0,
      color: "#f59e0b", // Amber congested
    };
  } else {
    // Pull model: peer streaming chunk mesh (18.4 Gbps aggregate)
    const rawMinutes = Math.round((sizeGb / 500) * 4.8 * 10) / 10;
    const minutes = Math.max(1.0, rawMinutes);
    const p99Minutes = Math.max(1.0, Math.round(minutes * 1.35 * 10) / 10);
    return {
      distributionMinutes: minutes,
      p99Minutes,
      throughputGbps: 18.4,
      modelLabel: "Pull Model (P2P Streaming Cache)",
      bottleneck: "Sub-10m SLA Bounded",
      blastRadius: "Self-healing chunk retry & localized caching",
      speedMultiplier: 3.8,
      color: "#10b981", // Emerald high-speed
    };
  }
}

// 2. Autoscaling & 10B QPS Surge Simulator
export function calculateAutoscalingMetrics(qpsBillion: number, isSurge: boolean, intelligentAutoscaling: boolean) {
  const { surgeQpsBillion, staticServers, wattsPerServer } = SIMULATOR_PRESETS.autoscalingDefaults;
  const effectiveQps = isSurge ? Math.max(qpsBillion, surgeQpsBillion) : qpsBillion;
  const staticPower = (staticServers * wattsPerServer) / 1_000_000;

  if (intelligentAutoscaling) {
    // Right-sized fleet: dynamic 80K to 98K servers across [2.0B, 12.0B] QPS
    // At nominal 4.2B QPS, activeServers = 84,000 servers consuming 4.2 MW (50W/server)
    const activeServers = Math.round(76440 + (effectiveQps / 12) * 21600);
    const powerMw = Math.round(((activeServers * wattsPerServer) / 1_000_000) * 10) / 10;
    const powerSavedMw = Math.max(0, Math.round((staticPower - powerMw) * 10) / 10);
    const p99Ms = effectiveQps > 10 ? 2.2 : 1.8;

    return {
      effectiveQps,
      activeServers: `${Math.round(activeServers / 1000)}K`,
      activeServersNum: activeServers,
      powerMw: `${powerMw.toFixed(1)} MW`,
      powerSaved: `${powerSavedMw.toFixed(1)} MW/hr Saved`,
      turnupTime: "2.4 hrs (10x faster warm turnup)",
      cacheHitRate: "99.94%",
      p99Latency: `< ${p99Ms} ms`,
      status: isSurge ? "10B QPS SURGE ACTIVE (DYNAMIC SCALE)" : "NOMINAL LOAD BALANCED",
    };
  } else {
    // Static over-provisioning: 100K servers permanently powered (5.0 MW baseline)
    const activeServers = staticServers;
    const powerMw = staticPower;
    const p99Ms = 2.1;

    return {
      effectiveQps,
      activeServers: "100K (Static Over-provisioned)",
      activeServersNum: activeServers,
      powerMw: `${powerMw.toFixed(1)} MW`,
      powerSaved: "0 MW/hr Saved (Idle Waste)",
      turnupTime: "24+ hrs (Manual provisioning)",
      cacheHitRate: "99.91%",
      p99Latency: `< ${p99Ms} ms`,
      status: "STATIC PROVISIONING (HIGH IDLE EXPENSE)",
    };
  }
}

// 3. Data Drift & Automated Rollback Circuit Simulator
export type DriftSeverity = "nominal" | "warning" | "critical";

export interface DriftSimulationResult {
  severity: DriftSeverity;
  statusTitle: string;
  activeModelVersion: string;
  predictionError: string;
  p99Latency: string;
  circuitState: "CLOSED (PASS)" | "WARNING (EVAL)" | "TRIPPED (ROLLBACK ENGAGED)" | "BREACH (UNGUARDED)";
  circuitColor: string;
  alertEmitted: string | null;
  rollbackExecuted: boolean;
}

export function evaluateDriftCircuit(
  driftDelta: number,
  circuitBreakerEnabled: boolean,
): DriftSimulationResult {
  const { warningDelta, criticalDelta } = SIMULATOR_PRESETS.driftThresholds;
  if (driftDelta < warningDelta) {
    return {
      severity: "nominal",
      statusTitle: "HEALTHY — Model v2.4.0 (Canary 100% active)",
      activeModelVersion: "v2.4.0 (Canary)",
      predictionError: "0.4%",
      p99Latency: "18.2 ms",
      circuitState: "CLOSED (PASS)",
      circuitColor: "#10b981", // Emerald
      alertEmitted: null,
      rollbackExecuted: false,
    };
  } else if (driftDelta < criticalDelta) {
    return {
      severity: "warning",
      statusTitle: "DRIFT ALERT — Statistical shift in feature embeddings",
      activeModelVersion: "v2.4.0 (Canary sampled at 10%)",
      predictionError: "2.1%",
      p99Latency: "21.4 ms",
      circuitState: "WARNING (EVAL)",
      circuitColor: "#f59e0b", // Amber
      alertEmitted: "Prometheus: ModelDriftThresholdExceeded (KS > 0.08)",
      rollbackExecuted: false,
    };
  } else {
    // Critical drift (delta >= 0.14)
    if (circuitBreakerEnabled) {
      return {
        severity: "critical",
        statusTitle: "AUTO-ROLLBACK COMPLETE — Reverted to verified checkpoint",
        activeModelVersion: "v2.3.9-stable (Auto-Restored)",
        predictionError: "0.5%",
        p99Latency: "18.5 ms",
        circuitState: "TRIPPED (ROLLBACK ENGAGED)",
        circuitColor: "#06b6d4", // Restored Cyan
        alertEmitted: "Argo Rollouts: Automated rollback triggered in 18s (0% downtime)",
        rollbackExecuted: true,
      };
    } else {
      return {
        severity: "critical",
        statusTitle: "SEV-2 INCIDENT ACTIVE: UNGUARDED PRODUCTION DRIFT",
        activeModelVersion: "v2.4.0 (Corrupted Distributions)",
        predictionError: "14.8% (Severe Degradation)",
        p99Latency: "84.0 ms (Queue Saturation)",
        circuitState: "BREACH (UNGUARDED)",
        circuitColor: "#ef4444", // Red breach
        alertEmitted: "PagerDuty: SEV-2 Fired - ML Accuracy Breach > 10%",
        rollbackExecuted: false,
      };
    }
  }
}

// 4. Token Cost & GPU Sizing Calculator
export interface TokenEconomicsResult {
  dailyTokensBillion: number;
  sharedVmCostPerMillion: number;
  dedicatedVllmCostPerMillion: number;
  sharedVmMonthlySpend: number;
  dedicatedVllmMonthlySpend: number;
  monthlySavings: number;
  annualSavings: number;
  p99SharedLatency: number;
  p99DedicatedLatency: number;
  gpuUtilizationShared: number;
  gpuUtilizationDedicated: number;
}

export function calculateTokenEconomics(
  qps: number,
  tokensPerRequest: number,
  modelType: "8b-dense" | "70b-moe" = "8b-dense",
): TokenEconomicsResult {
  const dailyTokens = qps * tokensPerRequest * 86400;
  const dailyTokensBillion = Math.round((dailyTokens / 1_000_000_000) * 10) / 10;
  const monthlyTokensMillion = (dailyTokens * 30) / 1_000_000;

  const costMultiplier = modelType === "70b-moe" ? 2.4 : 1.0;

  const sharedVmCostPerMillion = Math.round(1.85 * costMultiplier * 100) / 100;
  const dedicatedVllmCostPerMillion = Math.round(0.34 * costMultiplier * 100) / 100;

  const sharedVmMonthlySpend = Math.round(monthlyTokensMillion * sharedVmCostPerMillion);
  const dedicatedVllmMonthlySpend = Math.round(monthlyTokensMillion * dedicatedVllmCostPerMillion);
  const monthlySavings = sharedVmMonthlySpend - dedicatedVllmMonthlySpend;
  const annualSavings = monthlySavings * 12;

  const p99SharedLatency = modelType === "70b-moe" ? 280 : 165;
  const p99DedicatedLatency = modelType === "70b-moe" ? 42 : 28;

  return {
    dailyTokensBillion,
    sharedVmCostPerMillion,
    dedicatedVllmCostPerMillion,
    sharedVmMonthlySpend,
    dedicatedVllmMonthlySpend,
    monthlySavings,
    annualSavings,
    p99SharedLatency,
    p99DedicatedLatency,
    gpuUtilizationShared: 22,
    gpuUtilizationDedicated: 88,
  };
}
