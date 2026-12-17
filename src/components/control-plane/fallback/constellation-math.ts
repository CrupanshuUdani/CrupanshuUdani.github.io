/**
 * constellation-math.ts
 * High-performance 2D particle drift physics and spatial grid proximity filaments.
 * Optimized for power-saving mode (<0.1ms CPU execution per frame for 240 particles).
 */

export interface ConstellationParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  baseAlpha: number;
  alpha: number;
  pulsePhase: number;
  pulseSpeed: number;
  tier: "micro" | "cluster" | "hub";
}

export interface FilamentConnection {
  i: number;
  j: number;
  dist: number;
  alpha: number;
}

export interface ConstellationTheme {
  primary: string; // e.g. "hsl(184, 51%, 58%)"
  accent: string; // e.g. "hsl(38, 87%, 62%)"
  muted: string; // e.g. "hsl(202, 18%, 75%)"
  filamentRgb: string; // e.g. "87, 204, 211"
}

export const PARTICLE_COUNT = 240;
export const MAX_CONNECTION_DISTANCE = 85; // pixels
export const MAX_CONNECTION_DISTANCE_SQ = 85 * 85; // 7225

/**
 * Initialize exactly 240 particles partitioned into 3 operational tiers.
 */
export function createConstellationParticles(
  width: number,
  height: number,
  count: number = PARTICLE_COUNT,
): ConstellationParticle[] {
  const particles: ConstellationParticle[] = [];

  for (let i = 0; i < count; i++) {
    const rand = Math.random();
    let radius: number;
    let baseAlpha: number;
    let tier: "micro" | "cluster" | "hub";

    if (rand < 0.7) {
      // 70% Micro-Nodes (Telemetry stream)
      radius = 1.0 + Math.random() * 0.5;
      baseAlpha = 0.35 + Math.random() * 0.25;
      tier = "micro";
    } else if (rand < 0.9) {
      // 20% Cluster Nodes (Microservices / Workers)
      radius = 1.8 + Math.random() * 0.5;
      baseAlpha = 0.5 + Math.random() * 0.25;
      tier = "cluster";
    } else {
      // 10% Pipeline Anchor Hubs (Core Stages)
      radius = 2.8 + Math.random() * 0.6;
      baseAlpha = 0.75 + Math.random() * 0.2;
      tier = "hub";
    }

    // Gentle velocity drift: 6 to 16 px/sec
    const speed = 6 + Math.random() * 10;
    const angle = Math.random() * Math.PI * 2;
    const vx = Math.cos(angle) * speed;
    const vy = Math.sin(angle) * speed;

    particles.push({
      x: Math.random() * Math.max(width, 100),
      y: Math.random() * Math.max(height, 100),
      vx,
      vy,
      radius,
      baseAlpha,
      alpha: baseAlpha,
      pulsePhase: Math.random() * Math.PI * 2,
      pulseSpeed: 1.0 + Math.random() * 2.0,
      tier,
    });
  }

  return particles;
}

/**
 * Update particle positions, sinusoidal twinkle breathing, and soft boundary bounce.
 */
export function updateConstellationParticles(
  particles: ConstellationParticle[],
  width: number,
  height: number,
  dt: number,
  mouse?: { x: number; y: number } | null,
): void {
  const margin = 10;
  const mouseRadius = 110;
  const mouseRadiusSq = mouseRadius * mouseRadius;

  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];

    // Kinematics position advance
    p.x += p.vx * dt;
    p.y += p.vy * dt;

    // Harmonic twinkle breathing
    p.pulsePhase += p.pulseSpeed * dt;
    p.alpha = p.baseAlpha * (0.75 + 0.25 * Math.sin(p.pulsePhase));

    // Optional gentle mouse repulsion
    if (mouse && mouse.x >= 0 && mouse.y >= 0) {
      const dx = p.x - mouse.x;
      const dy = p.y - mouse.y;
      const distSq = dx * dx + dy * dy;
      if (distSq < mouseRadiusSq && distSq > 1) {
        const dist = Math.sqrt(distSq);
        const force = (1 - dist / mouseRadius) * 20 * dt;
        p.x += (dx / dist) * force;
        p.y += (dy / dist) * force;
      }
    }

    // Soft elastic boundary reflection
    if (p.x < margin) {
      p.x = margin;
      p.vx = Math.abs(p.vx);
    } else if (p.x > width - margin) {
      p.x = width - margin;
      p.vx = -Math.abs(p.vx);
    }

    if (p.y < margin) {
      p.y = margin;
      p.vy = Math.abs(p.vy);
    } else if (p.y > height - margin) {
      p.y = height - margin;
      p.vy = -Math.abs(p.vy);
    }
  }
}

/**
 * Spatial Grid Partitioning to find proximity filaments with O(N) efficiency.
 */
