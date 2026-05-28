import type { AgentId, AgentInput, AgentOutput } from "./types";

/**
 * Provider abstraction for the agentic layer.
 *
 * By design the lab ships with the **deterministic** provider enabled. A real
 * LLM could be wired in behind `enhance()` — taking a deterministic baseline
 * output and refining its prose — but it is intentionally disabled here:
 *
 *   1. The public lab must run with no API keys and no external calls.
 *   2. Determinism keeps outputs reproducible and testable.
 *   3. Enabling an LLM would require a server route that holds the key; the
 *      browser never sees it. That route is deliberately not included.
 *
 * If enabled in a private deployment, the LLM may only *rewrite* the baseline's
 * narrative fields. It must not invent findings, downgrade a fact to certainty,
 * remove warnings, or clear `requiredHumanReview` — those remain owned by the
 * deterministic core.
 */
export interface AgentProvider {
  id: string;
  enabled: boolean;
  /** Optional refinement step. Absent on the deterministic provider. */
  enhance?: (
    agentId: AgentId,
    baseline: AgentOutput,
    input: AgentInput,
  ) => Promise<AgentOutput>;
}

export const deterministicProvider: AgentProvider = {
  id: "deterministic-mock",
  enabled: true,
};

/** Stub only — not wired to any network and not enabled. */
export const llmProvider: AgentProvider = {
  id: "llm (disabled)",
  enabled: false,
};

/** Compile-time flag. Flip in a private build *and* supply a real `enhance`. */
export const AGENT_LLM_ENABLED = false as const;

export function getAgentProvider(): AgentProvider {
  return AGENT_LLM_ENABLED && llmProvider.enabled
    ? llmProvider
    : deterministicProvider;
}
