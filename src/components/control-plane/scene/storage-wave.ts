import * as THREE from "three";

export type ThemeHueName = "infrastructure" | "mlops" | "leadership";

export const THEME_HUE_COLORS: Record<ThemeHueName, number> = {
  infrastructure: 0x06b6d4, // Calm Infrastructure Cyan
  mlops: 0x8b5cf6,          // MLOps Violet
  leadership: 0x10b981,     // Leadership Emerald
};

export interface StorageWaveOptions {
  gridX?: number;          // default: 76
  gridZ?: number;          // default: 52
  spanX?: number;          // default: 40
  spanZ?: number;          // default: 28
  baseY?: number;          // default: -3.2
  initialHue?: ThemeHueName | number;
}

export interface StorageWaveInstance {
  mesh: THREE.Points;
  update: (delta: number, time: number) => void;
  setThemeHue: (hue: ThemeHueName | number | THREE.Color) => void;
  setColor: (hue: ThemeHueName | number | THREE.Color) => void;
  setSurge: (active: boolean) => void;
  setLightMode: (isLight: boolean) => void;
  dispose: () => void;
}

export type StorageWaveBundle = StorageWaveInstance;

/**
 * Pure mathematical analytical calculation of wave elevation at any coordinate (x, z) and time (t).
 * Exported for deterministic unit testing and CPU validation.
 */
export function evaluateWaveElevation(
  x: number,
  z: number,
  time: number,
  surgeFactor = 0,
  baseY = -3.2,
): number {
  const t = time * (0.30 + surgeFactor * 0.18);
  const primaryAmp = 0.25 * (1.0 + surgeFactor * 0.25);
  const secondaryAmp = 0.10;

  const wave =
    Math.sin(0.22 * x + t) * Math.cos(0.2 * z + t * 0.72) * primaryAmp +
    Math.sin(0.11 * x - 0.14 * z - t * 0.55) * secondaryAmp;

  return baseY + wave;
}

export const StorageWaveShader = {
  vertexShader: `
    uniform float uTime;
    uniform float uBaseY;
    uniform float uSurgeFactor;
    uniform vec2 uHalfSpan;
    uniform float uPixelRatio;
    varying float vElevation;
    varying float vEdgeFade;

    void main() {
      vec3 pos = position;
      float t = uTime * (0.30 + uSurgeFactor * 0.18);
      float primaryAmp = 0.25 * (1.0 + uSurgeFactor * 0.25);
      float secondaryAmp = 0.10;

      float wave = sin(0.22 * pos.x + t) * cos(0.20 * pos.z + t * 0.72) * primaryAmp
                 + sin(0.11 * pos.x - 0.14 * pos.z - t * 0.55) * secondaryAmp;

      pos.y = uBaseY + wave;
      vElevation = wave;

      // Soft elliptical radial falloff so the wave blends seamlessly into the background
      vec2 norm = vec2(pos.x / uHalfSpan.x, pos.z / uHalfSpan.y);
      float radialDist = length(norm);
      vEdgeFade = 1.0 - smoothstep(0.42, 0.98, radialDist);

      vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
      float crestBoost = smoothstep(-0.3, 0.35, wave);
      float size = (1.35 + crestBoost * 1.05) * uPixelRatio;
      gl_PointSize = clamp(size * (16.0 / max(-mvPosition.z, 1.0)), 1.2, 6.5);
      gl_Position = projectionMatrix * mvPosition;
    }
  `,
  fragmentShader: `
    uniform vec3 uColor;
    uniform float uSurgeFactor;
    uniform float uIsLight;
    varying float vElevation;
    varying float vEdgeFade;

    void main() {
      if (vEdgeFade <= 0.005) discard;

      float dist = length(gl_PointCoord - vec2(0.5));
      if (dist > 0.5) discard;

      // Smooth anti-aliased circular dot
      float disc = smoothstep(0.5, 0.12, dist);

      float crest = smoothstep(-0.28, 0.34, vElevation);
      // In dark mode brighten crests gently; in light mode deepen color for crisp legibility
      vec3 darkColor = mix(uColor * 0.65, mix(uColor, vec3(0.92, 0.98, 1.0), 0.35 + 0.12 * uSurgeFactor), crest);
      vec3 lightColor = mix(uColor * 0.55, uColor * 0.88, crest);
      vec3 finalColor = mix(darkColor, lightColor, uIsLight);

      float baseAlpha = mix(0.26 + 0.32 * crest, 0.22 + 0.26 * crest, uIsLight);
      float finalAlpha = disc * vEdgeFade * baseAlpha;
      gl_FragColor = vec4(finalColor, finalAlpha);
    }
  `,
};

