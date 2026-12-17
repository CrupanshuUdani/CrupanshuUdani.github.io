import type { ClusterId, Portfolio } from "@shared/schema";

export type { ClusterId };

export type GeometryType =
  | "octahedron"
  | "hex-prism"
  | "gyroscope"
  | "layered-cylinder"
  | "dodecahedron"
  | "torus-knot";

export interface MLOpsNodeData {
  id: string;
  name: string;
  category: string;
  cluster: ClusterId;
  metricValue: string;
  metricLabel: string;
  detail: string;
  themeColor: string;
  hexColor: number;
  position: [number, number, number];
  geometryType: GeometryType;
}

export interface ClusterMeta {
  id: ClusterId;
  name: string;
  shortName: string;
  center: [number, number, number];
  themeHue: string;
  accentColor: number;
  description: string;
  nodeCount: number;
}

export const CLUSTERS: Record<string, ClusterMeta> = {
  identity: {
    id: "identity",
    name: "Identity & Platform SRE Hub",
    shortName: "Identity Hub",
    center: [0.0, 1.8, 0.0],
    themeHue: "infrastructure",
    accentColor: 0x38bdf8,
    description: "Root controller node and platform engineering architectural core.",
    nodeCount: 5,
  },
  memcache: {
    id: "memcache",
    name: "~10B QPS Memcache Ring",
    shortName: "Memcache Ring",
    center: [-4.5, 0.0, -1.5],
    themeHue: "infrastructure",
    accentColor: 0x0ea5e9,
    description: "Lookaside caching ring, slab allocators, gutter pools, and fleet autoscaling.",
    nodeCount: 12,
  },
  replication: {
    id: "replication",
    name: "3–10m Pull Replication Bridge",
    shortName: "Replication Bridge",
    center: [-2.0, -2.5, 1.0],
    themeHue: "leadership",
    accentColor: 0x10b981,
    description: "Cross-region catenary replication arc, peer chunk streaming, and rapid turnup.",
    nodeCount: 7,
  },
  milestones: {
    id: "milestones",
    name: "Career Milestones & Scale Timeline",
    shortName: "Career Milestones",
    center: [4.2, -0.5, 0.0],
    themeHue: "leadership",
    accentColor: 0xf59e0b,
    description: "Meta Tier-0 production engineering heritage, MBA strategy, and cloud certifications.",
    nodeCount: 8,
  },
  "mlops-pipeline": {
    id: "mlops-pipeline",
    name: "5-Stage End-to-End MLOps Pipeline",
    shortName: "MLOps Pipeline",
    center: [0.5, -4.5, 0.5],
    themeHue: "mlops",
    accentColor: 0xa855f7,
    description: "Streaming ingest, online KV feature store, distributed Ray training, vLLM serving, and drift guardrails.",
    nodeCount: 10,
  },
};

// Alias for "mlops"
CLUSTERS.mlops = CLUSTERS["mlops-pipeline"];

