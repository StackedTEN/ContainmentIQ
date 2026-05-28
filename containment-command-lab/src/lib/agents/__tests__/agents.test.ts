import { describe, it, expect } from "vitest";
import {
  AGENTS,
  runAgents,
  agentProposedOptions,
  decisionAuthority,
  canSimulateExecute,
} from "@/lib/agents";
import {
  AGENT_IDS,
  type AgentOutput,
  type FindingKind,
  type RecommendationKind,
} from "@/lib/agents/types";
import { demoIncident } from "@/lib/mock-data";
import type { ContainmentDecision } from "@/lib/types";

const FIXED_NOW = Date.UTC(2026, 4, 28, 12, 0, 0); // deterministic clock

const VALID_FINDING_KINDS: FindingKind[] = ["fact", "assumption", "unknown", "observation"];
const VALID_REC_KINDS: RecommendationKind[] = [
  "containment",
  "evidence",
  "approval",
  "comms",
  "investigation",
  "guardrail",
];

function assertValidOutput(output: AgentOutput) {
  // Required top-level fields
  expect(typeof output.summary).toBe("string");
  expect(output.summary.length).toBeGreaterThan(0);
  expect(Array.isArray(output.findings)).toBe(true);
  expect(Array.isArray(output.recommendations)).toBe(true);
  expect(Array.isArray(output.warnings)).toBe(true);
  expect(typeof output.confidence).toBe("number");
  expect(output.confidence).toBeGreaterThanOrEqual(0);
  expect(output.confidence).toBeLessThanOrEqual(100);
  expect(typeof output.requiredHumanReview).toBe("boolean");
  // generatedAt is a valid ISO timestamp
  expect(Number.isNaN(Date.parse(output.generatedAt))).toBe(false);

  // Findings shape + fact/assumption/unknown separation
  for (const f of output.findings) {
    expect(typeof f.id).toBe("string");
    expect(VALID_FINDING_KINDS).toContain(f.kind);
    expect(typeof f.statement).toBe("string");
    expect(f.statement.length).toBeGreaterThan(0);
    expect(f.confidence).toBeGreaterThanOrEqual(0);
    expect(f.confidence).toBeLessThanOrEqual(100);
  }

  // Recommendation shape + only allowed (non-offensive) kinds
  for (const r of output.recommendations) {
    expect(typeof r.id).toBe("string");
    expect(VALID_REC_KINDS).toContain(r.kind);
    expect(typeof r.action).toBe("string");
    expect(typeof r.rationale).toBe("string");
    expect(typeof r.requiresApproval).toBe("boolean");
    expect(["low", "medium", "high"]).toContain(r.priority);
  }
}

describe("agent registry", () => {
  it("registers all eight agents with unique, known ids", () => {
    expect(AGENTS).toHaveLength(8);
    const ids = AGENTS.map((a) => a.id);
    expect(new Set(ids).size).toBe(8);
    for (const id of ids) expect(AGENT_IDS).toContain(id);
  });
});

describe("individual agent outputs", () => {
  for (const agent of AGENTS) {
    it(`${agent.id} produces a well-formed output`, () => {
      const output = agent.run({ incident: demoIncident, upstream: {}, now: FIXED_NOW });
      assertValidOutput(output);
    });
  }
});

