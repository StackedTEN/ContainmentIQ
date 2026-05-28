import type { AgentDefinition } from "./types";
import {
  buildFindings,
  buildRecs,
  enforceAdvisorySafety,
  makeOutput,
  meanConfidence,
} from "./helpers";
import { exposureSummary } from "@/lib/scoring";
import { countdownTo } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/* 1. Triage Agent                                                     */
/* ------------------------------------------------------------------ */

export const triageAgent: AgentDefinition = {
  id: "triage",
  name: "Triage Agent",
  role: "Separates what we know from what we are assuming and what is still unknown.",
  run: ({ incident, now }) => {
    const ex = exposureSummary(incident);
    const clock = incident.businessClock;
    const window = countdownTo(clock.at, now);

    const findings = buildFindings("triage", [
      ...incident.triage.knownFacts.map((s) => ({
        kind: "fact" as const,
        statement: s,
        confidence: 90,
      })),
      ...incident.triage.assumptions.map((s) => ({
        kind: "assumption" as const,
        statement: s,
        confidence: 55,
      })),
      ...incident.triage.unknowns.map((s) => ({
        kind: "unknown" as const,
        statement: s,
        confidence: 25,
      })),
    ]);

    const recommendations = buildRecs("triage", [
      {
        kind: "investigation",
        action: "Resolve the open unknowns before escalating containment tier.",
        rationale:
          "Several load-bearing questions (payment-gateway access, exfil scope, service-account reuse) are unresolved; closing them changes which containment tier is proportionate.",
        requiresApproval: false,
        priority: "high",
      },
      {
        kind: "investigation",
        action: "Treat the privileged identity's credentials as compromised pending proof otherwise.",
        rationale:
          "Working assumption with high cost-of-being-wrong; cheap to act on, expensive to ignore.",
        requiresApproval: false,
        priority: "medium",
      },
    ]);

    return enforceAdvisorySafety(
      makeOutput({
        summary:
          `Provisional ${incident.severity.toUpperCase()} assessment. Blast radius ~${ex.blastRadius}/100 across ` +
          `${ex.identities} identities, ${ex.assets} assets and ${ex.services} services. The ${clock.label.toLowerCase()} milestone opens in ~${window}, ` +
          `so both over- and under-containment carry real cost. ${incident.triage.unknowns.length} material unknowns remain open.`,
        findings,
        recommendations,
        warnings: [
          "Assumptions are not facts — do not let the working hypotheses drive irreversible action.",
          "Deterministic mock assessment; no live model is connected.",
        ],
        confidence: meanConfidence(findings, 55),
        requiredHumanReview: true,
        now,
      }),
    );
  },
};

/* ------------------------------------------------------------------ */
/* 2. Blast Radius Agent                                               */
/* ------------------------------------------------------------------ */

export const blastRadiusAgent: AgentDefinition = {
  id: "blast-radius",
  name: "Blast Radius Agent",
  role: "Estimates how far the threat could spread and which paths are unconfirmed.",
  run: ({ incident, now }) => {
    const ex = exposureSummary(incident);
    const suspected = incident.graph.edges.filter((e) => e.suspected);
    const confirmed = incident.graph.edges.filter((e) => !e.suspected);
    const criticalAssets = incident.assets.filter(
      (a) => a.criticality === "critical" || a.criticality === "high",
    );

    const findings = buildFindings("blast-radius", [
      {
        kind: "fact",
        statement: `${confirmed.length} observed relationships and ${suspected.length} suspected (unconfirmed) propagation paths in the graph.`,
        confidence: 85,
        severity: "high",
      },
      {
        kind: "assumption",
        statement: `Suspected lateral movement to shared finance infrastructure is plausible but not yet confirmed.`,
        confidence: 50,
        severity: "high",
        refs: suspected.map((e) => e.id),
      },
      {
        kind: "fact",
        statement: `${criticalAssets.length} high/critical assets sit within the exposure set.`,
        confidence: 88,
        refs: criticalAssets.map((a) => a.id),
      },
      {
        kind: "unknown",
        statement: "Whether the reachable payment gateway has actually been accessed.",
        confidence: 20,
        severity: "critical",
      },
    ]);

    return enforceAdvisorySafety(
      makeOutput({
        summary:
          `Composite blast radius ${ex.blastRadius}/100. The concentration of privilege over time-critical services, ` +
          `plus ${suspected.length} suspected lateral paths, is what drives the score. Cutting the most probable propagation ` +
          `route should be prioritised over breadth.`,
        findings,
        recommendations: buildRecs("blast-radius", [
          {
            kind: "containment",
            action: "Prioritise containment that severs the suspected lateral path before broad isolation.",
            rationale:
              "Targeted disruption of the most probable propagation route reduces spread with the least collateral impact.",
            requiresApproval: true,
            priority: "high",
          },
          {
            kind: "investigation",
            action: "Confirm or refute the suspected SMB lateral movement before escalating tier.",
            rationale: "Confirmation materially changes the proportionate response.",
            requiresApproval: false,
            priority: "high",
          },
        ]),
        warnings: [
          "Suspected edges are unconfirmed; treating them as confirmed risks over-containment.",
        ],
        confidence: meanConfidence(findings, 60),
        requiredHumanReview: true,
        now,
      }),
    );
  },
};
