import * as THREE from "three";
import type { MLOpsNodeData, ClusterId } from "./nodes";

export interface PipelineSpline {
  id: string;
  sourceId: string;
  targetId: string;
  cluster: ClusterId | "artery";
  curve: THREE.CatmullRomCurve3;
  startColor: THREE.Color;
  endColor: THREE.Color;
}

export interface PacketState {
  splineIndex: number;
  progress: number;
  speed: number;
  baseSpeed: number;
  size: number;
  cluster: ClusterId | "artery";
  burstColor: THREE.Color | null;
}

interface ConnectionDef {
  from: string;
  to: string;
  arch: [number, number, number];
  cluster: ClusterId | "artery";
}

export const PIPELINE_CONNECTIONS: ConnectionDef[] = [
  // CLUSTER 1: Identity Hub
  { from: "c1-root", to: "c1-pe", arch: [-0.1, 0.2, 0.1], cluster: "identity" },
  { from: "c1-root", to: "c1-mba", arch: [0.1, 0.2, 0.1], cluster: "identity" },
  { from: "c1-root", to: "c1-meta", arch: [-0.2, -0.1, -0.1], cluster: "identity" },
  { from: "c1-root", to: "c1-mlops", arch: [0.2, -0.1, -0.1], cluster: "identity" },
  { from: "c1-pe", to: "c1-mba", arch: [0.0, 0.3, 0.1], cluster: "identity" },
  { from: "c1-meta", to: "c1-mlops", arch: [0.0, -0.2, -0.2], cluster: "identity" },

  // CLUSTER 2: ~10B QPS Memcache Ring
  { from: "c2-router", to: "c2-hashring", arch: [0.0, 0.1, 0.1], cluster: "memcache" },
  { from: "c2-hashring", to: "c2-slab-a", arch: [-0.1, 0.1, 0.1], cluster: "memcache" },
  { from: "c2-slab-a", to: "c2-gutter", arch: [-0.1, 0.0, 0.0], cluster: "memcache" },
  { from: "c2-gutter", to: "c2-autoscale", arch: [0.1, 0.0, -0.1], cluster: "memcache" },
  { from: "c2-autoscale", to: "c2-router", arch: [0.0, 0.1, 0.1], cluster: "memcache" },

  // CLUSTER 3: 3–10m Pull Replication Bridge
  { from: "c3-master", to: "c3-pull-daemon", arch: [0.0, 0.2, 0.2], cluster: "replication" },
  { from: "c3-pull-daemon", to: "c3-p2p-mesh", arch: [0.0, 0.1, 0.1], cluster: "replication" },
  { from: "c3-p2p-mesh", to: "c3-replica-edge", arch: [0.0, 0.1, 0.1], cluster: "replication" },
  { from: "c3-pull-daemon", to: "c3-replica-edge", arch: [0.3, 0.4, 0.3], cluster: "replication" },

  // CLUSTER 4: Career Milestones
  { from: "c4-meta-core", to: "c4-meta-turnup", arch: [0.1, 0.1, 0.1], cluster: "milestones" },
  { from: "c4-meta-turnup", to: "c4-mlops-lead", arch: [0.0, 0.1, 0.1], cluster: "milestones" },
  { from: "c4-mlops-lead", to: "c4-mba-econ", arch: [-0.1, 0.1, 0.1], cluster: "milestones" },

  // CLUSTER 5: 5-Stage MLOps Pipeline
  { from: "c5-ingest-cdc", to: "c5-feat-online", arch: [0.0, 0.15, 0.1], cluster: "mlops-pipeline" },
  { from: "c5-feat-online", to: "c5-train-ray", arch: [0.0, 0.15, 0.1], cluster: "mlops-pipeline" },
  { from: "c5-train-ray", to: "c5-serve-vllm", arch: [0.0, 0.15, 0.1], cluster: "mlops-pipeline" },
  { from: "c5-serve-vllm", to: "c5-drift-guard", arch: [0.0, 0.15, 0.1], cluster: "mlops-pipeline" },
  { from: "c5-drift-guard", to: "c5-train-ray", arch: [-0.4, 0.8, 0.2], cluster: "mlops-pipeline" },

  // INTER-CLUSTER ARTERIES
  { from: "c1-meta", to: "c2-router", arch: [-0.3, 0.2, -0.2], cluster: "artery" },
  { from: "c1-pe", to: "c3-master", arch: [-0.4, 0.15, 0.1], cluster: "artery" },
  { from: "c1-root", to: "c4-mlops-lead", arch: [0.45, 0.3, 0.1], cluster: "artery" },
  { from: "c1-mlops", to: "c5-train-ray", arch: [0.2, -0.4, 0.2], cluster: "artery" },
  { from: "c2-gutter", to: "c3-master", arch: [-0.2, -0.25, 0.3], cluster: "artery" },
  { from: "c2-autoscale", to: "c5-feat-online", arch: [0.4, -0.6, 0.4], cluster: "artery" },
  { from: "c3-replica-edge", to: "c5-ingest-cdc", arch: [-0.3, -0.3, -0.2], cluster: "artery" },
  { from: "c4-mba-econ", to: "c1-root", arch: [-0.4, 0.2, -0.2], cluster: "artery" },
];

