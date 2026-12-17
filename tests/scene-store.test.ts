import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { sceneStore } from "../src/lib/scene-store";

describe("scene-store event bus and state bridge", () => {
  it("initializes with default scene state", () => {
    const state = sceneStore.getState();
    assert.equal(state.currentCluster, "identity");
    assert.equal(state.themeHue, "infrastructure");
    assert.equal(state.themeColor, "#f59e0b");
    assert.equal(state.activeSection, "hero");
    assert.equal(state.surgeMode.active, false);
    assert.equal(state.driftState.isRollback, false);
    assert.equal(state.selectedNode, null);
    assert.equal(state.hoveredNode, null);
  });

  it("updates state and invokes listener on focus-cluster", () => {
    let received: string | null = null;
    const unsubscribe = sceneStore.on("focus-cluster", (clusterId) => {
      received = clusterId;
    });

    sceneStore.focusCluster("memcache");
    assert.equal(received, "memcache");
    assert.equal(sceneStore.getState().currentCluster, "memcache");
    assert.equal(sceneStore.getState().cameraFocusCluster, "memcache");

    unsubscribe();
    sceneStore.focusCluster("mlops");
    assert.equal(received, "memcache"); // listener no longer called after unsubscribe
    assert.equal(sceneStore.getState().currentCluster, "mlops");
    assert.equal(sceneStore.getState().cameraFocusCluster, "mlops");
  });

  it("invokes state subscribers on state transitions", () => {
    const observedSections: string[] = [];
    const unsub = sceneStore.subscribe((state) => {
      observedSections.push(state.activeSection);
    });

    sceneStore.setScrollSection("#architecture");
    sceneStore.setScrollSection("impact");

    assert.ok(observedSections.includes("architecture"));
    assert.ok(observedSections.includes("impact"));
    assert.equal(sceneStore.getState().activeSection, "impact");
    assert.equal(sceneStore.getState().scrollSection, "#impact");
    assert.equal(sceneStore.getState().cameraFocusCluster, null); // scroll clears jump override

    unsub();
  });

  it("handles pulse-packet-burst with custom options", () => {
    let burstOptions: any = null;
    const unsubscribe = sceneStore.on("pulse-packet-burst", (opts) => {
      burstOptions = opts;
    });

    sceneStore.pulsePacketBurst({ source: "memcache-c2", count: 15, color: "#f59e0b" });
    assert.equal(burstOptions?.source, "memcache-c2");
    assert.equal(burstOptions?.count, 15);
    assert.equal(burstOptions?.color, "#f59e0b");

    unsubscribe();
  });

  it("handles triggerPulse alias", () => {
    let triggerCalled = false;
    const unsubscribe = sceneStore.on("pulse-packet-burst", () => {
      triggerCalled = true;
    });

    sceneStore.triggerPulse({ targetId: "c2-router" });
    assert.equal(triggerCalled, true);

    unsubscribe();
  });

  it("handles set-surge-mode and updates surge state", () => {
    sceneStore.setSurgeMode(true, 10.4);
    assert.equal(sceneStore.getState().surgeMode.active, true);
    assert.equal(sceneStore.getState().surgeActive, true);
    assert.equal(sceneStore.getState().surgeMode.qpsLevel, 10.4);

    sceneStore.setSurgeMode(false, 4.2);
    assert.equal(sceneStore.getState().surgeMode.active, false);
    assert.equal(sceneStore.getState().surgeActive, false);
    assert.equal(sceneStore.getState().surgeMode.qpsLevel, 4.2);
  });

  it("handles set-drift-state and updates drift state", () => {
    sceneStore.setDriftState(0.18, true);
    assert.equal(sceneStore.getState().driftState.driftDelta, 0.18);
    assert.equal(sceneStore.getState().driftState.isRollback, true);
  });

  it("handles set-theme-hue and maps to hex color", () => {
    sceneStore.setThemeHue("mlops");
    assert.equal(sceneStore.getState().themeHue, "mlops");
    assert.equal(sceneStore.getState().themeColor, "#a855f7");

    sceneStore.setThemeHue("leadership");
    assert.equal(sceneStore.getState().themeHue, "leadership");
    assert.equal(sceneStore.getState().themeColor, "#10b981");

    sceneStore.setThemeHue("infrastructure");
    assert.equal(sceneStore.getState().themeHue, "infrastructure");
    assert.equal(sceneStore.getState().themeColor, "#f59e0b");
  });

  it("handles setSelectedNode and setHoveredNode", () => {
    const dummyNode = {
      id: "c1-root",
      name: "Root",
      category: "Platform",
      cluster: "identity" as const,
      metricValue: "10B",
      metricLabel: "QPS",
      detail: "Test",
      themeColor: "#38bdf8",
    };

    sceneStore.setSelectedNode(dummyNode);
    assert.equal(sceneStore.getState().selectedNode?.id, "c1-root");

    sceneStore.setHoveredNode(dummyNode);
    assert.equal(sceneStore.getState().hoveredNode?.id, "c1-root");

    sceneStore.setSelectedNode(null);
    sceneStore.setHoveredNode(null);
    assert.equal(sceneStore.getState().selectedNode, null);
    assert.equal(sceneStore.getState().hoveredNode, null);
  });

  it("handles reset-camera and clears cameraFocusCluster", () => {
    sceneStore.focusCluster("milestones");
    assert.equal(sceneStore.getState().cameraFocusCluster, "milestones");

    sceneStore.resetCamera();
    assert.equal(sceneStore.getState().cameraFocusCluster, null);
  });
});
