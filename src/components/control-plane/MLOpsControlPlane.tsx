/**
 * MLOpsControlPlane.tsx
 * Full-viewport 3D WebGL background layer & floating telemetry HUD dock.
 */

import React, { useState, useCallback, useEffect, Suspense, lazy } from "react";
import type { Portfolio } from "@shared/schema";
import ConstellationCanvas from "./fallback/ConstellationCanvas";
import ControlPlaneHUD from "./ControlPlaneHUD";
import { usePowerSavingMode } from "./hooks/usePowerSavingMode";
import type { MLOpsNodeData } from "./scene/nodes";

// Lazy-load the 3D scene so Three.js is NEVER downloaded on low-power devices
const ControlPlane3D = lazy(() => import("./scene/ControlPlane3D"));

export default function MLOpsControlPlane({ portfolio }: { portfolio: Portfolio }) {
  const { metrics, heroPanel } = portfolio;
  const powerState = usePowerSavingMode();
  const { mode, reason, fps, battery, toggleEcoMode, record3DFrame, setUserPreference } = powerState;

  const [selectedNode, setSelectedNode] = useState<MLOpsNodeData | null>(null);
  const [hoveredNode, setHoveredNode] = useState<MLOpsNodeData | null>(null);
  const [resetCounter, setResetCounter] = useState<number>(0);
  const [mounted, setMounted] = useState<boolean>(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const activeNode = hoveredNode ?? selectedNode;

  const handleSelectNode = useCallback((node: MLOpsNodeData | null) => {
    if (!node) {
      setSelectedNode(null);
    } else {
      setSelectedNode((prev) => (prev?.id === node.id ? null : node));
    }
  }, []);

  const handleHoverNode = useCallback((node: MLOpsNodeData | null) => {
    setHoveredNode(node);
  }, []);

  const handleFallback = useCallback(() => {
    setUserPreference("eco");
  }, [setUserPreference]);

  const isPowerSaving = mode === "constellation";

  const handleResetCamera = () => {
    setResetCounter((c) => c + 1);
  };

  return (
    <>
      {/* 1. Full-Viewport Fixed 3D WebGL Background Layer (z-0) */}
      <div
        id="scene-background-portal"
        className="fixed inset-0 z-0 w-full h-full overflow-hidden pointer-events-none transition-opacity duration-500 opacity-35 dark:opacity-55"
        data-testid="mlops-control-plane-island"
        aria-hidden="true"
      >
        {/* Server-Rendered HTML & Screen Reader Fallback (Preserves SEO & verify:writing) */}
        <div className="sr-only">
          <h2>{heroPanel.title}</h2>
          <p>{heroPanel.kicker}</p>
          <ul>
            {metrics.map((m) => (
              <li key={m.label}>
                <strong>{m.label}:</strong> {m.value} - {m.detail}
              </li>
            ))}
          </ul>
        </div>

        {/* 3D WebGL Scene Layer (Active when mounted & !isPowerSaving — client-only avoids React #421 Suspense hydration error) */}
        <div
          className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
            isPowerSaving ? "opacity-0 pointer-events-none" : "opacity-100 pointer-events-auto"
          }`}
          aria-hidden={isPowerSaving}
        >
          {mounted && !isPowerSaving && (
            <Suspense
              fallback={
                <div className="flex h-full w-full items-center justify-center font-mono text-xs text-muted-foreground animate-pulse">
                  INITIALIZING CONTROL PLANE...
                </div>
              }
            >
              <ControlPlane3D
                portfolio={portfolio}
                isPaused={isPowerSaving}
                selectedNodeId={selectedNode?.id ?? null}
                onSelectNode={handleSelectNode}
                onHoverNode={handleHoverNode}
                onFallback={handleFallback}
                onFpsSample={record3DFrame}
                resetTrigger={resetCounter}
              />
            </Suspense>
          )}
        </div>

        {/* 240-Node 30 FPS Constellation Fallback Layer (Active when isPowerSaving) */}
        <div
          className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
            isPowerSaving ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
          }`}
          aria-hidden={!isPowerSaving}
        >
          <ConstellationCanvas
            isPaused={!isPowerSaving}
            particleCount={240}
            interactive={true}
          />
        </div>
      </div>

      {/* 2. Floating Telemetry HUD Dock (z-40) */}
      <ControlPlaneHUD
        mode={mode}
        reason={reason}
        fps={fps}
        battery={battery}
        onToggleEco={toggleEcoMode}
        onResetCamera={handleResetCamera}
        selectedNode={activeNode}
      />
    </>
  );
}
