import type {
  ApprovalLevel,
  ContainmentTier,
  Incident,
  Severity,
} from "@/lib/types";

/* ------------------------------------------------------------------ */
/* Agent identity                                                      */
/* ------------------------------------------------------------------ */

export const AGENT_IDS = [
  "triage",
  "blast-radius",
  "evidence",
  "containment",
  "business-impact",
  "decision-authority",
  "briefing",
  "guardrail",
] as const;

export type AgentId = (typeof AGENT_IDS)[number];

/* ------------------------------------------------------------------ */
/* Findings & recommendations                                          */
/* ------------------------------------------------------------------ */

/**
 * Every finding is explicitly typed as a fact, an assumption, an unknown, or a
 * neutral observation. Keeping these separate is a core safety property: the
 * agentic layer must never let an assumption masquerade as a confirmed fact.
 */
export type FindingKind = "fact" | "assumption" | "unknown" | "observation";

export type RecommendationKind =
  | "containment"
  | "evidence"
  | "approval"
  | "comms"
  | "investigation"
  | "guardrail";

export type Priority = "low" | "medium" | "high";

export interface AgentFinding {
  id: string;
  kind: FindingKind;
  statement: string;
  /** Optional severity of the finding itself. */
  severity?: Severity;
  /** 0–100 — how confident the agent is in this specific finding. */
  confidence: number;
  /** Entity ids (identities/assets/services/evidence/graph) this refers to. */
  refs?: string[];
}

export interface AgentRecommendation {
  id: string;
  kind: RecommendationKind;
  action: string;
  rationale: string;
  /** Containment / disruptive actions must always require human approval. */
  requiresApproval: boolean;
  approvalLevels?: ApprovalLevel[];
  /** When the recommendation maps onto a catalogued containment option. */
  proposedOptionId?: string;
  proposedTier?: ContainmentTier;
  priority: Priority;
}

/* ------------------------------------------------------------------ */
/* Agent I/O                                                           */
/* ------------------------------------------------------------------ */

export interface AgentOutput {
  summary: string;
  findings: AgentFinding[];
  recommendations: AgentRecommendation[];
  warnings: string[];
  /** 0–100 overall confidence in this output. */
  confidence: number;
  /** True when a human must review before anything proceeds. */
  requiredHumanReview: boolean;
  generatedAt: string; // ISO
}

export interface AgentInput {
  incident: Incident;
  /** Outputs from agents that already ran earlier in the same run. */
  upstream: Partial<Record<AgentId, AgentOutput>>;
  /** Injected clock — keeps agents deterministic and testable. */
  now: number;
}

export interface AgentDefinition {
  id: AgentId;
  name: string;
  role: string;
  /** Pure, deterministic given the same input. Never performs side effects. */
  run: (input: AgentInput) => AgentOutput;
}

/* ------------------------------------------------------------------ */
/* Run records                                                         */
/* ------------------------------------------------------------------ */

export interface AgentRunEntry {
  agentId: AgentId;
  name: string;
  role: string;
  output: AgentOutput;
  durationMs: number;
}

export interface AgentRun {
  id: string;
  startedAt: string;
  finishedAt: string;
  provider: string;
  advisoryOnly: true; // structural reminder: this layer never executes
  entries: AgentRunEntry[];
  overallConfidence: number;
  warningCount: number;
  requiresHumanReview: boolean;
}
