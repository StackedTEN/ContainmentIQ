import { z } from "zod";

/* ------------------------------------------------------------------ */
/* Enums                                                               */
/* ------------------------------------------------------------------ */

export const SEVERITIES = ["low", "medium", "high", "critical"] as const;
export type Severity = (typeof SEVERITIES)[number];

export const CONTAINMENT_TIERS = ["minimal", "targeted", "aggressive", "staged"] as const;
export type ContainmentTier = (typeof CONTAINMENT_TIERS)[number];

export const ACTION_STATUSES = [
  "Recommended",
  "Drafted",
  "Awaiting Approval",
  "Approved",
  "Rejected",
  "Simulated Executed",
  "Rolled Back",
] as const;
export type ActionStatus = (typeof ACTION_STATUSES)[number];

export const APPROVAL_LEVELS = [
  "IR Lead",
  "Incident Commander",
  "CISO",
  "Business Owner",
  "Legal",
  "Executive",
] as const;
export type ApprovalLevel = (typeof APPROVAL_LEVELS)[number];

export type ApprovalDecision = "pending" | "approved" | "rejected";
export type Volatility = "high" | "medium" | "low";

/* ------------------------------------------------------------------ */
/* Entities                                                            */
/* ------------------------------------------------------------------ */

export interface Identity {
  id: string;
  name: string;
  role: string;
  privileges: string[];
  mfa: boolean;
  risk: Severity;
  signal: string; // why this identity is implicated
}

export interface Asset {
  id: string;
  name: string;
  kind: "endpoint" | "server" | "saas" | "identity-provider" | "network";
  environment: "corp" | "finance" | "shared" | "cloud";
  criticality: Severity;
  signal: string;
}

export interface BusinessService {
  id: string;
  name: string;
  owner: string;
  sla: string;
  dependsOn: string[]; // asset ids
  risk: Severity;
}

export interface EvidenceItem {
  id: string;
  label: string;
  source: string;
  volatility: Volatility;
  preserveBeforeContainment: boolean;
  note: string;
}

export interface TriageBuckets {
  knownFacts: string[];
  assumptions: string[];
  unknowns: string[];
}

export interface ContainmentOption {
  id: string;
  tier: ContainmentTier;
  title: string;
  description: string;
  recommendedActions: string[];
  securityBenefit: string;
  businessImpact: string;
  evidenceImpact: string;
  recoveryImpact: string;
  approvalRequired: ApprovalLevel[];
  rollbackPlan: string;
  /** 0–100: how confident triage is that this tier fits the incident */
  confidence: number;
  /** 0–100: operational risk introduced by waiting on this option */
  riskOfDelay: number;
  simulatedSteps: string[];
}

export interface GraphNode {
  id: string;
  label: string;
  sublabel?: string;
  kind: "threat" | "identity" | "endpoint" | "server" | "saas" | "service";
  severity: Severity;
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  label?: string;
  suspected?: boolean;
}

export interface BlastGraph {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

export interface Incident {
  id: string;
  /** Short scenario key for the picker, e.g. "finance-endpoint". */
  scenario: string;
  /** One-line scenario label for cards/menus. */
  scenarioLabel: string;
  title: string;
  severity: Severity;
  detectedAt: string; // ISO
  /** The time-critical business milestone this incident is racing. */
  businessClock: {
    label: string; // e.g. "Payroll run", "Quarter close"
    at: string; // ISO deadline
    note: string; // one-line context
  };
  summary: string;
  triage: TriageBuckets;
  identities: Identity[];
  assets: Asset[];
  services: BusinessService[];
  evidence: EvidenceItem[];
  options: ContainmentOption[];
  graph: BlastGraph;
}

/* ------------------------------------------------------------------ */
/* Workflow state (mutable in the store)                               */
/* ------------------------------------------------------------------ */

export interface ApprovalStep {
  level: ApprovalLevel;
  decision: ApprovalDecision;
  approver?: string;
  decidedAt?: string;
  note?: string;
}

export interface ContainmentDecision {
  id: string;
  optionId: string;
  tier: ContainmentTier;
  title: string;
  status: ActionStatus;
  approvals: ApprovalStep[];
  createdAt: string;
  updatedAt: string;
}

export interface LedgerEntry {
  id: string;
  seq: number;
  timestamp: string;
  actor: string;
  action: string;
  detail: string;
  status?: ActionStatus;
  tier?: ContainmentTier;
  hash: string;
  prevHash: string;
}

/* ------------------------------------------------------------------ */
/* Zod schema — used by the Incident Intake form                       */
/* ------------------------------------------------------------------ */

export const intakeSchema = z.object({
  title: z.string().min(6, "Give the incident a descriptive title."),
  severity: z.enum(SEVERITIES),
  detectionSource: z.string().min(2, "Where did the signal originate?"),
  affectedIdentity: z.string().min(2, "Name the primary implicated identity."),
  affectedEnvironment: z.string().min(2, "Specify the affected environment."),
  businessDeadlineHours: z.coerce
    .number()
    .min(0, "Cannot be negative.")
    .max(168, "Keep within one week for the demo."),
  summary: z.string().min(20, "Add at least a couple of sentences of context."),
});

export type IntakeInput = z.infer<typeof intakeSchema>;
