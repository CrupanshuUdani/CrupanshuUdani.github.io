/**
 * ControlPlaneHUD.tsx
 * Floating telemetry HUD dock for the MLOps Control Plane.
 * Fixed to viewport at bottom-right (z-50) using React Portal directly to document.body
 * so it remains fully interactive, unobstructed by background containers or content z-index.
 */

import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { Leaf, Sparkles, RefreshCw, X, Zap } from "lucide-react";
import type { PowerMode, PowerSavingReason, BatteryState } from "./hooks/usePowerSavingMode";
import type { MLOpsNodeData } from "./scene/nodes";
import { sceneStore, type SceneState } from "../../lib/scene-store";

export interface ControlPlaneHUDProps {
  mode: PowerMode;
  reason: PowerSavingReason;
  fps: number;
  battery: BatteryState;
  onToggleEco: () => void;
  onResetCamera?: () => void;
  selectedNode: MLOpsNodeData | null;
}

export default function ControlPlaneHUD({
  mode,
  reason: _reason,
  fps: _fps,
  battery: _battery,
  onToggleEco,
  onResetCamera,
  selectedNode: initialSelectedNode,
}: ControlPlaneHUDProps) {
  const isEco = mode === "constellation";

  const [activeSection, setActiveSection] = useState<string>("hero");
  const [inspectedNode, setInspectedNode] = useState<MLOpsNodeData | null>(initialSelectedNode);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Sync with sceneStore
  useEffect(() => {
    const unsubscribe = sceneStore.subscribe((state: SceneState) => {
      setActiveSection(state.activeSection);
      if (state.selectedNode) {
        setInspectedNode(state.selectedNode as unknown as MLOpsNodeData);
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (initialSelectedNode) {
      setInspectedNode(initialSelectedNode);
    }
  }, [initialSelectedNode]);

  const handleReset = () => {
    sceneStore.resetCamera();
    onResetCamera?.();
  };

  const handleTriggerPulse = (targetId: string) => {
    sceneStore.triggerPulse({ targetId });
  };

  const handleDismissInspect = () => {
    setInspectedNode(null);
    sceneStore.setSelectedNode(null);
  };

  const content = (
    <aside
      className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-2.5 pointer-events-none select-none max-w-[calc(100vw-2rem)] sm:max-w-md font-sans"
      aria-label="3D Control Plane HUD Dock"
      data-testid="control-plane-hud-dock"
    >
      {/* 1. Live Node Telemetry Inspect Card (Floating above dock when active) */}
      {inspectedNode && (
        <div className="pointer-events-auto w-full max-w-sm rounded-xl border border-card-border/80 bg-card/95 p-3.5 shadow-2xl backdrop-blur-xl transition-all animate-in fade-in slide-in-from-bottom-2 duration-200">
          <div className="flex items-center justify-between border-b border-border/60 pb-2">
            <div className="flex items-center gap-2">
              <span
                className="h-2.5 w-2.5 rounded-full shadow-xs"
                style={{ backgroundColor: inspectedNode.themeColor }}
              />
              <div>
                <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-primary">
                  {inspectedNode.category}
                </p>
                <h4 className="font-sans text-sm font-semibold text-foreground">
                  {inspectedNode.name}
                </h4>
              </div>
            </div>
            <button
              type="button"
              onClick={handleDismissInspect}
              className="rounded-md p-1 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors cursor-pointer"
              aria-label="Close telemetry inspection"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-2.5 flex items-baseline justify-between">
            <span className="text-xs text-muted-foreground">{inspectedNode.metricLabel}</span>
            <span className="font-display text-base font-semibold tabular-nums text-foreground">
              {inspectedNode.metricValue}
            </span>
          </div>

          <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground">
            {inspectedNode.detail}
          </p>

          {!isEco && (
            <div className="mt-3 flex justify-end">
              <button
                type="button"
                onClick={() => handleTriggerPulse(inspectedNode.id)}
                className="inline-flex items-center gap-1.5 rounded-md border border-primary/40 bg-primary/10 px-2 py-1 text-[11px] font-semibold text-primary hover:bg-primary/20 transition-colors cursor-pointer"
              >
                <Zap className="h-3 w-3" />
                <span>Pulse Packet Burst</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* 2. Unified 3D Engine & ECO Mode Dock */}
      <div className="pointer-events-auto flex items-center gap-2 rounded-full border border-card-border/80 bg-card/90 px-3 sm:px-3.5 py-1.5 shadow-2xl backdrop-blur-xl transition-all">
        <button
          type="button"
          onClick={onToggleEco}
          className="flex items-center gap-2 cursor-pointer focus:outline-none whitespace-nowrap"
          title="Click to toggle between 3D Engine and ECO Mode"
        >
          <span
            className={`h-2.5 w-2.5 shrink-0 rounded-full ${
              isEco ? "bg-amber-400 animate-pulse" : "bg-emerald-400 shadow-[0_0_8px_#34d399]"
            }`}
          />
          <span className="font-mono text-[11px] font-bold tracking-wider uppercase text-foreground hover:text-primary transition-colors whitespace-nowrap">
            {isEco ? "🍃 ECO (30 FPS)" : "⚡ 3D ENGINE (60 FPS)"}
          </span>
        </button>

        <span className="hidden sm:inline text-muted-foreground/40 text-[10px]">|</span>
        <span className="hidden sm:inline font-mono text-[10px] text-muted-foreground whitespace-nowrap">
          #{activeSection}
        </span>

        {!isEco && (
          <>
            <span className="text-muted-foreground/40 text-[10px]">|</span>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-border/80 bg-secondary/50 text-muted-foreground hover:text-foreground hover:border-primary/40 shadow-xs transition-colors cursor-pointer"
              title="Reset camera orientation"
              aria-label="Reset camera orientation"
            >
              <RefreshCw className="h-2.5 w-2.5" />
            </button>
          </>
        )}

        <span className="text-muted-foreground/40 text-[10px]">|</span>
        <button
          type="button"
          onClick={onToggleEco}
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold whitespace-nowrap transition-all shadow-xs cursor-pointer ${
            isEco
              ? "border-accent bg-accent/20 text-accent hover:bg-accent/30"
              : "border-border/80 bg-secondary/60 text-foreground hover:bg-secondary/90 hover:border-emerald-500/40"
          }`}
          data-testid="button-hud-eco-toggle"
          title="Toggle between Full 3D WebGL and 30 FPS ECO Fallback"
        >
          {isEco ? (
            <>
              <Sparkles className="h-3 w-3 shrink-0 text-amber-500" />
              <span>3D MODE</span>
            </>
          ) : (
            <>
              <Leaf className="h-3 w-3 shrink-0 text-emerald-500" />
              <span>ECO MODE</span>
            </>
          )}
        </button>
      </div>
    </aside>
  );

  if (!mounted || typeof document === "undefined") {
    return content;
  }

  return createPortal(content, document.body);
}
