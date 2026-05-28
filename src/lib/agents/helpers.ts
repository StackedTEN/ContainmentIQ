import type {
  AgentFinding,
  AgentId,
  AgentOutput,
  AgentRecommendation,
  FindingKind,
  Priority,
  RecommendationKind,
} from "./types";
import type { ApprovalLevel, ContainmentTier, Severity } from "@/lib/types";

/**
 * Deterministic id helpers. Ids are derived from the agent + a stable index so
 * repeated runs over the same incident produce identical structures (important
 * for snapshotting, diffing and tests). No randomness.
 */
export function findingId(agent: AgentId, n: number): string {
  return `f-${agent}-${n}`;
}

export function recId(agent: AgentId, n: number): string {
  return `r-${agent}-${n}`;
}

interface FindingInit {
  kind: FindingKind;
  statement: string;
  confidence: number;
  severity?: Severity;
  refs?: string[];
}

interface RecInit {
  kind: RecommendationKind;
  action: string;
  rationale: string;
  requiresApproval: boolean;
  priority: Priority;
  approvalLevels?: ApprovalLevel[];
  proposedOptionId?: string;
  proposedTier?: ContainmentTier;
}

/** Build a findings array with stable ids. */
export function buildFindings(agent: AgentId, inits: FindingInit[]): AgentFinding[] {
  return inits.map((f, i) => ({ id: findingId(agent, i), ...f }));
}

/** Build a recommendations array with stable ids. */
export function buildRecs(agent: AgentId, inits: RecInit[]): AgentRecommendation[] {
  return inits.map((r, i) => ({ id: recId(agent, i), ...r }));
}

const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));

/** Mean confidence across findings, clamped to 0–100. */
export function meanConfidence(findings: AgentFinding[], fallback = 60): number {
  if (findings.length === 0) return clamp(fallback);
  return clamp(findings.reduce((s, f) => s + f.confidence, 0) / findings.length);
}

export interface OutputInit {
  summary: string;
  findings: AgentFinding[];
  recommendations: AgentRecommendation[];
  warnings: string[];
  confidence: number;
  requiredHumanReview: boolean;
  now: number;
}

export function makeOutput(init: OutputInit): AgentOutput {
  return {
    summary: init.summary,
    findings: init.findings,
    recommendations: init.recommendations,
    warnings: init.warnings,
    confidence: clamp(init.confidence),
    requiredHumanReview: init.requiredHumanReview,
    generatedAt: new Date(init.now).toISOString(),
  };
}

/**
 * Shared safety guard applied to every agent output. The agentic layer is
 * advisory only, so any recommendation that would disrupt a system is forced to
 * require human approval regardless of what an agent proposed.
 */
export function enforceAdvisorySafety(output: AgentOutput): AgentOutput {
  const disruptive: RecommendationKind[] = ["containment", "guardrail"];
  const recommendations = output.recommendations.map((r) =>
    disruptive.includes(r.kind) ? { ...r, requiresApproval: true } : r,
  );
  const requiredHumanReview =
    output.requiredHumanReview ||
    recommendations.some((r) => r.requiresApproval);
  return { ...output, recommendations, requiredHumanReview };
}
