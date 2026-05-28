import type { ContainmentOption, Incident, Severity } from "./types";

const severityWeight: Record<Severity, number> = {
  low: 1,
  medium: 2,
  high: 3,
  critical: 4,
};

export function severityScore(s: Severity): number {
  return severityWeight[s];
}

/**
 * Composite recommendation score (0–100) for a containment option.
 * Higher = stronger overall fit. Balances triage confidence against the
 * operational risk of delaying that option. Deterministic — no randomness.
 */
export function recommendationScore(option: ContainmentOption): number {
  const base = option.confidence * 0.7 + option.riskOfDelay * 0.3;
  return Math.round(Math.min(100, Math.max(0, base)));
}

export function rankedOptions(incident: Incident): ContainmentOption[] {
  return [...incident.options].sort(
    (a, b) => recommendationScore(b) - recommendationScore(a),
  );
}

export function topRecommendation(incident: Incident): ContainmentOption {
  return rankedOptions(incident)[0];
}

/**
 * Blast-radius score (0–100): how far the incident could spread, derived from
 * affected identities, assets, services and graph connectivity.
 */
export function blastRadiusScore(incident: Incident): number {
  const idW = incident.identities.reduce((n, i) => n + severityScore(i.risk), 0);
  const asW = incident.assets.reduce((n, a) => n + severityScore(a.criticality), 0);
  const svW = incident.services.reduce((n, s) => n + severityScore(s.risk), 0);
  const edges = incident.graph.edges.length;
  const raw = idW * 4 + asW * 4 + svW * 5 + edges * 3;
  return Math.round(Math.min(100, (raw / 120) * 100));
}

/** Count of evidence items that must be preserved before any containment. */
export function evidenceAtRisk(incident: Incident): number {
  return incident.evidence.filter((e) => e.preserveBeforeContainment).length;
}

export function exposureSummary(incident: Incident) {
  return {
    identities: incident.identities.length,
    assets: incident.assets.length,
    services: incident.services.length,
    criticalServices: incident.services.filter(
      (s) => s.risk === "critical" || s.risk === "high",
    ).length,
    evidenceToPreserve: evidenceAtRisk(incident),
    blastRadius: blastRadiusScore(incident),
  };
}
