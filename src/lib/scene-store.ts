/**
 * src/lib/scene-store.ts
 * Strongly typed reactive event bus and state bridge connecting UI cards,
 * operational simulators, and the 3D MLOps Control Plane WebGL canvas.
 * Zero external runtime dependencies.
 */

import { useEffect, useRef, useState } from "react";
import type { ClusterId } from "@shared/schema";

export type { ClusterId };

export type ThemeHue = "infrastructure" | "mlops" | "leadership";

export type SceneSectionId =
  | "hero"
  | "about"
  | "impact"
  | "architecture"
  | "experience"
  | "projects"
  | "skills"
  | "education"
  | "contact";

export interface PacketBurstOptions {
  source?: string;
  targetId?: string;
  count?: number;
  speedMultiplier?: number;
  color?: string;
  clusterId?: ClusterId;
}

export interface SurgeModeState {
  active: boolean;
  qpsLevel: number; // e.g. 10.4 (Billion QPS)
}

export interface DriftState {
  driftDelta: number; // e.g. 0.02 (nominal) to 0.19 (drifted)
  isRollback: boolean;
}

export interface SceneNodeData {
  id: string;
  name: string;
  category: string;
  cluster: ClusterId;
  metricValue: string;
  metricLabel: string;
  detail: string;
  themeColor: string;
  hexColor?: number;
  position?: [number, number, number];
  geometryType?: string;
}

export interface SceneState {
  currentCluster: ClusterId;
  cameraFocusCluster: ClusterId | null;
  activeSection: string;
  scrollSection: string;
  themeHue: ThemeHue;
  themeColor: string;
  surgeMode: SurgeModeState;
  surgeActive: boolean;
  driftState: DriftState;
  selectedNode: SceneNodeData | null;
  hoveredNode: SceneNodeData | null;
}

export type SceneEventMap = {
  "focus-cluster": ClusterId | null;
  "pulse-packet-burst": PacketBurstOptions;
  "set-surge-mode": SurgeModeState;
  "set-drift-state": DriftState;
  "set-theme-hue": ThemeHue;
  "set-scroll-section": string;
  "set-selected-node": SceneNodeData | null;
  "set-hovered-node": SceneNodeData | null;
  "reset-camera": void;
};

export type SceneEventKey = keyof SceneEventMap;
export type SceneEventListener<K extends SceneEventKey> = (payload: SceneEventMap[K]) => void;
export type SceneStateSubscriber = (state: Readonly<SceneState>) => void;

const THEME_HUE_HEX_MAP: Record<ThemeHue, string> = {
  infrastructure: "#f59e0b",
  mlops: "#a855f7",
  leadership: "#10b981",
};

class SceneStore {
  private state: SceneState = {
    currentCluster: "identity",
    cameraFocusCluster: null,
    activeSection: "hero",
    scrollSection: "#hero",
    themeHue: "infrastructure",
    themeColor: "#f59e0b",
    surgeMode: { active: false, qpsLevel: 4.2 },
    surgeActive: false,
    driftState: { driftDelta: 0.02, isRollback: false },
    selectedNode: null,
    hoveredNode: null,
  };

  private listeners: {
    [K in SceneEventKey]?: Set<SceneEventListener<K>>;
  } = {};

  private stateSubscribers = new Set<SceneStateSubscriber>();

  /**
   * Register a listener for a typed scene event.
   * Returns an unsubscribe function.
   */
  on<K extends SceneEventKey>(event: K, listener: SceneEventListener<K>): () => void {
    if (!this.listeners[event]) {
      this.listeners[event] = new Set() as Set<SceneEventListener<any>>;
    }
    (this.listeners[event] as Set<SceneEventListener<K>>).add(listener);

    return () => {
      (this.listeners[event] as Set<SceneEventListener<K>>)?.delete(listener);
    };
  }

  /**
   * Subscribe to all scene state changes.
   * Listener is invoked immediately with current state, then on every change.
   * Returns an unsubscribe function.
   */
  subscribe(listener: SceneStateSubscriber): () => void {
    this.stateSubscribers.add(listener);
    try {
      listener(this.getState());
    } catch (err) {
      console.error("[scene-store] Error in initial subscriber callback:", err);
    }

    return () => {
      this.stateSubscribers.delete(listener);
    };
  }