/**
 * Builds all graph edges as ONE merged THREE.LineSegments draw call
 * for whisper-quiet, ultra-smooth rendering.
 */
export function buildPipelines(nodes: MLOpsNodeData[]): {
  splines: PipelineSpline[];
  pipelinesGroup: THREE.Group;
  edgeMaterial: THREE.LineBasicMaterial;
} {
  const pipelinesGroup = new THREE.Group();
  const splines: PipelineSpline[] = [];

  const nodeMap = new Map<string, MLOpsNodeData>();
  nodes.forEach((n) => nodeMap.set(n.id, n));

  const SEGMENTS_PER_EDGE = 16;
  const positions: number[] = [];
  const colors: number[] = [];
  const tempColor = new THREE.Color();

  PIPELINE_CONNECTIONS.forEach((conn, index) => {
    const src = nodeMap.get(conn.from);
    const dst = nodeMap.get(conn.to);
    if (!src || !dst) return;

    const p0 = new THREE.Vector3(...src.position);
    const p2 = new THREE.Vector3(...dst.position);
    const mid = new THREE.Vector3().addVectors(p0, p2).multiplyScalar(0.5);
    mid.x += conn.arch[0];
    mid.y += conn.arch[1];
    mid.z += conn.arch[2];

    const curve = new THREE.CatmullRomCurve3([p0, mid, p2]);
    const startColor = new THREE.Color(src.hexColor);
    const endColor = new THREE.Color(dst.hexColor);

    const pts = curve.getPoints(SEGMENTS_PER_EDGE);
    for (let s = 0; s < SEGMENTS_PER_EDGE; s++) {
      const a = pts[s];
      const b = pts[s + 1];
      positions.push(a.x, a.y, a.z, b.x, b.y, b.z);

      tempColor.copy(startColor).lerp(endColor, s / SEGMENTS_PER_EDGE);
      colors.push(tempColor.r, tempColor.g, tempColor.b);
      tempColor.copy(startColor).lerp(endColor, (s + 1) / SEGMENTS_PER_EDGE);
      colors.push(tempColor.r, tempColor.g, tempColor.b);
    }

    splines.push({
      id: `pipeline-${index}`,
      sourceId: src.id,
      targetId: dst.id,
      cluster: conn.cluster,
      curve,
      startColor,
      endColor,
    });
  });

  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  lineGeo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));

  const edgeMaterial = new THREE.LineBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0.24,
    depthWrite: false,
  });

  const lineSegments = new THREE.LineSegments(lineGeo, edgeMaterial);
  pipelinesGroup.add(lineSegments);

  return { splines, pipelinesGroup, edgeMaterial };
}

export class PacketSimulation {
  private packets: PacketState[] = [];
  private instancedMesh: THREE.InstancedMesh;
  private dummy = new THREE.Object3D();
  private pointBuffer = new THREE.Vector3();
  private colorBuffer = new THREE.Color();
  private splines: PipelineSpline[];
  private isSurgeActive = false;
  private isDriftActive = false;
  private speedMultiplier = 1.0;
  private surgeColor = new THREE.Color(0xf59e0b);
  private driftColor = new THREE.Color(0xf43f5e);
  private normalColor = new THREE.Color();

