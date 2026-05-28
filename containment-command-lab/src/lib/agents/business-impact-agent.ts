import type { AgentDefinition } from "./types";
import type { ApprovalLevel } from "@/lib/types";
import {
  buildFindings,
  buildRecs,
  enforceAdvisorySafety,
  makeOutput,
  meanConfidence,
} from "./helpers";
import { exposureSummary, topRecommendation } from "@/lib/scoring";
import { severityToken, tierToken } from "@/lib/status";
import { countdownTo } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/* 5. Business Impact Agent                                            */
/* ------------------------------------------------------------------ */

export const businessImpactAgent: AgentDefinition = {
  id: "business-impact",
  name: "Business Impact Agent",
  role: "Weighs containment against business continuity and time-critical deadlines.",
  run: ({ incident, now }) => {
    const ex = exposureSummary(incident);
    const clock = incident.businessClock;
    const window = countdownTo(clock.at, now);
    const critical = incident.services.filter(
      (s) => s.risk === "critical" || s.risk === "high",
    );

    const findings = buildFindings("business-impact", [
      {
        kind: "fact",
        statement: `${clock.label} is due in ~${window}; ${clock.note} Disruption carries direct operational and reputational cost.`,
        confidence: 85,
        severity: "high",
      },
      ...critical.map((s) => ({
        kind: "fact" as const,
        statement: `${s.name} (owner: ${s.owner}) is in the exposure set — ${s.sla}.`,
        confidence: 80,
        severity: s.risk,
        refs: [s.id],
      })),
      {
        kind: "assumption",
        statement: `The ${clock.label.toLowerCase()} remains achievable if containment is targeted rather than broad.`,
        confidence: 50,
      },
    ]);

    return enforceAdvisorySafety(
      makeOutput({
        summary:
          `${critical.length} high/critical business services are exposed against ${clock.label.toLowerCase()} in ~${window}. ` +
          `The objective is to contain the threat without breaking the ${clock.label.toLowerCase()} or destroying evidence. ` +
          `This trade-off should be owned by the business, not decided by the security team alone.`,
        findings,
        recommendations: buildRecs("business-impact", [
          {
            kind: "comms",
            action: `Brief the owner(s) of ${clock.label.toLowerCase()} now and co-own the containment trade-off.`,
            rationale:
              "The cost of disrupting the business milestone is a business decision; owners need the picture before a tier is chosen.",
            requiresApproval: false,
            priority: "high",
          },
          {
            kind: "containment",
            action: `Prefer a containment tier that preserves the ${clock.label.toLowerCase()} path where risk allows.`,
            rationale: "Minimises business disruption while still cutting probable propagation.",
            requiresApproval: true,
            priority: "high",
          },
        ]),
        warnings: [
          `Over-containment could break the ${clock.label.toLowerCase()}; under-containment could extend the exposure. Neither is purely a security call.`,
        ],
        confidence: meanConfidence(findings, 65),
        requiredHumanReview: true,
        now,
      }),
    );
  },
};

/* ------------------------------------------------------------------ */
/* 6. Decision Authority Agent                                         */
/* ------------------------------------------------------------------ */

const SEVERITY_FLOOR: Record<string, ApprovalLevel[]> = {
  low: ["IR Lead"],
  medium: ["IR Lead", "Incident Commander"],
  high: ["IR Lead", "Incident Commander", "CISO"],
  critical: ["IR Lead", "Incident Commander", "CISO", "Business Owner"],
};

export const decisionAuthorityAgent: AgentDefinition = {
  id: "decision-authority",
  name: "Decision Authority Agent",
  role: "Names who must authorise the proposed containment, and why.",
  run: ({ incident, upstream, now }) => {
    const top = topRecommendation(incident);
    const tt = tierToken[top.tier];

    // Authority = the proposed option's required approvers, unioned with the
    // severity floor, so authority never drops below the incident's severity.
    const fromOption = upstream.containment?.recommendations.find(
      (r) => r.kind === "containment" && r.approvalLevels?.length,
    )?.approvalLevels;
    const floor = SEVERITY_FLOOR[incident.severity] ?? SEVERITY_FLOOR.high;
    const required = Array.from(new Set([...(fromOption ?? top.approvalRequired), ...floor]));

    const findings = buildFindings("decision-authority", [
      {
        kind: "fact",
        statement: `Incident severity is ${severityToken[incident.severity].label}; authority must meet at least the severity floor.`,
        confidence: 90,
      },
      {
        kind: "observation",
        statement: `Proposed primary strategy (${tt.label}) lists required approvals: ${top.approvalRequired.join(", ")}.`,
        confidence: 85,
        refs: [top.id],
      },
    ]);

    return enforceAdvisorySafety(
      makeOutput({
        summary:
          `Authorisation required from ${required.length} role(s): ${required.join(", ")}. ` +
          `No containment may be simulated until each has explicitly approved. The agentic layer recommends; these humans decide.`,
        findings,
        recommendations: buildRecs("decision-authority", [
          {
            kind: "approval",
            action: `Route the proposed containment to: ${required.join(", ")}.`,
            rationale: "Matches the proposed tier's required approvers and the severity floor.",
            requiresApproval: true,
            approvalLevels: required,
            proposedOptionId: top.id,
            proposedTier: top.tier,
            priority: "high",
          },
        ]),
        warnings: [
          "Authority must not be skipped or compressed under time pressure; the business clock is not a reason to bypass approval.",
        ],
        confidence: 82,
        requiredHumanReview: true,
        now,
      }),
    );
  },
};
