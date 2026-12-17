/**
 * ControlPlane3D.tsx
 * Minimalist, silky-smooth 3D background:
 * - Flowing GPU kinetic topological wave field (1 draw call).
 * - Whisper-quiet floating architectural graph (1 instanced nodes draw call +
 *   1 merged line-segments edges draw call + 1 instanced data pulses draw call).
 * - Calm continuous scroll parallax & gentle mouse drift (no abrupt camera jumps)
 *   so the focus stays squarely on the foreground content.
 */

import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import type { Portfolio } from "@shared/schema";
import { getMLOpsNodes, type MLOpsNodeData } from "./nodes";
import { buildPipelines, PacketSimulation } from "./pipelines";
import { createStorageWave, type StorageWaveBundle } from "./storage-wave";
import { sceneStore, type SceneSectionId } from "../../../lib/scene-store";

export interface ControlPlane3DProps {
  portfolio?: Portfolio;
  isPaused?: boolean;
  selectedNodeId?: string | null;
  onSelectNode?: (node: MLOpsNodeData | null) => void;
  onHoverNode?: (node: MLOpsNodeData | null) => void;
  onFallback?: (reason: string) => void;
  onFpsSample?: () => void;
  resetTrigger?: number;
}

const SECTION_ACCENT_COLORS: Record<string, number> = {
  hero: 0x06b6d4,         // Calm Infrastructure Cyan
  about: 0x0ea5e9,        // Soft Sky Blue
  impact: 0xf59e0b,       // Infrastructure Amber
  architecture: 0x8b5cf6, // MLOps Violet
  experience: 0x10b981,   // Leadership Emerald
  projects: 0x6366f1,     // Indigo
  skills: 0x14b8a6,       // Teal
  education: 0x10b981,    // Emerald
  contact: 0x06b6d4,      // Cyan
};