describe("runAgents orchestration", () => {
  it("returns a complete, advisory-only run with all agents", () => {
    const run = runAgents(demoIncident, FIXED_NOW);
    expect(run.entries).toHaveLength(8);
    expect(run.advisoryOnly).toBe(true);
    expect(run.provider).toBe("deterministic-mock");
    expect(run.overallConfidence).toBeGreaterThanOrEqual(0);
    expect(run.overallConfidence).toBeLessThanOrEqual(100);
    expect(run.warningCount).toBeGreaterThan(0);
    for (const entry of run.entries) {
      expect(typeof entry.durationMs).toBe("number");
      assertValidOutput(entry.output);
    }
  });

  it("is deterministic for a fixed clock (with an injected deterministic timer)", () => {
    // durationMs is measured wall-clock time, which is intentionally real in the
    // UI. For the determinism guarantee we inject a deterministic timer so a
    // fixed clock yields byte-identical runs — including the timing metadata.
    const timer = () => 0;
    const a = runAgents(demoIncident, FIXED_NOW, { timer });
    const b = runAgents(demoIncident, FIXED_NOW, { timer });
    expect(JSON.stringify(a.entries)).toBe(JSON.stringify(b.entries));
    // Timing metadata is still present on every entry.
    for (const entry of a.entries) {
      expect(typeof entry.durationMs).toBe("number");
    }
  });

  it("still measures real per-agent duration without an injected timer", () => {
    const run = runAgents(demoIncident, FIXED_NOW);
    for (const entry of run.entries) {
      expect(typeof entry.durationMs).toBe("number");
      expect(entry.durationMs).toBeGreaterThanOrEqual(0);
    }
  });
});

describe("safety properties", () => {
  const run = runAgents(demoIncident, FIXED_NOW);

  it("flags human review on every agent output", () => {
    for (const entry of run.entries) {
      expect(entry.output.requiredHumanReview).toBe(true);
    }
    expect(run.requiresHumanReview).toBe(true);
  });

  it("forces approval on every containment and guardrail recommendation", () => {
    for (const entry of run.entries) {
      for (const r of entry.output.recommendations) {
        if (r.kind === "containment" || r.kind === "guardrail") {
          expect(r.requiresApproval).toBe(true);
        }
      }
    }
  });

  it("separates facts, assumptions and unknowns in triage", () => {
    const triage = run.entries.find((e) => e.agentId === "triage")!.output;
    const kinds = new Set(triage.findings.map((f) => f.kind));
    expect(kinds.has("fact")).toBe(true);
    expect(kinds.has("assumption")).toBe(true);
    expect(kinds.has("unknown")).toBe(true);
  });

  it("evidence agent warns before disruptive actions", () => {
    const ev = run.entries.find((e) => e.agentId === "evidence")!.output;
    expect(ev.warnings.length).toBeGreaterThan(0);
  });
});

describe("agent-derived containment proposals", () => {
  const run = runAgents(demoIncident, FIXED_NOW);

  it("maps proposals onto real catalogued options", () => {
    const proposals = agentProposedOptions(run, demoIncident);
    expect(proposals.length).toBeGreaterThan(0);
    for (const p of proposals) {
      expect(demoIncident.options.some((o) => o.id === p.option.id)).toBe(true);
      expect(p.recommendation.requiresApproval).toBe(true);
    }
  });

  it("produces a decision-authority recommendation with approval levels", () => {
    const authority = decisionAuthority(run);
    expect(authority).toBeDefined();
    expect(authority!.approvalLevels && authority!.approvalLevels.length).toBeGreaterThan(0);
  });
});

describe("execution guardrail", () => {
  const base: ContainmentDecision = {
    id: "dec_test",
    optionId: demoIncident.options[0].id,
    tier: demoIncident.options[0].tier,
    title: demoIncident.options[0].title,
    status: "Drafted",
    createdAt: new Date(FIXED_NOW).toISOString(),
    updatedAt: new Date(FIXED_NOW).toISOString(),
    approvals: [
      { level: "IR Lead", decision: "pending" },
      { level: "Incident Commander", decision: "pending" },
    ],
  };

  it("blocks simulated execution before approval", () => {
    const res = canSimulateExecute(base);
    expect(res.allowed).toBe(false);
    expect(res.reasons.length).toBeGreaterThan(0);
  });

  it("allows simulated execution only when fully approved", () => {
    const approved: ContainmentDecision = {
      ...base,
      status: "Approved",
      approvals: base.approvals.map((a) => ({ ...a, decision: "approved" })),
    };
    const res = canSimulateExecute(approved);
    expect(res.allowed).toBe(true);
    expect(res.reasons).toHaveLength(0);
  });
});