  constructor(splines: PipelineSpline[], packetsPerSpline = 1) {
    this.splines = splines;
    const totalPackets = splines.length * packetsPerSpline;

    const sphereGeo = new THREE.SphereGeometry(0.032, 8, 8);
    const packetMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
    });

    this.instancedMesh = new THREE.InstancedMesh(sphereGeo, packetMat, totalPackets);
    this.instancedMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

    splines.forEach((spline, sIdx) => {
      for (let i = 0; i < packetsPerSpline; i++) {
        // Calm, steady glide along the graph edges
        const baseSpeed = 0.085 + ((sIdx + i) % 4) * 0.018;
        this.packets.push({
          splineIndex: sIdx,
          progress: ((sIdx * 0.37) + i / packetsPerSpline) % 1.0,
          speed: baseSpeed,
          baseSpeed,
          size: 0.85 + (sIdx % 2) * 0.2,
          cluster: spline.cluster,
          burstColor: null,
        });
      }
    });
  }

  public getMesh(): THREE.InstancedMesh {
    return this.instancedMesh;
  }

  public triggerBurst(nodeId?: string): void {
    this.packets.forEach((p) => {
      const spline = this.splines[p.splineIndex];
      if (spline && (!nodeId || spline.sourceId === nodeId || spline.targetId === nodeId)) {
        p.speed = p.baseSpeed * 2.6;
      }
    });
  }

  public triggerClusterBurst(
    clusterId: ClusterId | "artery",
    speedMultiplier = 2.6,
    colorHex?: number,
  ): void {
    const override = colorHex !== undefined ? new THREE.Color(colorHex) : null;
    this.packets.forEach((p) => {
      if (
        p.cluster === clusterId ||
        (clusterId === "mlops" && p.cluster === "mlops-pipeline")
      ) {
        p.speed = p.baseSpeed * speedMultiplier;
        if (override) {
          p.burstColor = override.clone();
        }
      }
    });
  }

  public setSpeedMultiplier(multiplier: number): void {
    this.speedMultiplier = Math.max(0.1, multiplier);
  }

  public setSurgeMode(active: boolean): void {
    this.isSurgeActive = active;
  }

  public setDriftState(driftDelta: number, isRollback = false): void {
    this.isDriftActive = driftDelta > 0.08 && !isRollback;
    if (isRollback) {
      this.triggerClusterBurst("mlops-pipeline", 3.0, 0x10b981);
    }
  }

  public update(delta: number): void {
    const speedDamp = 1 - Math.exp(-2.4 * delta);

    this.packets.forEach((p, i) => {
      const spline = this.splines[p.splineIndex];
      if (!spline) return;

      let effectiveBase = p.baseSpeed * this.speedMultiplier;
      if (this.isSurgeActive && p.cluster === "memcache") {
        effectiveBase = p.baseSpeed * 2.0 * this.speedMultiplier;
      }

      p.speed = THREE.MathUtils.lerp(p.speed, effectiveBase, speedDamp);
      p.progress = (p.progress + p.speed * delta) % 1.0;

      // Fast direct spline evaluation (avoids expensive per-frame arc-length LUT search)
      spline.curve.getPoint(p.progress, this.pointBuffer);
      this.dummy.position.copy(this.pointBuffer);
      const s = p.size * (p.speed > p.baseSpeed * 1.45 ? 1.3 : 1.0);
      this.dummy.scale.set(s, s, s);
      this.dummy.updateMatrix();
      this.instancedMesh.setMatrixAt(i, this.dummy.matrix);

      this.normalColor.copy(spline.startColor).lerp(spline.endColor, p.progress);

      if (p.burstColor) {
        this.colorBuffer.copy(p.burstColor);
        p.burstColor.lerp(this.normalColor, speedDamp);
        const diff =
          Math.abs(p.burstColor.r - this.normalColor.r) +
          Math.abs(p.burstColor.g - this.normalColor.g) +
          Math.abs(p.burstColor.b - this.normalColor.b);
        if (diff < 0.04) {
          p.burstColor = null;
        }
      } else if (this.isSurgeActive && p.cluster === "memcache") {
        this.colorBuffer.copy(this.surgeColor);
      } else if (this.isDriftActive && (p.cluster === "mlops" || p.cluster === "mlops-pipeline")) {
        this.colorBuffer.copy(this.driftColor);
      } else {
        this.colorBuffer.copy(this.normalColor);
      }

      this.instancedMesh.setColorAt(i, this.colorBuffer);
    });

    this.instancedMesh.instanceMatrix.needsUpdate = true;
    if (this.instancedMesh.instanceColor) {
      this.instancedMesh.instanceColor.needsUpdate = true;
    }
  }
}