export function getMLOpsNodes(portfolio?: Portfolio): MLOpsNodeData[] {
  const metrics = portfolio?.metrics;
  const profile = portfolio?.profile;

  return [
    // =========================================================================
    // CLUSTER 1: Identity Hub (5 nodes) — Center: [0.0, 1.8, 0.0]
    // =========================================================================
    {
      id: "c1-root",
      name: profile?.name ?? "Crupanshu Udani",
      category: "Root Platform Controller",
      cluster: "identity",
      metricValue: "Lead",
      metricLabel: "Platform SRE",
      detail:
        profile?.title ??
        "Platform SRE for Machine Learning & Distributed Infrastructure.",
      themeColor: "#38bdf8",
      hexColor: 0x38bdf8,
      position: [0.0, 1.8, 0.0],
      geometryType: "octahedron",
    },
    {
      id: "c1-pe",
      name: "Production Engineering",
      category: "Reliability & Scalability",
      cluster: "identity",
      metricValue: "99.999%",
      metricLabel: "Availability Focus",
      detail:
        "Fault tolerance, automated remediation, and zero-downtime operations.",
      themeColor: "#06b6d4",
      hexColor: 0x06b6d4,
      position: [-1.1, 2.5, 0.3],
      geometryType: "dodecahedron",
    },
    {
      id: "c1-mba",
      name: "MBA Strategy",
      category: "Unit Economics",
      cluster: "identity",
      metricValue: "$/Token",
      metricLabel: "Cost Accounting",
      detail:
        "Financial engineering, inference token accounting, and GPU utilization.",
      themeColor: "#10b981",
      hexColor: 0x10b981,
      position: [1.1, 2.5, 0.3],
      geometryType: "hex-prism",
    },
    {
      id: "c1-meta",
      name: "Meta Infrastructure",
      category: "Tier-0 Core Data",
      cluster: "identity",
      metricValue: "Tier-0",
      metricLabel: "Scale Proof",
      detail:
        "Deep operational experience across Meta global caching and data infrastructure.",
      themeColor: "#f59e0b",
      hexColor: 0xf59e0b,
      position: [-1.4, 1.1, -0.4],
      geometryType: "torus-knot",
    },
    {
      id: "c1-mlops",
      name: "ML Platform Architecture",
      category: "End-to-End MLOps",
      cluster: "identity",
      metricValue: "Full Stack",
      metricLabel: "ML Lifecycle",
      detail:
        "Bridging large-scale systems engineering to modern LLM & ML serving stacks.",
      themeColor: "#a855f7",
      hexColor: 0xa855f7,
      position: [1.4, 1.1, -0.4],
      geometryType: "gyroscope",
    },

    // =========================================================================
    // CLUSTER 2: ~10B QPS Memcache Ring (5 landmark nodes) — Center: [-4.2, 0.0, -1.5]
    // =========================================================================
    {
      id: "c2-router",
      name: "L4 Cache Router",
      category: "Memcache Gateway",
      cluster: "memcache",
      metricValue: metrics?.[0]?.value ?? "~10B",
      metricLabel: metrics?.[0]?.label ?? "QPS Capacity",
      detail:
        metrics?.[0]?.detail ??
        "High-throughput flow routing across global memcache clusters.",
      themeColor: "#38bdf8",
      hexColor: 0x38bdf8,
      position: [-2.6, 0.0, -1.4],
      geometryType: "dodecahedron",
    },
    {
      id: "c2-hashring",
      name: "Consistent Hash Coordinator",
      category: "Partitioning",
      cluster: "memcache",
      metricValue: metrics?.[1]?.value ?? "~100K",
      metricLabel: metrics?.[1]?.label ?? "Server Fleet",
      detail:
        "Virtual-node consistent hashing with minimal remap during scale events.",
      themeColor: "#0ea5e9",
      hexColor: 0x0ea5e9,
      position: [-3.4, 0.15, -0.5],
      geometryType: "hex-prism",
    },
    {
      id: "c2-slab-a",
      name: "Slab Allocator Core",
      category: "Memory Subsystem",
      cluster: "memcache",
      metricValue: "64B-1MB",
      metricLabel: "Slab Classes",
      detail:
        "Pre-allocated chunk memory pools preventing fragmentation.",
      themeColor: "#06b6d4",
      hexColor: 0x06b6d4,
      position: [-4.6, 0.25, 0.1],
      geometryType: "layered-cylinder",
    },
    {
      id: "c2-gutter",
      name: "Gutter Failover Pool",
      category: "Fault Tolerance",
      cluster: "memcache",
      metricValue: "Failover",
      metricLabel: "Standby Surge",
      detail:
        "Absorbs client traffic during localized node outages to prevent DB stampede.",
      themeColor: "#f43f5e",
      hexColor: 0xf43f5e,
      position: [-5.6, 0.1, -1.2],
      geometryType: "torus-knot",
    },
    {
      id: "c2-autoscale",
      name: "Fleet Autoscaler Core",
      category: "Capacity Optimization",
      cluster: "memcache",
      metricValue: metrics?.[5]?.value ?? "0.8 MW/hr",
      metricLabel: metrics?.[5]?.label ?? "Power Saved",
      detail:
        metrics?.[5]?.detail ??
        "Dynamic workload packing and sleep-state management across fleet.",
      themeColor: "#10b981",
      hexColor: 0x10b981,
      position: [-4.2, -0.22, -2.6],
      geometryType: "gyroscope",
    },

    // =========================================================================
    // CLUSTER 3: 3–10m Pull Replication Bridge (4 landmark nodes) — Catenary Arc
    // =========================================================================
    {
      id: "c3-master",
      name: "Primary Region Storage",
      category: "Source Datastore",
      cluster: "replication",
      metricValue: "Primary",
      metricLabel: "Authoritative",
      detail: "Master region origin for multi-region replication trees.",
      themeColor: "#38bdf8",
      hexColor: 0x38bdf8,
      position: [-3.2, -1.8, 0.4],
      geometryType: "layered-cylinder",
    },
    {
      id: "c3-pull-daemon",
      name: "Pull Streaming Daemon",
      category: "Distribution Engine",
      cluster: "replication",
      metricValue: metrics?.[4]?.value ?? "3–10m",
      metricLabel: metrics?.[4]?.label ?? "New Latency",
      detail:
        metrics?.[4]?.detail ??
        "Pull-based peer chunk streaming slashing distribution time by 85%.",
      themeColor: "#10b981",
      hexColor: 0x10b981,
      position: [-2.3, -2.3, 0.9],
      geometryType: "gyroscope",
    },
    {
      id: "c3-p2p-mesh",
      name: "P2P BitTorrent Mesh",
      category: "Swarm Protocol",
      cluster: "replication",
      metricValue: "100K Nodes",
      metricLabel: "Mesh Scale",
      detail: "Decentralized tree replication saturating internal rack fabric.",
      themeColor: "#06b6d4",
      hexColor: 0x06b6d4,
      position: [-1.4, -2.7, 1.3],
      geometryType: "dodecahedron",
    },
    {
      id: "c3-replica-edge",
      name: "Edge Replica Datacenter",
      category: "Target Storage",
      cluster: "replication",
      metricValue: "Synchronized",
      metricLabel: "Edge Ready",
      detail:
        "Replica regions serving local low-latency inference workloads.",
      themeColor: "#10b981",
      hexColor: 0x10b981,
      position: [-0.6, -3.1, 1.7],
      geometryType: "layered-cylinder",
    },

    // =========================================================================
    // CLUSTER 4: Career Milestones & Experience (4 landmark nodes) — Ascending Spiral
    // =========================================================================
    {
      id: "c4-meta-core",
      name: "Meta Core Data",
      category: "Production Engineer",
      cluster: "milestones",
      metricValue: "Tier-0",
      metricLabel: "Production Eng",
      detail:
        "Led reliability, turnup, and caching infrastructure at planetary scale.",
      themeColor: "#38bdf8",
      hexColor: 0x38bdf8,
      position: [4.2, -1.8, -1.0],
      geometryType: "dodecahedron",
    },
    {
      id: "c4-meta-turnup",
      name: "10x Region Turnup",
      category: "Automation",
      cluster: "milestones",
      metricValue: "10x",
      metricLabel: "Faster Deploy",
      detail:
        "Engineered automated data bootstrap slashing region spin-up time.",
      themeColor: "#f59e0b",
      hexColor: 0xf59e0b,
      position: [4.6, -1.0, -0.4],
      geometryType: "octahedron",
    },
    {
      id: "c4-mlops-lead",
      name: "Platform SRE for ML",
      category: "MLOps Focus",
      cluster: "milestones",
      metricValue: "SRE + ML",
      metricLabel: "Domain Focus",
      detail:
        "Unifying high-throughput distributed systems with production LLM pipelines.",
      themeColor: "#a855f7",
      hexColor: 0xa855f7,
      position: [4.3, -0.2, 0.2],
      geometryType: "gyroscope",
    },
    {
      id: "c4-mba-econ",
      name: "MBA Strategic Systems",
      category: "Financial Eng",
      cluster: "milestones",
      metricValue: "Unit Econ",
      metricLabel: "MBA Lens",
      detail:
        "Aligning infrastructure investments with unit economics and token margins.",
      themeColor: "#10b981",
      hexColor: 0x10b981,
      position: [3.7, 0.8, 0.8],
      geometryType: "hex-prism",
    },

    // =========================================================================
    // CLUSTER 5: 5-Stage MLOps Pipeline (5 landmark nodes) — Direct Pipeline
    // =========================================================================
    {
      id: "c5-ingest-cdc",
      name: "Real-Time Ingestion Lake",
      category: "Stage 1: Ingestion",
      cluster: "mlops-pipeline",
      metricValue: metrics?.[2]?.value ?? "10+ PB",
      metricLabel: metrics?.[2]?.label ?? "Daily Ingestion",
      detail:
        metrics?.[2]?.detail ??
        "Streaming Kafka & CDC changelog pipelines with zero-copy validation.",
      themeColor: "#06b6d4",
      hexColor: 0x06b6d4,
      position: [-2.8, -4.5, 0.5],
      geometryType: "layered-cylinder",
    },
    {
      id: "c5-feat-online",
      name: "Online KV Feature Server",
      category: "Stage 2: Features",
      cluster: "mlops-pipeline",
      metricValue: "< 1ms",
      metricLabel: "P99 Lookup",
      detail:
        "Low-latency memory-tier feature serving bridging Memcache to Feast/Redis.",
      themeColor: "#6366f1",
      hexColor: 0x6366f1,
      position: [-1.4, -4.5, 0.5],
      geometryType: "hex-prism",
    },
    {
      id: "c5-train-ray",
      name: "Ray & Kubeflow GPU Fleet",
      category: "Stage 3: Training",
      cluster: "mlops-pipeline",
      metricValue: "Elastic",
      metricLabel: "GPU Workers",
      detail:
        "Distributed multi-node PyTorch/Ray cluster with fault-tolerant checkpointing.",
      themeColor: "#a855f7",
      hexColor: 0xa855f7,
      position: [0.0, -4.5, 0.5],
      geometryType: "gyroscope",
    },
    {
      id: "c5-serve-vllm",
      name: "vLLM High-Throughput Serving",
      category: "Stage 4: Serving",
      cluster: "mlops-pipeline",
      metricValue: "Continuous",
      metricLabel: "Batching Engine",
      detail:
        "High-throughput GPU inference with PagedAttention and KV-cache reuse.",
      themeColor: "#38bdf8",
      hexColor: 0x38bdf8,
      position: [1.4, -4.5, 0.5],
      geometryType: "dodecahedron",
    },
    {
      id: "c5-drift-guard",
      name: "Evidently Drift Guardrail",
      category: "Stage 5: Guardrails",
      cluster: "mlops-pipeline",
      metricValue: "Real-time",
      metricLabel: "KS-Test Alert",
      detail:
        "Continuous feature/prediction drift monitoring with canary threshold alarms.",
      themeColor: "#f59e0b",
      hexColor: 0xf59e0b,
      position: [2.8, -4.5, 0.5],
      geometryType: "torus-knot",
    },
  ];
}

export function getNodeById(id: string, portfolio?: Portfolio): MLOpsNodeData | undefined {
  return getMLOpsNodes(portfolio).find((n) => n.id === id);
}

export function getNodesByCluster(cluster: ClusterId, portfolio?: Portfolio): MLOpsNodeData[] {
  return getMLOpsNodes(portfolio).filter(
    (n) => n.cluster === cluster || (cluster === "mlops" && n.cluster === "mlops-pipeline"),
  );
}
