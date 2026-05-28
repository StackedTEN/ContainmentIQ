import type { ActionStatus, ContainmentDecision, Incident } from "./types";
import { recommendationScore, exposureSummary, topRecommendation } from "./scoring";
import { countdownTo } from "./utils";
import { tierToken } from "./status";

/**
 * Provider abstraction. The lab ships with a fully deterministic mock provider
 * so it runs with NO API keys. A real provider could be wired behind the same
 * interface (e.g. an internal route that calls an LLM). The mock never performs
 * any external action — it only formats analysis from local incident state.
 */
export interface AiProvider {
  id: string;
  available: boolean;
  triageNarrative(incident: Incident): TriageNarrative;
  executiveBrief(incident: Incident, decisions: ContainmentDecision[]): ExecutiveBrief;
}

export interface TriageNarrative {
  headline: string;
  assessment: string;
  recommendedTier: string;
  rationale: string;
  watchItems: string[];
}

export interface ExecutiveBrief {
  generatedAt: string;
  classification: string;
  situation: string;
  businessImpact: string;
  actionsTaken: string[];
  decisionsPending: string[];
  recommendation: string;
  nextUpdate: string;
}

/** Deterministic, key-free provider used by the public lab. */
export const mockAiProvider: AiProvider = {
  id: "deterministic-mock",
  available: false, // false => "no live LLM connected", deterministic output used

  triageNarrative(incident) {
    const ex = exposureSummary(incident);
    const top = topRecommendation(incident);
    const clock = incident.businessClock;
    const window = countdownTo(clock.at);
    const watch = incident.triage.unknowns.slice(0, 3).map((u) => `Resolve: ${u}`);
    return {
      headline: `${incident.title} — provisional ${incident.severity.toUpperCase()} assessment`,
      assessment:
        `Signals are consistent with the reported vector, with early indicators that warrant ` +
        `containment planning. Estimated blast radius ${ex.blastRadius}/100 across ` +
        `${ex.identities} identities, ${ex.assets} assets and ${ex.services} business services ` +
        `(${ex.criticalServices} high/critical). The ${clock.label.toLowerCase()} milestone is ~${window} away, ` +
        `which materially raises the cost of either over- or under-containing.`,
      recommendedTier: `${tierToken[top.tier].label} (Option ${tierToken[top.tier].letter})`,
      rationale:
        `Highest composite fit at ${recommendationScore(top)}/100, balancing triage confidence ` +
        `(${top.confidence}) against the operational risk of delay (${top.riskOfDelay}). ` +
        `It protects the ${clock.label.toLowerCase()} path while cutting the most probable propagation routes.`,
      watchItems: [
        ...watch,
        `Preserve ${ex.evidenceToPreserve} volatile evidence items before any containment action.`,
      ],
    };
  },

  executiveBrief(incident, decisions) {
    const ex = exposureSummary(incident);
    const top = topRecommendation(incident);
    const clock = incident.businessClock;
    const window = countdownTo(clock.at);

    const isExecuted = (s: ActionStatus) =>
      s === "Simulated Executed" || s === "Approved";
    const actionsTaken = decisions
      .filter((d) => isExecuted(d.status))
      .map((d) => `${d.title} — ${d.status} (simulated)`);
    const pending = decisions
      .filter((d) => d.status === "Awaiting Approval" || d.status === "Drafted")
      .map((d) => `${d.title} — ${d.status}`);

    return {
      generatedAt: new Date().toISOString(),
      classification: "Internal — Incident Leadership",
      situation:
        `${incident.title}. Severity ${incident.severity.toUpperCase()}. ` +
        `${incident.summary} Blast radius is currently scored ${ex.blastRadius}/100.`,
      businessImpact:
        `${clock.label} is due in ~${window} (${clock.note}). ${ex.criticalServices} high/critical ` +
        `business services are within the exposure set. The objective is to contain the threat ` +
        `without disrupting the ${clock.label.toLowerCase()} or destroying evidence required for investigation.`,
      actionsTaken: actionsTaken.length
        ? actionsTaken
        : ["No containment actions approved or simulated yet."],
      decisionsPending: pending.length
        ? pending
        : [`Awaiting selection and routing of a containment option.`],
      recommendation:
        `Proceed with ${tierToken[top.tier].label} (Option ${tierToken[top.tier].letter}); ` +
        `it offers the strongest balance of risk reduction and business continuity, with a ` +
        `defined rollback path. All actions remain simulated in this lab.`,
      nextUpdate: "Next leadership update in 30 minutes, or on material status change.",
    };
  },
};

/** Single accessor so screens never reach for a provider directly. */
export function getAiProvider(): AiProvider {
  return mockAiProvider;
}
