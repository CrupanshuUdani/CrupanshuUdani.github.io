/**
 * useFpsMonitor.ts
 * Sliding-window RAF performance sampler.
 * Triggers low-performance downgrade when average FPS drops below 26 for 2 consecutive 1.5s windows.
 */

import { useState, useRef, useCallback } from "react";

export interface FpsMonitorOptions {
  enabled?: boolean;
  sampleWindowMs?: number; // default: 1500ms
  downgradeThresholdFps?: number; // default: 26.0 FPS
  consecutiveRequired?: number; // default: 2 consecutive windows
  onDowngrade?: () => void;
}

export interface FpsMonitorResult {
  fps: number;
  isLowFps: boolean;
  recordFrame: () => void;
  reset: () => void;
}

export function useFpsMonitor({
  enabled = true,
  sampleWindowMs = 1500,
  downgradeThresholdFps = 26.0,
  consecutiveRequired = 2,
  onDowngrade,
}: FpsMonitorOptions = {}): FpsMonitorResult {
  const [fps, setFps] = useState<number>(60.0);
  const [isLowFps, setIsLowFps] = useState<boolean>(false);

  const windowStartTimeRef = useRef<number>(0);
  const frameCountRef = useRef<number>(0);
  const consecutiveLowRef = useRef<number>(0);
  const isThrottledRef = useRef<boolean>(false);

  const recordFrame = useCallback(() => {
    if (!enabled || isThrottledRef.current) return;

    const now = performance.now();
    if (windowStartTimeRef.current === 0) {
      windowStartTimeRef.current = now;
      frameCountRef.current = 1;
      return;
    }

    frameCountRef.current++;
    const elapsed = now - windowStartTimeRef.current;

    if (elapsed >= sampleWindowMs) {
      const windowFps = (frameCountRef.current * 1000) / elapsed;
      const roundedFps = Math.round(windowFps * 10) / 10;
      setFps(roundedFps);

      frameCountRef.current = 0;
      windowStartTimeRef.current = now;

      if (windowFps < downgradeThresholdFps) {
        consecutiveLowRef.current++;
        if (consecutiveLowRef.current >= consecutiveRequired) {
          isThrottledRef.current = true;
          setIsLowFps(true);
          onDowngrade?.();
        }
      } else {
        consecutiveLowRef.current = 0;
      }
    }
  }, [enabled, sampleWindowMs, downgradeThresholdFps, consecutiveRequired, onDowngrade]);

  const reset = useCallback(() => {
    frameCountRef.current = 0;
    windowStartTimeRef.current = 0;
    consecutiveLowRef.current = 0;
    isThrottledRef.current = false;
    setIsLowFps(false);
    setFps(60.0);
  }, []);

  return { fps, isLowFps, recordFrame, reset };
}
