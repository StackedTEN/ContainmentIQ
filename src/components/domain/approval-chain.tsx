"use client";

import { Check, X, Play, Send, Undo2, ShieldCheck, Lock } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge, ApprovalBadge } from "./badges";
import { tierToken } from "@/lib/status";
import { useLabStore } from "@/lib/store";
import { canSimulateExecute } from "@/lib/agents/guardrail";
import type { ContainmentDecision } from "@/lib/types";
import { formatTime } from "@/lib/utils";

export function ApprovalChain({ decision }: { decision: ContainmentDecision }) {
  const submitForApproval = useLabStore((s) => s.submitForApproval);
  const recordApproval = useLabStore((s) => s.recordApproval);
  const simulateExecute = useLabStore((s) => s.simulateExecute);
  const rollback = useLabStore((s) => s.rollback);
  const t = tierToken[decision.tier];

  const canDecide = decision.status === "Awaiting Approval";
  const approvedCount = decision.approvals.filter((a) => a.decision === "approved").length;
  const guard = canSimulateExecute(decision);
  const executionLocked =
    decision.status === "Drafted" || decision.status === "Awaiting Approval";

  return (
    <Card className="overflow-hidden">
      <div className="h-1 w-full" style={{ backgroundColor: t.accent }} />
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 pt-4">
        <div className="flex items-center gap-2.5">
          <div
            className="flex h-7 w-7 items-center justify-center rounded-md font-display text-sm font-bold"
            style={{ backgroundColor: `${t.accent}1a`, color: t.accent }}
          >
            {t.letter}
          </div>
          <div>
            <div className="font-display text-sm font-semibold tracking-tight text-slate-100">
              {decision.title}
            </div>
            <div className="font-mono text-[11px] text-slate-600">
              {decision.id} · drafted {formatTime(decision.createdAt)}
            </div>
          </div>
        </div>
        <StatusBadge status={decision.status} />
      </div>

      <div className="px-5 py-4">
        <div className="mb-2 flex items-center justify-between text-[11px] uppercase tracking-[0.12em] text-slate-500">
          <span>Approval routing</span>
          <span className="font-mono text-slate-600">
            {approvedCount}/{decision.approvals.length} approved
          </span>
        </div>

        <ol className="space-y-2">
          {decision.approvals.map((step, idx) => (
            <li
              key={step.level}
              className="flex flex-wrap items-center gap-3 rounded-lg border border-line bg-ink-850/50 px-3 py-2.5"
            >
              <span className="font-mono text-[11px] text-slate-600">{idx + 1}</span>
              <div className="flex min-w-0 flex-1 items-center gap-2">
                <span className="text-sm text-slate-200">{step.level}</span>
                {step.approver ? (
                  <span className="truncate font-mono text-[11px] text-slate-600">
                    {step.approver}
                  </span>
                ) : null}
              </div>
              <ApprovalBadge decision={step.decision} />
              {canDecide && step.decision === "pending" ? (
                <div className="flex gap-1.5">
                  <Button
                    size="sm"
                    variant="approve"
                    onClick={() => recordApproval(decision.id, step.level, "approved")}
                  >
                    <Check className="h-3.5 w-3.5" />
                    Approve
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => recordApproval(decision.id, step.level, "rejected")}
                  >
                    <X className="h-3.5 w-3.5" />
                    Reject
                  </Button>
                </div>
              ) : null}
            </li>
          ))}
        </ol>

        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-4">
          {decision.status === "Drafted" ? (
            <Button size="sm" onClick={() => submitForApproval(decision.id)}>
              <Send className="h-3.5 w-3.5" />
              Submit for approval
            </Button>
          ) : null}

          {decision.status === "Approved" ? (
            <Button
              size="sm"
              onClick={() => simulateExecute(decision.id)}
              disabled={!guard.allowed}
            >
              <Play className="h-3.5 w-3.5" />
              Simulate execution
            </Button>
          ) : null}

          {executionLocked ? (
            <span className="inline-flex items-center gap-1.5 text-[11px] text-amber-300">
              <Lock className="h-3.5 w-3.5" />
              Execution guardrail: simulation locked until all approvals are recorded.
            </span>
          ) : null}

          {decision.status === "Simulated Executed" ? (
            <Button size="sm" variant="secondary" onClick={() => rollback(decision.id)}>
              <Undo2 className="h-3.5 w-3.5" />
              Roll back (simulated)
            </Button>
          ) : null}

          {decision.status === "Simulated Executed" ? (
            <span className="inline-flex items-center gap-1.5 text-[11px] text-signal-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              Simulated — no production systems modified
            </span>
          ) : null}

          {decision.status === "Rejected" ? (
            <span className="text-[11px] text-rose-300">
              Routing halted — an approver rejected this option.
            </span>
          ) : null}

          {decision.status === "Rolled Back" ? (
            <span className="text-[11px] text-violet-300">
              Simulated actions reverted via the option&apos;s rollback plan.
            </span>
          ) : null}
        </div>
      </div>
    </Card>
  );
}
