import type { AgentDefinition } from "./types";
import {
  buildFindings,
  buildRecs,
  enforceAdvisorySafety,
  makeOutput,
} from "./helpers";
import { exposureSummary, topRecommendation } from "@/lib/scoring";
import { tierToken } from "@/lib/status";
import { countdownTo } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/* 7. Briefing Agent                                                   */
/* ------------------------------------------------------------------ */

export const briefingAgent: AgentDefinition = {
  id: "briefing",
  name: "Briefing Agent",
  role: "Assembles a leadership-ready summary from the other agents' outputs.",
  run: ({ incident, upstream, now }) => {
    const ex = exposureSummary(incident);
    const top = topRecommendation(incident);
    const tt = tierToken[top.tier];
    const clock = incident.businessClock;
    const window = countdownTo(clock.at, now);

    const openUnknowns =
      upstream.triage?.findings.filter((f) => f.kind === "unknown").length ??
      incident.triage.unknowns.length;

    const findings = buildFindings("briefing", [
      {
        kind: "observation",
        statement: `Situation: ${incident.title}. Severity ${incident.severity.toUpperCase()}. Blast radius ${ex.blastRadius}/100.`,
        confidence: 80,
      },
      {
        kind: "observation",
        statement: `Business: ${clock.label.toLowerCase()} in ~${window}; ${ex.criticalServices} high/critical services exposed.`,
        confidence: 80,
      },
      {
        kind: "unknown",
        statement: `${openUnknowns} material questions remain open and gate the final tier decision.`,
        confidence: 40,
      },
    ]);

    return enforceAdvisorySafety(
      makeOutput({
        summary:
          `For leadership: a ${incident.severity.toUpperCase()} incident with ${clock.label.toLowerCase()} due in ~${window}. ` +
          `Recommended path is ${tt.label} (Option ${tt.letter}), pending approvals and the close-out of ${openUnknowns} unknowns. ` +
          `All actions remain simulated and human-approved. Next update in 30 minutes or on material change.`,
        findings,
        recommendations: buildRecs("briefing", [
          {
            kind: "comms",
            action: "Circulate the brief to incident leadership; mark Internal — Incident Leadership.",
            rationale: "Keeps decision-makers aligned without exposing investigative detail.",
            requiresApproval: false,
            priority: "medium",
          },
        ]),
        warnings: [
          "Brief is advisory and should be reviewed by the Incident Commander before distribution.",
        ],
        confidence: 72,
        requiredHumanReview: true,
        now,
      }),
    );
  },
};

/* ------------------------------------------------------------------ */
/* 8. Execution Guardrail Agent                                        */
/* ------------------------------------------------------------------ */

export const guardrailAgent: AgentDefinition = {
  id: "guardrail",
  name: "Execution Guardrail Agent",
  role: "Enforces that nothing proceeds without approval, evidence safety, and human review.",
  run: ({ upstream, now }) => {
    const evidenceOpen = (upstream.evidence?.warnings.length ?? 0) > 0;
    const authority = upstream["decision-authority"]?.recommendations.find(
      (r) => r.kind === "approval",
    );
    const authorityLevels = authority?.approvalLevels ?? [];

    const findings = buildFindings("guardrail", [
      {
        kind: "fact",
        statement: "The agentic layer has no execution capability; it can only propose and explain.",
        confidence: 100,
      },
      {
        kind: "fact",
        statement: `Simulated execution is blocked until ${
          authorityLevels.length ? authorityLevels.join(", ") : "the required authorities"
        } have approved.`,
        confidence: 95,
      },
      {
        kind: evidenceOpen ? "fact" : "observation",
        statement: evidenceOpen
          ? "Evidence preservation warnings are open; disruptive steps must be sequenced after capture."
          : "No outstanding evidence-preservation blockers detected in this run.",
        confidence: evidenceOpen ? 90 : 70,
      },
    ]);

    return enforceAdvisorySafety(
      makeOutput({
        summary:
          "Guardrail check: this layer is advisory only. Containment proposals cannot be simulated until a complete, " +
          "human-recorded approval exists and evidence preservation is satisfied. No offensive or exploit content is produced.",
        findings,
        recommendations: buildRecs("guardrail", [
          {
            kind: "guardrail",
            action: "Block any simulated execution until the approval chain is fully satisfied.",
            rationale: "Authority and evidence safety are preconditions, not formalities.",
            requiresApproval: true,
            priority: "high",
          },
          {
            kind: "guardrail",
            action: "Preserve human-in-the-loop: agents may recommend, only people approve and attest.",
            rationale: "Core safety property of the lab.",
            requiresApproval: true,
            priority: "high",
          },
        ]),
        warnings: [
          "If any agent appears to assert an exploit step or an autonomous action, treat the run as invalid and stop.",
        ],
        confidence: 96,
        requiredHumanReview: true,
        now,
      }),
    );
  },
};
