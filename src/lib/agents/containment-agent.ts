import type { AgentDefinition } from "./types";
import {
  buildFindings,
  buildRecs,
  enforceAdvisorySafety,
  makeOutput,
  meanConfidence,
} from "./helpers";
import { rankedOptions, topRecommendation, recommendationScore } from "@/lib/scoring";
import { tierToken } from "@/lib/status";

/* ------------------------------------------------------------------ */
/* 3. Evidence Preservation Agent                                      */
/* ------------------------------------------------------------------ */

export const evidenceAgent: AgentDefinition = {
  id: "evidence",
  name: "Evidence Preservation Agent",
  role: "Flags volatile evidence that must be captured before any disruptive action.",
  run: ({ incident, now }) => {
    const preserveFirst = incident.evidence.filter((e) => e.preserveBeforeContainment);
    const volatile = preserveFirst.filter((e) => e.volatility === "high");

    const findings = buildFindings(
      "evidence",
      incident.evidence.map((e) => ({
        kind: e.preserveBeforeContainment ? ("fact" as const) : ("observation" as const),
        statement: `${e.label} (${e.source}) — ${e.volatility} volatility.${
          e.preserveBeforeContainment ? " Capture before containment." : ""
        }`,
        confidence: e.volatility === "high" ? 90 : 75,
        severity: e.volatility === "high" ? "high" : undefined,
        refs: [e.id],
      })),
    );

    return enforceAdvisorySafety(
      makeOutput({
        summary:
          `${preserveFirst.length} evidence items must be preserved before containment, of which ${volatile.length} are highly ` +
          `volatile and order-dependent. Sequencing matters: capture volatile memory and live sessions before any isolation, ` +
          `power, or teardown action.`,
        findings,
        recommendations: buildRecs("evidence", [
          {
            kind: "evidence",
            action: "Capture volatile memory and live session data on the affected endpoint before any isolation step.",
            rationale:
              "Isolation or power action can destroy in-memory payloads and active session artifacts that are needed for attribution.",
            requiresApproval: false,
            priority: "high",
          },
          {
            kind: "evidence",
            action: "Snapshot mailbox rules and audit logs before disabling the forwarding rule.",
            rationale: "Preserves attribution for the malicious rule before it is removed.",
            requiresApproval: false,
            priority: "medium",
          },
        ]),
        warnings: [
          "Do not isolate, power-off or reimage the affected endpoint before volatile capture completes.",
          "Any containment option that disrupts a session must be sequenced after evidence preservation.",
        ],
        confidence: meanConfidence(findings, 80),
        requiredHumanReview: true,
        now,
      }),
    );
  },
};

/* ------------------------------------------------------------------ */
/* 4. Containment Strategy Agent                                       */
/* ------------------------------------------------------------------ */

export const containmentAgent: AgentDefinition = {
  id: "containment",
  name: "Containment Strategy Agent",
  role: "Derives ranked, approval-gated containment proposals from upstream findings.",
  run: ({ incident, upstream, now }) => {
    const ranked = rankedOptions(incident);
    const top = topRecommendation(incident);
    const tt = tierToken[top.tier];

    const hasEvidenceWarnings = (upstream.evidence?.warnings.length ?? 0) > 0;
    const blastConfidence = upstream["blast-radius"]?.confidence ?? 60;

    // Findings describe the tradeoff space (no exploit detail, only posture).
    const findings = buildFindings(
      "containment",
      ranked.map((o) => ({
        kind: "observation" as const,
        statement: `${o.title}: fit ${recommendationScore(o)}/100 — ${o.businessImpact}`,
        confidence: o.confidence,
        refs: [o.id],
      })),
    );

    // Proposals are generated from the ranked options + upstream signal.
    const proposals = ranked.slice(0, 2);
    const recommendations = buildRecs("containment", [
      {
        kind: "containment",
        action: `Adopt ${tt.label} (Option ${tt.letter}) as the primary containment strategy.`,
        rationale:
          `Strongest composite fit (${recommendationScore(top)}/100), balancing confidence (${top.confidence}) against risk of delay ` +
          `(${top.riskOfDelay}). It cuts the most probable propagation route while protecting the ${incident.businessClock.label.toLowerCase()} path, with a defined rollback plan.`,
        requiresApproval: true,
        approvalLevels: top.approvalRequired,
        proposedOptionId: top.id,
        proposedTier: top.tier,
        priority: "high",
      },
      ...(proposals[1]
        ? [
            {
              kind: "containment" as const,
              action: `Hold ${tierToken[proposals[1].tier].label} (Option ${tierToken[proposals[1].tier].letter}) as the fallback.`,
              rationale: `Next-best fit (${recommendationScore(proposals[1])}/100) if confirmation shifts the picture.`,
              requiresApproval: true,
              approvalLevels: proposals[1].approvalRequired,
              proposedOptionId: proposals[1].id,
              proposedTier: proposals[1].tier,
              priority: "medium" as const,
            },
          ]
        : []),
      {
        kind: "guardrail",
        action: "Sequence all containment after evidence preservation completes.",
        rationale: "Evidence Preservation Agent flagged order-dependent volatile artifacts.",
        requiresApproval: true,
        priority: hasEvidenceWarnings ? "high" : "medium",
      },
    ]);

    return enforceAdvisorySafety(
      makeOutput({
        summary:
          `Recommended primary strategy: ${tt.label} (Option ${tt.letter}), fallback held in reserve. ` +
          `All proposals are advisory and require the listed approvals before any simulated execution.`,
        findings,
        recommendations,
        warnings: [
          "These are proposals, not actions. Nothing is executed without recorded human approval.",
          hasEvidenceWarnings
            ? "Evidence preservation warnings are open — disruptive steps must wait."
            : "Confirm evidence preservation status before disruptive steps.",
        ],
        confidence: Math.round((recommendationScore(top) + blastConfidence) / 2),
        requiredHumanReview: true,
        now,
      }),
    );
  },
};
