import type { ContainmentDecision } from "@/lib/types";

export interface GuardrailResult {
  allowed: boolean;
  reasons: string[];
}

/**
 * The hard execution guardrail. Simulated execution of a containment decision
 * is only ever permitted when a complete, human-recorded approval exists.
 *
 * This function is the single source of truth consulted by both the UI (to
 * gate/disable the control and explain why) and the store (to refuse the state
 * transition even if a control were somehow triggered).
 *
 * Note: even when `allowed` is true, "execution" remains entirely simulated —
 * no real system is contacted. This guardrail governs the *simulation*, modelling
 * how a real platform would refuse to act without authority.
 */
export function canSimulateExecute(decision: ContainmentDecision): GuardrailResult {
  const reasons: string[] = [];

  if (decision.status === "Simulated Executed") {
    reasons.push("This decision has already been simulated.");
  }
  if (decision.status === "Rolled Back") {
    reasons.push("This decision was rolled back; re-route a fresh decision to proceed.");
  }
  if (decision.status === "Rejected") {
    reasons.push("An approver rejected this decision.");
  }

  const hasApprovers = decision.approvals.length > 0;
  const allApproved = hasApprovers && decision.approvals.every((a) => a.decision === "approved");

  if (!allApproved && decision.status !== "Simulated Executed") {
    if (!hasApprovers) {
      reasons.push("No approval chain is attached to this decision.");
    } else {
      const pending = decision.approvals
        .filter((a) => a.decision !== "approved")
        .map((a) => a.level);
      reasons.push(`Awaiting approval from: ${pending.join(", ")}.`);
    }
  }

  // Only an explicitly Approved decision with a full approval set may simulate.
  const allowed = decision.status === "Approved" && allApproved;
  return { allowed, reasons: allowed ? [] : reasons };
}
