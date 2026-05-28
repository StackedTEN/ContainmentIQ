import type { Incident } from "@/lib/types";
import { shortId } from "@/lib/utils";
import type {
  AgentDefinition,
  AgentId,
  AgentOutput,
  AgentRun,
  AgentRunEntry,
} from "./types";
import { getAgentProvider } from "./provider";
import { triageAgent, blastRadiusAgent } from "./triage-agent";
import { evidenceAgent, containmentAgent } from "./containment-agent";
import { businessImpactAgent, decisionAuthorityAgent } from "./business-impact-agent";
import { briefingAgent, guardrailAgent } from "./briefing-agent";

/**
 * Ordered list of agents. Order matters: later agents consume the outputs of
 * earlier ones via `input.upstream` (e.g. Containment reads Blast Radius +
 * Evidence; Guardrail reads everything).
 */
export const AGENTS: AgentDefinition[] = [
  triageAgent,
  blastRadiusAgent,
  evidenceAgent,
  containmentAgent,
  businessImpactAgent,
  decisionAuthorityAgent,
  briefingAgent,
  guardrailAgent,
];

const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));

/** Options for {@link runAgents}. */
export interface RunAgentsOptions {
  /**
   * Monotonic timer used to measure each agent's duration. Defaults to
   * `performance.now`. Tests inject a deterministic timer so a fixed clock
   * yields byte-identical runs; production keeps real, measured timings.
   */
  timer?: () => number;
}

const defaultTimer = (): number =>
  typeof performance !== "undefined" && performance.now ? performance.now() : 0;

/**
 * Run every agent in order, feeding each one the outputs of those before it.
 * Deterministic given a fixed `now` (and a deterministic `timer`). Performs no
 * I/O and no real actions.
 */
export function runAgents(
  incident: Incident,
  now: number = Date.now(),
  options: RunAgentsOptions = {},
): AgentRun {
  const provider = getAgentProvider();
  const timer = options.timer ?? defaultTimer;
  const upstream: Partial<Record<AgentId, AgentOutput>> = {};
  const entries: AgentRunEntry[] = [];

  for (const agent of AGENTS) {
    const t0 = timer();
    const output = agent.run({ incident, upstream, now });
    const t1 = timer();
    upstream[agent.id] = output;
    entries.push({
      agentId: agent.id,
      name: agent.name,
      role: agent.role,
      output,
      durationMs: Math.max(0, Math.round(t1 - t0)),
    });
  }

  const overallConfidence = clamp(
    entries.reduce((s, e) => s + e.output.confidence, 0) / Math.max(1, entries.length),
  );
  const warningCount = entries.reduce((s, e) => s + e.output.warnings.length, 0);
  const requiresHumanReview = entries.some((e) => e.output.requiredHumanReview);

  const iso = new Date(now).toISOString();
  return {
    id: shortId("run"),
    startedAt: iso,
    finishedAt: iso,
    provider: provider.id,
    advisoryOnly: true,
    entries,
    overallConfidence,
    warningCount,
    requiresHumanReview,
  };
}

/* ------------------------------------------------------------------ */
/* Selectors                                                           */
/* ------------------------------------------------------------------ */

export function getEntry(run: AgentRun | undefined, id: AgentId): AgentRunEntry | undefined {
  return run?.entries.find((e) => e.agentId === id);
}

/**
 * Containment options *generated from agent findings*: maps the Containment
 * Strategy Agent's proposals back onto the catalogued options, in proposal order.
 */
export function agentProposedOptions(run: AgentRun | undefined, incident: Incident) {
  const entry = getEntry(run, "containment");
  if (!entry) return [];
  return entry.output.recommendations
    .filter((r) => r.kind === "containment" && r.proposedOptionId)
    .map((r) => {
      const option = incident.options.find((o) => o.id === r.proposedOptionId);
      return option ? { option, recommendation: r } : null;
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);
}

/** Decision-authority recommendation from the latest run, if any. */
export function decisionAuthority(run: AgentRun | undefined) {
  return getEntry(run, "decision-authority")?.output.recommendations.find(
    (r) => r.kind === "approval",
  );
}

export * from "./types";
export { getAgentProvider } from "./provider";
export { canSimulateExecute } from "./guardrail";
export type { GuardrailResult } from "./guardrail";
