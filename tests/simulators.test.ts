import test, { describe } from "node:test";
import assert from "node:assert/strict";
import { portfolio } from "../shared/portfolio";
import { portfolioSchema } from "../shared/schema";
import {
  calculateReplicationMetrics,
  calculateAutoscalingMetrics,
  evaluateDriftCircuit,
  calculateTokenEconomics,
  REPLICATION_SIZES,
} from "../src/data/simulator-presets";
import { ARCHITECTURE_STAGES } from "../src/data/architecture-stages";

describe("Operational Simulators & Mathematical Models", () => {
  describe("Push vs Pull Replication Simulator", () => {
    test("calculates nominal 500GB Push latency and throughput bottleneck", () => {
      const metrics = calculateReplicationMetrics(500, "push");
      assert.equal(metrics.distributionMinutes, 62);
      assert.equal(metrics.throughputGbps, 1.2);
      assert.equal(metrics.speedMultiplier, 1.0);
      assert.match(metrics.bottleneck, /Master Egress Saturation/);
    });

    test("calculates nominal 500GB Pull latency and aggregate mesh speedup", () => {
      const metrics = calculateReplicationMetrics(500, "pull");
      assert.equal(metrics.distributionMinutes, 4.8);
      assert.equal(metrics.throughputGbps, 18.4);
      assert.equal(metrics.speedMultiplier, 3.8);
      assert.match(metrics.modelLabel, /Pull Model/);
    });

    test("scales proportionally with dataset size across presets", () => {
      const push100 = calculateReplicationMetrics(100, "push");
      const push5000 = calculateReplicationMetrics(5000, "push");
      assert.ok(push5000.distributionMinutes > push100.distributionMinutes);
      assert.equal(REPLICATION_SIZES.length, 4);
    });

    test("enforces minimum 1 min latency for small payloads", () => {
      const smallPull = calculateReplicationMetrics(5, "pull");
      assert.ok(smallPull.distributionMinutes >= 1.0);
      assert.ok(smallPull.p99Minutes >= 1.0);
    });
  });

  describe("Autoscaling & 10B QPS Surge Simulator", () => {
    test("calculates nominal load balancing with intelligent autoscaling (~84K servers, 4.2 MW, 0.8 MW/hr saved)", () => {
      const metrics = calculateAutoscalingMetrics(4.2, false, true);
      assert.equal(metrics.activeServers, "84K");
      assert.equal(metrics.activeServersNum, 84000);
      assert.equal(metrics.powerMw, "4.2 MW");
      assert.equal(metrics.powerSaved, "0.8 MW/hr Saved");
      assert.match(metrics.turnupTime, /10x faster/);
      assert.match(metrics.cacheHitRate, /99\.9/);
    });

    test("calculates 10B QPS surge with active dynamic scaling", () => {
      const metrics = calculateAutoscalingMetrics(10.4, true, true);
      assert.match(metrics.powerSaved, /Saved/);
      assert.equal(metrics.effectiveQps, 10.4);
      assert.equal(metrics.activeServers, "95K");
      assert.equal(metrics.powerMw, "4.8 MW");
      assert.equal(metrics.powerSaved, "0.2 MW/hr Saved");
      assert.match(metrics.status, /SURGE ACTIVE/);
    });

    test("calculates static over-provisioning waste when autoscaling is disabled (100K servers, 5.0 MW)", () => {
      const metrics = calculateAutoscalingMetrics(4.2, false, false);
      assert.equal(metrics.activeServersNum, 100000);
      assert.equal(metrics.powerMw, "5.0 MW");
      assert.match(metrics.powerSaved, /0 MW\/hr Saved/);
    });
  });

  describe("Data Drift & Auto-Rollback Circuit Breaker", () => {
    test("nominal drift delta (< 0.08) reports healthy canary model", () => {
      const result = evaluateDriftCircuit(0.02, true);
      assert.equal(result.severity, "nominal");
      assert.equal(result.circuitState, "CLOSED (PASS)");
      assert.equal(result.rollbackExecuted, false);
      assert.equal(result.alertEmitted, null);

      const edgeNominal = evaluateDriftCircuit(0.079, true);
      assert.equal(edgeNominal.severity, "nominal");
      assert.equal(edgeNominal.circuitState, "CLOSED (PASS)");
    });

    test("warning drift delta (0.08 <= delta < 0.14) fires Prometheus alert", () => {
      const result = evaluateDriftCircuit(0.08, true);
      assert.equal(result.severity, "warning");
      assert.equal(result.circuitState, "WARNING (EVAL)");
      assert.ok(result.alertEmitted !== null);
      assert.match(result.alertEmitted, /ModelDriftThresholdExceeded/);

      const edgeWarning = evaluateDriftCircuit(0.139, true);
      assert.equal(edgeWarning.severity, "warning");
    });

    test("critical drift delta (>= 0.14) trips circuit breaker and auto-rolls back", () => {
      const result = evaluateDriftCircuit(0.14, true);
      assert.equal(result.severity, "critical");
      assert.equal(result.circuitState, "TRIPPED (ROLLBACK ENGAGED)");
      assert.equal(result.rollbackExecuted, true);
      assert.match(result.activeModelVersion, /v2\.3\.9-stable/);
    });

    test("critical drift without circuit breaker causes SEV-2 incident", () => {
      const result = evaluateDriftCircuit(0.14, false);
      assert.equal(result.severity, "critical");
      assert.equal(result.circuitState, "BREACH (UNGUARDED)");
      assert.equal(result.rollbackExecuted, false);
      assert.match(result.statusTitle, /SEV-2 INCIDENT/);
    });
  });

  describe("Inference Cost & Token Accounting Calculator", () => {
    test("computes nominal 250 QPS economics accurately", () => {
      const economics = calculateTokenEconomics(250, 1024, "8b-dense");
      assert.equal(economics.dailyTokensBillion, 22.1);
      assert.equal(economics.sharedVmCostPerMillion, 1.85);
      assert.equal(economics.dedicatedVllmCostPerMillion, 0.34);
      assert.ok(economics.annualSavings > 1_000_000);
      assert.equal(economics.gpuUtilizationDedicated, 88);
      assert.equal(economics.gpuUtilizationShared, 22);
      assert.ok(economics.p99DedicatedLatency < economics.p99SharedLatency);
    });

    test("handles 70B MoE model architecture scale", () => {
      const economics = calculateTokenEconomics(100, 2048, "70b-moe");
      assert.ok(economics.dedicatedVllmCostPerMillion > 0.34);
      assert.ok(economics.annualSavings > 0);
    });
  });

  describe("5-Stage MLOps Reference Architecture Schema", () => {
    test("contains exactly 5 stages in pipeline sequence", () => {
      assert.equal(ARCHITECTURE_STAGES.length, 5);
      ARCHITECTURE_STAGES.forEach((stage, idx) => {
        assert.equal(stage.stageNumber, idx + 1);
        assert.ok(stage.id.length > 0);
        assert.ok(stage.title.length > 0);
        assert.ok(stage.subtitle.length > 0);
        assert.ok(stage.sreNuance.length > 0);
        assert.ok(stage.stack.length >= 3);
        assert.ok(stage.metrics.length >= 3);
        assert.ok(stage.clusterId.length > 0);
      });
    });

    test("portfolio data validates against portfolioSchema and includes #architecture navigation", () => {
      const parsed = portfolioSchema.parse(portfolio);
      assert.equal(parsed.mlopsArchitecture.length, 5);
      assert.ok(
        parsed.navigation.some((item) => item.href === "#architecture" && item.label === "Architecture"),
        "expected #architecture in portfolio.navigation",
      );
      assert.ok(parsed.profile.portrait?.src, "expected portrait config in portfolio.profile");
    });
  });
});