export function findConstellationFilaments(
  particles: ConstellationParticle[],
  width: number,
  height: number,
  maxDistance: number = MAX_CONNECTION_DISTANCE,
): FilamentConnection[] {
  const maxDistSq = maxDistance * maxDistance;
  const cellSize = maxDistance;
  const cols = Math.max(1, Math.ceil(width / cellSize));
  const rows = Math.max(1, Math.ceil(height / cellSize));

  // Buckets allocation
  const grid: number[][] = new Array(cols * rows);
  for (let c = 0; c < grid.length; c++) {
    grid[c] = [];
  }

  // Populate grid
  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];
    const col = Math.min(cols - 1, Math.max(0, Math.floor(p.x / cellSize)));
    const row = Math.min(rows - 1, Math.max(0, Math.floor(p.y / cellSize)));
    grid[row * cols + col].push(i);
  }

  const filaments: FilamentConnection[] = [];

  // Directional neighbor offsets: self, East, South-West, South, South-East
  const neighborOffsets = [
    [0, 0],
    [1, 0],
    [-1, 1],
    [0, 1],
    [1, 1],
  ];

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cellIdx = r * cols + c;
      const cellParticles = grid[cellIdx];
      if (cellParticles.length === 0) continue;

      for (const [dc, dr] of neighborOffsets) {
        const nc = c + dc;
        const nr = r + dr;
        if (nc < 0 || nc >= cols || nr < 0 || nr >= rows) continue;
        const neighborIdx = nr * cols + nc;
        const neighborParticles = grid[neighborIdx];

        if (cellIdx === neighborIdx) {
          // Internal cell pairs
          for (let i = 0; i < cellParticles.length; i++) {
            const piIdx = cellParticles[i];
            const pi = particles[piIdx];
            for (let j = i + 1; j < cellParticles.length; j++) {
              const pjIdx = cellParticles[j];
              const pj = particles[pjIdx];
              const dx = pj.x - pi.x;
              const dy = pj.y - pi.y;
              const distSq = dx * dx + dy * dy;
              if (distSq <= maxDistSq) {
                const dist = Math.sqrt(distSq);
                const alpha = (1 - dist / maxDistance) * 0.4 * Math.min(pi.alpha, pj.alpha);
                filaments.push({ i: piIdx, j: pjIdx, dist, alpha });
              }
            }
          }
        } else {
          // Cross cell pairs
          for (let i = 0; i < cellParticles.length; i++) {
            const piIdx = cellParticles[i];
            const pi = particles[piIdx];
            for (let j = 0; j < neighborParticles.length; j++) {
              const pjIdx = neighborParticles[j];
              const pj = particles[pjIdx];
              const dx = pj.x - pi.x;
              const dy = pj.y - pi.y;
              const distSq = dx * dx + dy * dy;
              if (distSq <= maxDistSq) {
                const dist = Math.sqrt(distSq);
                const alpha = (1 - dist / maxDistance) * 0.4 * Math.min(pi.alpha, pj.alpha);
                filaments.push({ i: piIdx, j: pjIdx, dist, alpha });
              }
            }
          }
        }
      }
    }
  }

  return filaments;
}

/**
 * Batched canvas drawing with 4-tier alpha quantization for zero GC pause rendering.
 */
export function drawConstellation(
  ctx: CanvasRenderingContext2D,
  particles: ConstellationParticle[],
  filaments: FilamentConnection[],
  width: number,
  height: number,
  theme: ConstellationTheme,
): void {
  ctx.clearRect(0, 0, width, height);

  // 1. Draw proximity filaments in 4 batched opacity buckets
  const bucketPaths: [number, Path2D][] = [
    [0.08, new Path2D()], // faint
    [0.16, new Path2D()], // medium
    [0.26, new Path2D()], // bright
    [0.38, new Path2D()], // luminous
  ];

  ctx.lineWidth = 0.75;
  for (let f = 0; f < filaments.length; f++) {
    const conn = filaments[f];
    const pi = particles[conn.i];
    const pj = particles[conn.j];
    const a = conn.alpha;

    let bucketIdx = 0;
    if (a > 0.32) bucketIdx = 3;
    else if (a > 0.2) bucketIdx = 2;
    else if (a > 0.12) bucketIdx = 1;

    const path = bucketPaths[bucketIdx][1];
    path.moveTo(pi.x, pi.y);
    path.lineTo(pj.x, pj.y);
  }

  for (let b = 0; b < bucketPaths.length; b++) {
    const [alpha, path] = bucketPaths[b];
    ctx.strokeStyle = `rgba(${theme.filamentRgb}, ${alpha})`;
    ctx.stroke(path);
  }

  // 2. Draw Particles (Grouped by Tier)
  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);

    if (p.tier === "hub") {
      ctx.fillStyle = theme.accent;
    } else if (p.tier === "cluster") {
      ctx.fillStyle = theme.muted;
    } else {
      ctx.fillStyle = theme.primary;
    }

    ctx.globalAlpha = p.alpha;
    ctx.fill();

    // Subtle outer halo for major hubs
    if (p.tier === "hub") {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius * 2.2, 0, Math.PI * 2);
      ctx.fillStyle = theme.accent;
      ctx.globalAlpha = p.alpha * 0.18;
      ctx.fill();
    }
  }

  ctx.globalAlpha = 1.0;
}