  /**
   * Emit a typed scene event to all registered listeners, update state,
   * notify state subscribers, and mirror to window CustomEvent.
   */
  emit<K extends SceneEventKey>(event: K, payload: SceneEventMap[K]): void {
    // Update internal state snapshot
    if (event === "focus-cluster") {
      const cluster = payload as ClusterId | null;
      this.state.cameraFocusCluster = cluster;
      if (cluster) {
        this.state.currentCluster = cluster;
      }
    } else if (event === "set-theme-hue") {
      const hue = payload as ThemeHue;
      this.state.themeHue = hue;
      this.state.themeColor = THEME_HUE_HEX_MAP[hue] ?? "#f59e0b";
    } else if (event === "set-scroll-section") {
      const sec = payload as string;
      const normalized = sec.startsWith("#") ? sec.slice(1) : sec;
      this.state.activeSection = normalized;
      this.state.scrollSection = sec.startsWith("#") ? sec : `#${sec}`;
      // Scrolling automatically clears any manual cluster jump override
      this.state.cameraFocusCluster = null;
    } else if (event === "set-surge-mode") {
      const surge = payload as SurgeModeState;
      this.state.surgeMode = surge;
      this.state.surgeActive = surge.active;
    } else if (event === "set-drift-state") {
      this.state.driftState = payload as DriftState;
    } else if (event === "set-selected-node") {
      this.state.selectedNode = payload as SceneNodeData | null;
    } else if (event === "set-hovered-node") {
      this.state.hoveredNode = payload as SceneNodeData | null;
    } else if (event === "reset-camera") {
      this.state.cameraFocusCluster = null;
    }

    // Dispatch to registered event listeners
    const set = this.listeners[event];
    if (set) {
      set.forEach((listener) => {
        try {
          listener(payload);
        } catch (err) {
          console.error(`[scene-store] Error in listener for "${event}":`, err);
        }
      });
    }

    // Notify state subscribers
    const stateSnapshot = this.getState();
    this.stateSubscribers.forEach((sub) => {
      try {
        sub(stateSnapshot);
      } catch (err) {
        console.error("[scene-store] Error in state subscriber:", err);
      }
    });

    // Mirror to window CustomEvent if running in browser
    if (typeof window !== "undefined") {
      try {
        window.dispatchEvent(
          new CustomEvent(`scene:${event}`, {
            detail: payload,
          }),
        );
      } catch {
        /* no-op for non-DOM environments */
      }
    }
  }

  /**
   * Get the current read-only scene state snapshot.
   */
  getState(): Readonly<SceneState> {
    return { ...this.state };
  }

  // --- Convenience Action Dispatchers ---

  focusCluster(clusterId: ClusterId | null): void {
    this.emit("focus-cluster", clusterId);
  }

  pulsePacketBurst(options: PacketBurstOptions = {}): void {
    this.emit("pulse-packet-burst", options);
  }

  triggerPulse(options: PacketBurstOptions = {}): void {
    this.pulsePacketBurst(options);
  }

  setSurgeMode(active: boolean, qpsLevel = 10.4): void {
    this.emit("set-surge-mode", { active, qpsLevel });
  }

  setDriftState(driftDelta: number, isRollback = false): void {
    this.emit("set-drift-state", { driftDelta, isRollback });
  }

  setThemeHue(hue: ThemeHue): void {
    this.emit("set-theme-hue", hue);
  }

  setScrollSection(sectionId: string): void {
    this.emit("set-scroll-section", sectionId);
  }

  setSelectedNode(node: SceneNodeData | null): void {
    this.emit("set-selected-node", node);
  }

  setHoveredNode(node: SceneNodeData | null): void {
    this.emit("set-hovered-node", node);
  }

  resetCamera(): void {
    this.emit("reset-camera", undefined);
  }
}

export const sceneStore = new SceneStore();

/**
 * React hook to subscribe to a specific scene event within a component lifecycle.
 */
export function useSceneEvent<K extends SceneEventKey>(
  event: K,
  handler: SceneEventListener<K>,
): void {
  const handlerRef = useRef(handler);
  handlerRef.current = handler;

  useEffect(() => {
    return sceneStore.on(event, (payload) => {
      handlerRef.current(payload);
    });
  }, [event]);
}

/**
 * React hook to observe current scene state snapshot reactively.
 */
export function useSceneState(): Readonly<SceneState> {
  const [state, setState] = useState(() => sceneStore.getState());

  useEffect(() => {
    return sceneStore.subscribe((next) => {
      setState(next);
    });
  }, []);

  return state;
}
