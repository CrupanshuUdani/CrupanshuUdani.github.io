/**
 * src/data/architecture-stages.ts
 * Re-exports schema-validated 5-Stage MLOps Reference Architecture data
 * from the single source of truth (@shared/portfolio & @shared/schema).
 */

import { portfolio } from "@shared/portfolio";
import type { ArchitectureMetric, ArchitectureStage } from "@shared/schema";

export type { ArchitectureMetric, ArchitectureStage };

export const ARCHITECTURE_STAGES: ArchitectureStage[] = portfolio.mlopsArchitecture;