export default function ControlPlane3D({
  portfolio,
  isPaused = false,
  selectedNodeId = null,
  onSelectNode,
  onHoverNode,
  onFallback,
  onFpsSample,
  resetTrigger = 0,
}: ControlPlane3DProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const isPausedRef = useRef(isPaused);
  isPausedRef.current = isPaused;

  const onFpsSampleRef = useRef(onFpsSample);
  onFpsSampleRef.current = onFpsSample;

  const onSelectNodeRef = useRef(onSelectNode);
  onSelectNodeRef.current = onSelectNode;

  const onHoverNodeRef = useRef(onHoverNode);
  onHoverNodeRef.current = onHoverNode;

  const onFallbackRef = useRef(onFallback);
  onFallbackRef.current = onFallback;

  const selectedNodeIdRef = useRef(selectedNodeId);
  selectedNodeIdRef.current = selectedNodeId;

  const resetCameraRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (resetTrigger > 0 && resetCameraRef.current) {
      resetCameraRef.current();
    }
  }, [resetTrigger]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    // 1. WebGL Context Check
    const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
    if (!gl) {
      onFallbackRef.current?.("webgl_unsupported");
      return;
    }

    // 2. Scene, Calm Camera & Renderer (capped DPR for locked 60 FPS)
    const scene = new THREE.Scene();

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    const baseCamPos = new THREE.Vector3(0, 1.1, 12.2);
    const currentCamPos = baseCamPos.clone();
    const targetCamPos = baseCamPos.clone();
    const lookTarget = new THREE.Vector3(0, -1.15, 0);
    camera.position.copy(currentCamPos);
    camera.lookAt(lookTarget);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      });
    } catch {
      onFallbackRef.current?.("renderer_init_failed");
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    let isContextLost = false;
    let rafId = 0;
    const handleContextLost = (event: Event) => {
      event.preventDefault();
      isContextLost = true;
      if (rafId) cancelAnimationFrame(rafId);
      onFallbackRef.current?.("webgl_context_lost");
    };
    canvas.addEventListener("webglcontextlost", handleContextLost);

    // 3. Root Hierarchy
    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // 4. Primary Element: Silky-Smooth Flowing Kinetic Waves (1 GPU draw call)
    const currentThemeColor = new THREE.Color(SECTION_ACCENT_COLORS.hero);
    const targetThemeColor = new THREE.Color(SECTION_ACCENT_COLORS.hero);

    let storageWave: StorageWaveBundle | null = null;
    try {
      storageWave = createStorageWave({ baseY: -3.2, spanX: 40, spanZ: 28, gridX: 76, gridZ: 52 });
      storageWave.mesh.rotation.x = 0.08;
      rootGroup.add(storageWave.mesh);
      storageWave.setColor(currentThemeColor);
    } catch (e) {
      console.warn("Wave initialization deferred:", e);
    }

    // 5. Secondary Accent: Minimalist Floating Architectural Graph (3 draw calls total)
    const graphGroup = new THREE.Group();
    graphGroup.position.set(0, 0.35, -1.4);
    graphGroup.scale.setScalar(0.88);
    rootGroup.add(graphGroup);

    const nodesData = getMLOpsNodes(portfolio);

    // 5a. Graph Nodes — Single InstancedMesh of crisp, small luminous spheres
    const nodeGeo = new THREE.SphereGeometry(0.085, 12, 12);
    const nodeMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.82,
      depthWrite: false,
    });
    const nodeInstances = new THREE.InstancedMesh(nodeGeo, nodeMat, nodesData.length);
    nodeInstances.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

    // Subtle soft glow halos around nodes (1 Points draw call)
    const haloPositions = new Float32Array(nodesData.length * 3);
    const haloColors = new Float32Array(nodesData.length * 3);
    const dummy = new THREE.Object3D();
    const tmpColor = new THREE.Color();

    nodesData.forEach((node, i) => {
      dummy.position.set(...node.position);
      const baseScale = node.id === "c1-root" ? 1.45 : 1.0;
      dummy.scale.setScalar(baseScale);
      dummy.updateMatrix();
      nodeInstances.setMatrixAt(i, dummy.matrix);

      tmpColor.setHex(node.hexColor);
      nodeInstances.setColorAt(i, tmpColor);

      haloPositions[i * 3] = node.position[0];
      haloPositions[i * 3 + 1] = node.position[1];
      haloPositions[i * 3 + 2] = node.position[2];
      haloColors[i * 3] = tmpColor.r;
      haloColors[i * 3 + 1] = tmpColor.g;
      haloColors[i * 3 + 2] = tmpColor.b;
    });
    nodeInstances.instanceMatrix.needsUpdate = true;
    if (nodeInstances.instanceColor) nodeInstances.instanceColor.needsUpdate = true;
    graphGroup.add(nodeInstances);

    const haloGeo = new THREE.BufferGeometry();
    haloGeo.setAttribute("position", new THREE.BufferAttribute(haloPositions, 3));
    haloGeo.setAttribute("color", new THREE.BufferAttribute(haloColors, 3));
    const haloMat = new THREE.ShaderMaterial({
      uniforms: {
        uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 1.5) },
      },
      vertexShader: `
        attribute vec3 color;
        varying vec3 vColor;
        uniform float uPixelRatio;
        void main() {
          vColor = color;
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = clamp(24.0 * uPixelRatio * (10.0 / max(-mvPosition.z, 1.0)), 6.0, 26.0);
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        varying vec3 vColor;
        void main() {
          float d = length(gl_PointCoord - vec2(0.5));
          if (d > 0.5) discard;
          float alpha = pow(1.0 - d * 2.0, 2.2) * 0.28;
          gl_FragColor = vec4(vColor, alpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
    });
    const haloPoints = new THREE.Points(haloGeo, haloMat);
    graphGroup.add(haloPoints);

    // 5b. Merged Graph Edges (1 draw call) + Gentle Flowing Data Pulses (1 draw call)
    const { splines, pipelinesGroup, edgeMaterial } = buildPipelines(nodesData);
    graphGroup.add(pipelinesGroup);

    const packetSim = new PacketSimulation(splines, 1);
    graphGroup.add(packetSim.getMesh());

    // 6. Theme Detection (sync wave & graph opacity cleanly with .dark class)
    const syncThemeMode = () => {
      const isDark = document.documentElement.classList.contains("dark");
      storageWave?.setLightMode(!isDark);
      edgeMaterial.opacity = isDark ? 0.22 : 0.26;
      nodeMat.opacity = isDark ? 0.8 : 0.72;
    };
    syncThemeMode();

    const themeObserver = new MutationObserver(syncThemeMode);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    // 7. Gentle Continuous Scroll Parallax & Subtle Pointer Drift
    let scrollProgress = 0;
    const updateScrollProgress = () => {
      const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
      scrollProgress = THREE.MathUtils.clamp(window.scrollY / maxScroll, 0, 1);
    };
    updateScrollProgress();
    window.addEventListener("scroll", updateScrollProgress, { passive: true });

    let pointerNormX = 0;
    let pointerNormY = 0;
    const onWindowPointerMove = (e: PointerEvent) => {
      pointerNormX = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
      pointerNormY = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
    };
    window.addEventListener("pointermove", onWindowPointerMove, { passive: true });

    // Optional node click selection via instanced raycast (only on click, never per-frame!)
    const raycaster = new THREE.Raycaster();
    const clickPointer = new THREE.Vector2();
    const onClick = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      clickPointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      clickPointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(clickPointer, camera);
      const hits = raycaster.intersectObject(nodeInstances, false);
      if (hits.length > 0 && hits[0].instanceId !== undefined) {
        const node = nodesData[hits[0].instanceId];
        if (node) {
          sceneStore.setSelectedNode(node);
          onSelectNodeRef.current?.(node);
          packetSim.triggerBurst(node.id);
        }
      }
    };
    canvas.addEventListener("click", onClick);

    resetCameraRef.current = () => {
      pointerNormX = 0;
      pointerNormY = 0;
      targetThemeColor.setHex(
        SECTION_ACCENT_COLORS[sceneStore.getState().activeSection] ?? SECTION_ACCENT_COLORS.hero,
      );
    };

    // 8. Section Observer (updates HUD activeSection + gently shifts wave tint — never jerks camera)
    const sectionIds: SceneSectionId[] = [
      "hero",
      "about",
      "impact",
      "architecture",
      "experience",
      "projects",
      "skills",
      "education",
      "contact",
    ];
    const sectionElements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    const sectionObserver = new IntersectionObserver(
      (entries) => {
        let bestEntry: IntersectionObserverEntry | null = null;
        let maxRatio = 0;
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.intersectionRatio > maxRatio) {
            maxRatio = entry.intersectionRatio;
            bestEntry = entry;
          }
        });
        if (bestEntry && maxRatio > 0.12) {
          const sectionId = (bestEntry as IntersectionObserverEntry).target.id as SceneSectionId;
          sceneStore.setScrollSection(sectionId);
        }
      },
      {
        root: null,
        rootMargin: "-15% 0px -25% 0px",
        threshold: [0.15, 0.35, 0.6],
      },
    );
    sectionElements.forEach((el) => sectionObserver.observe(el));

    // 9. Store Subscriptions (gentle color, surge & packet pulse responses)
    const unsubscribeStore = sceneStore.subscribe((state) => {
      const accentHex = SECTION_ACCENT_COLORS[state.activeSection] ?? SECTION_ACCENT_COLORS.hero;
      targetThemeColor.setHex(accentHex);

      packetSim.setSurgeMode(state.surgeActive);
      storageWave?.setSurge(state.surgeActive);
      packetSim.setDriftState(state.driftState.driftDelta, state.driftState.isRollback);
    });

    const unsubPulse = sceneStore.on("pulse-packet-burst", (payload) => {
      if (payload.clusterId) {
        const colorNum = payload.color ? parseInt(payload.color.replace("#", ""), 16) : undefined;
        packetSim.triggerClusterBurst(
          payload.clusterId,
          payload.speedMultiplier ?? 2.4,
          Number.isFinite(colorNum) ? colorNum : undefined,
        );
      } else {
        packetSim.triggerBurst(payload.targetId);
      }
    });
    const unsubReset = sceneStore.on("reset-camera", () => {
      resetCameraRef.current?.();
    });

    // 10. Resize Handling
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width: w, height: h } = entry.contentRect;
        if (w === 0 || h === 0) continue;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    });
    resizeObserver.observe(container);

    // 11. Silky-Smooth 60 FPS Render Loop (4 total draw calls, zero idle raycasting)
    const clock = new THREE.Clock();

    const render = () => {
      if (isContextLost) return;
      if (!isPausedRef.current && !document.hidden) {
        const delta = Math.min(clock.getDelta(), 0.05);
        const time = clock.getElapsedTime();

        onFpsSampleRef.current?.();

        // Calm continuous parallax based on scroll with minimal pointer sway
        targetCamPos.set(
          pointerNormX * 0.06,
          1.1 - scrollProgress * 0.7 - pointerNormY * 0.04,
          12.2 - scrollProgress * 0.4,
        );
        const camDamp = 1 - Math.exp(-2.8 * delta);
        currentCamPos.lerp(targetCamPos, camDamp);
        camera.position.copy(currentCamPos);
        camera.lookAt(lookTarget);

        // Very slow, calm ambient drift on the floating graph (no cursor wobble)
        const targetRotY = Math.sin(time * 0.08) * 0.035;
        const targetRotX = Math.cos(time * 0.06) * 0.015;
        const rotDamp = 1 - Math.exp(-2.4 * delta);
        graphGroup.rotation.y = THREE.MathUtils.lerp(graphGroup.rotation.y, targetRotY, rotDamp);
        graphGroup.rotation.x = THREE.MathUtils.lerp(graphGroup.rotation.x, targetRotX, rotDamp);

        // Smooth wave hue & animation update
        const colorDamp = 1 - Math.exp(-1.8 * delta);
        currentThemeColor.lerp(targetThemeColor, colorDamp);
        if (storageWave) {
          storageWave.setColor(currentThemeColor);
          storageWave.update(delta, time);
        }

        // Smooth packet flow along graph edges
        packetSim.update(delta);

        renderer.render(scene, camera);
      }

      rafId = requestAnimationFrame(render);
    };

    const onVisibilityChange = () => {
      if (!document.hidden) {
        clock.getDelta();
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    rafId = requestAnimationFrame(render);

    // 12. Cleanup
    return () => {
      cancelAnimationFrame(rafId);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("scroll", updateScrollProgress);
      window.removeEventListener("pointermove", onWindowPointerMove);
      canvas.removeEventListener("click", onClick);
      canvas.removeEventListener("webglcontextlost", handleContextLost);
      themeObserver.disconnect();
      resizeObserver.disconnect();
      sectionObserver.disconnect();
      unsubscribeStore();
      unsubPulse();
      unsubReset();

      scene.traverse((object) => {
        const mesh = object as THREE.Mesh;
        if (mesh.geometry) mesh.geometry.dispose();
        if (mesh.material) {
          if (Array.isArray(mesh.material)) {
            mesh.material.forEach((mat) => mat.dispose());
          } else {
            mesh.material.dispose();
          }
        }
      });

      storageWave?.dispose();
      renderer.dispose();
      resetCameraRef.current = null;
    };
  }, [portfolio]);

  return (
    <div ref={containerRef} className="relative w-full h-full min-h-screen">
      <canvas ref={canvasRef} className="w-full h-full block touch-pan-y" />
    </div>
  );
}