export function createStorageWave(options: StorageWaveOptions = {}): StorageWaveInstance {
  const gridX = options.gridX ?? 76;
  const gridZ = options.gridZ ?? 52;
  const spanX = options.spanX ?? 40;
  const spanZ = options.spanZ ?? 28;
  const baseY = options.baseY ?? -3.2;

  const totalVertices = gridX * gridZ;
  const positions = new Float32Array(totalVertices * 3);

  const halfX = spanX / 2;
  const halfZ = spanZ / 2;
  const stepX = spanX / (gridX - 1);
  const stepZ = spanZ / (gridZ - 1);

  let idx = 0;
  for (let i = 0; i < gridX; i++) {
    const x = -halfX + i * stepX;
    for (let j = 0; j < gridZ; j++) {
      const z = -halfZ + j * stepZ;
      positions[idx * 3] = x;
      positions[idx * 3 + 1] = baseY;
      positions[idx * 3 + 2] = z;
      idx++;
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));

  const initialColorHex =
    typeof options.initialHue === "string"
      ? THEME_HUE_COLORS[options.initialHue] ?? THEME_HUE_COLORS.infrastructure
      : (options.initialHue ?? THEME_HUE_COLORS.infrastructure);

  const currentColor = new THREE.Color(initialColorHex);
  const targetColor = new THREE.Color(initialColorHex);

  const uniforms = {
    uTime: { value: 0.0 },
    uBaseY: { value: baseY },
    uSurgeFactor: { value: 0.0 },
    uColor: { value: currentColor },
    uHalfSpan: { value: new THREE.Vector2(halfX, halfZ) },
    uPixelRatio: { value: typeof window !== "undefined" ? Math.min(window.devicePixelRatio || 1, 1.5) : 1 },
    uIsLight: { value: 0.0 },
  };

  const material = new THREE.ShaderMaterial({
    vertexShader: StorageWaveShader.vertexShader,
    fragmentShader: StorageWaveShader.fragmentShader,
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.NormalBlending,
  });

  const mesh = new THREE.Points(geometry, material);

  let currentSurge = 0.0;
  let targetSurge = 0.0;

  const setThemeHue = (hue: ThemeHueName | number | THREE.Color) => {
    if (typeof hue === "string") {
      targetColor.setHex(THEME_HUE_COLORS[hue] ?? THEME_HUE_COLORS.infrastructure);
    } else if (typeof hue === "number") {
      targetColor.setHex(hue);
    } else if (hue instanceof THREE.Color) {
      targetColor.copy(hue);
    }
  };

  const setColor = setThemeHue;

  const setSurge = (active: boolean) => {
    targetSurge = active ? 1.0 : 0.0;
  };

  const setLightMode = (isLight: boolean) => {
    uniforms.uIsLight.value = isLight ? 1.0 : 0.0;
  };

  const update = (delta: number, time: number) => {
    uniforms.uTime.value = time;

    // Frame-rate-independent exponential smoothing
    const colorDamp = 1 - Math.exp(-2.2 * delta);
    currentColor.lerp(targetColor, colorDamp);
    uniforms.uColor.value.copy(currentColor);

    const surgeDamp = 1 - Math.exp(-3.0 * delta);
    currentSurge = THREE.MathUtils.lerp(currentSurge, targetSurge, surgeDamp);
    uniforms.uSurgeFactor.value = currentSurge;
  };

  const dispose = () => {
    geometry.dispose();
    material.dispose();
  };

  return {
    mesh,
    update,
    setThemeHue,
    setColor,
    setSurge,
    setLightMode,
    dispose,
  };
}
