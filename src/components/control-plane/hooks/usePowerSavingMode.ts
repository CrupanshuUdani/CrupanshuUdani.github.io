/**
 * usePowerSavingMode.ts
 * Multi-tier power-saving detection engine hook:
 * Tier 1: Battery Status API (<=20% & !charging)
 * Tier 2: prefers-reduced-motion: reduce
 * Tier 3: Runtime sliding-window FPS monitor (<26 FPS x 2 windows)
 * Tier 4: Manual HUD ECO toggle & URL query param override (?power=save / ?eco=1)
 */

import { useState, useEffect, useCallback, useMemo } from "react";
import { useFpsMonitor } from "./useFpsMonitor";

export type PowerMode = "3d" | "constellation";
export type PowerSavingReason =
  | "battery"
  | "reduced-motion"
  | "low-fps"
  | "manual-eco"
  | "manual-full"
  | "url-param"
  | "optimal";

export interface BatteryState {
  supported: boolean;
  level: number | null; // 0.0 to 1.0
  charging: boolean | null;
  isLowBattery: boolean;
}

export interface PowerSavingState {
  mode: PowerMode;
  isPowerSaving: boolean;
  reason: PowerSavingReason;
  battery: BatteryState;
  prefersReducedMotion: boolean;
  fps: number;
  fpsThrottled: boolean;
  userPreference: "auto" | "full" | "eco";
  setUserPreference: (preference: "auto" | "full" | "eco") => void;
  toggleEcoMode: () => void;
  resetFpsThrottle: () => void;
  record3DFrame: () => void;
}

const STORAGE_KEY = "crupanshu_mlops_power_mode";

export function usePowerSavingMode(): PowerSavingState {
  // 1. User preference state (hydrated from localStorage in useEffect)
  const [userPreference, setUserPrefState] = useState<"auto" | "full" | "eco">("auto");
  const [urlPowerSave, setUrlPowerSave] = useState<boolean>(false);

  // 2. Battery Status API state
  const [batteryState, setBatteryState] = useState<BatteryState>({
    supported: false,
    level: null,
    charging: null,
    isLowBattery: false,
  });

  // 3. prefers-reduced-motion state
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(false);

  // 4. Runtime FPS Monitor integration
  const { fps, isLowFps, recordFrame: record3DFrame, reset: resetFpsThrottle } = useFpsMonitor({
    enabled: userPreference !== "eco",
  });

  // Client-side initialization: localStorage, URL query, Media Query & Battery API
  useEffect(() => {
    let isMounted = true;
    let mqlTarget: MediaQueryList | null = null;
    let onMotionChange: ((e: MediaQueryListEvent) => void) | null = null;
    let batteryTarget: any = null;
    let onBatteryChange: (() => void) | null = null;

    // A. Read localStorage preference safely
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored === "full" || stored === "eco" || stored === "auto") {
        setUserPrefState(stored);
      }
    } catch {
      // Ignore private browsing storage errors
    }

    // B. Check URL query params (?power=save or ?eco=1)
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("power") === "save" || params.get("eco") === "1") {
        setUrlPowerSave(true);
      }
    }

    // C. Check prefers-reduced-motion
    if (typeof window !== "undefined" && "matchMedia" in window) {
      const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
      mqlTarget = mql;
      setPrefersReducedMotion(mql.matches);

      onMotionChange = (e: MediaQueryListEvent) => {
        if (!isMounted) return;
        setPrefersReducedMotion(e.matches);
      };

      if (mql.addEventListener) {
        mql.addEventListener("change", onMotionChange);
      } else {
        (mql as any).addListener(onMotionChange);
      }
    }

    // D. Check Battery Status API
    if (
      typeof navigator !== "undefined" &&
      "getBattery" in navigator &&
      typeof (navigator as any).getBattery === "function"
    ) {
      (navigator as any)
        .getBattery()
        .then((battery: any) => {
          if (!isMounted) return;
          batteryTarget = battery;
          const updateBattery = () => {
            if (!isMounted) return;
            const isLow = !battery.charging && battery.level <= 0.2;
            setBatteryState({
              supported: true,
              level: battery.level,
              charging: battery.charging,
              isLowBattery: isLow,
            });
          };
          onBatteryChange = updateBattery;

          updateBattery();
          battery.addEventListener("levelchange", updateBattery);
          battery.addEventListener("chargingchange", updateBattery);
        })
        .catch(() => {
          if (!isMounted) return;
          // Graceful fallback if battery access is rejected
          setBatteryState((s) => ({ ...s, supported: false }));
        });
    }

    return () => {
      isMounted = false;
      if (mqlTarget && onMotionChange) {
        if (mqlTarget.removeEventListener) {
          mqlTarget.removeEventListener("change", onMotionChange);
        } else {
          (mqlTarget as any).removeListener(onMotionChange);
        }
      }
      if (batteryTarget && onBatteryChange) {
        batteryTarget.removeEventListener("levelchange", onBatteryChange);
        batteryTarget.removeEventListener("chargingchange", onBatteryChange);
      }
    };
  }, []);

  // Update user preference with localStorage persistence
  const setUserPreference = useCallback((pref: "auto" | "full" | "eco") => {
    setUserPrefState(pref);
    try {
      localStorage.setItem(STORAGE_KEY, pref);
    } catch {
      // Storage unavailable
    }
  }, []);

  const toggleEcoMode = useCallback(() => {
    setUserPreference(userPreference === "eco" ? "full" : "eco");
  }, [userPreference, setUserPreference]);

  // Hierarchical State Resolution
  const { mode, isPowerSaving, reason } = useMemo<{
    mode: PowerMode;
    isPowerSaving: boolean;
    reason: PowerSavingReason;
  }>(() => {
    // 0. Manual user override
    if (userPreference === "eco") {
      return { mode: "constellation", isPowerSaving: true, reason: "manual-eco" };
    }
    if (userPreference === "full") {
      return { mode: "3d", isPowerSaving: false, reason: "manual-full" };
    }

    // 1. Explicit URL parameter override
    if (urlPowerSave) {
      return { mode: "constellation", isPowerSaving: true, reason: "url-param" };
    }

    // 2. Automated Tier 1: Battery API (<=20% & !charging)
    if (batteryState.isLowBattery) {
      return { mode: "constellation", isPowerSaving: true, reason: "battery" };
    }

    // 3. Automated Tier 2: prefers-reduced-motion
    if (prefersReducedMotion) {
      return { mode: "constellation", isPowerSaving: true, reason: "reduced-motion" };
    }

    // 4. Automated Tier 3: Runtime FPS drop
    if (isLowFps) {
      return { mode: "constellation", isPowerSaving: true, reason: "low-fps" };
    }

    // 5. Optimal default -> Full 3D
    return { mode: "3d", isPowerSaving: false, reason: "optimal" };
  }, [userPreference, urlPowerSave, batteryState.isLowBattery, prefersReducedMotion, isLowFps]);

  return {
    mode,
    isPowerSaving,
    reason,
    battery: batteryState,
    prefersReducedMotion,
    fps,
    fpsThrottled: isLowFps,
    userPreference,
    setUserPreference,
    toggleEcoMode,
    resetFpsThrottle,
    record3DFrame,
  };
}
