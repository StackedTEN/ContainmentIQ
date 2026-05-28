"use client";

import * as React from "react";
import {
  ChevronDown,
  Bot,
  ScanSearch,
  Network,
  FileSearch,
  ShieldAlert,
  Building2,
  UserCheck,
  FileText,
  Lock,
  AlertOctagon,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AgentOutputView } from "./agent-output";
import { cn } from "@/lib/utils";
import { formatTime } from "@/lib/utils";
import type { AgentId, AgentRun } from "@/lib/agents/types";

const agentIcon: Record<AgentId, React.ElementType> = {
  triage: ScanSearch,
  "blast-radius": Network,
  evidence: FileSearch,
  containment: ShieldAlert,
  "business-impact": Building2,
  "decision-authority": UserCheck,
  briefing: FileText,
  guardrail: Lock,
};

export function AgentRunPanel({ run, defaultOpen }: { run: AgentRun; defaultOpen?: AgentId }) {
  const totalMs = run.entries.reduce((s, e) => s + e.durationMs, 0);
  return (
    <div className="space-y-3">
      {/* Run header */}
      <Card className="px-5 py-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-signal-500/15 text-signal-300 ring-1 ring-inset ring-signal-500/25">
              <Bot className="h-5 w-5" />
            </div>
            <div>
              <div className="font-display text-sm font-semibold tracking-tight text-slate-100">
                Agentic analysis
              </div>
              <div className="font-mono text-[11px] text-slate-600">
                {run.id} · {run.provider} · {formatTime(run.startedAt)}
              </div>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Stat label="Agents" value={`${run.entries.length}`} />
            <Stat label="Confidence" value={`${run.overallConfidence}`} accent="#34d3e0" />
            <Stat label="Warnings" value={`${run.warningCount}`} accent={run.warningCount ? "#fbbf24" : undefined} />
            <Stat label="Reasoned in" value={fmtMs(totalMs)} accent="#34d3e0" />
            {run.requiresHumanReview ? (
              <Badge className="bg-signal-500/10 text-signal-300 ring-1 ring-inset ring-signal-500/25">
                <UserCheck className="mr-1 h-3 w-3" />
                Human review required
              </Badge>
            ) : null}
          </div>
        </div>
        <div className="mt-3 flex items-center gap-1.5 rounded-lg border border-signal-500/20 bg-signal-500/[0.04] px-3 py-2 text-[11px] text-signal-200">
          <AlertOctagon className="h-3.5 w-3.5" />
          Advisory only — agents propose and explain. No action runs without recorded human approval.
        </div>
      </Card>

      {/* Per-agent accordions */}
      {run.entries.map((entry) => (
        <AgentAccordion
          key={entry.agentId}
          agentId={entry.agentId}
          name={entry.name}
          role={entry.role}
          confidence={entry.output.confidence}
          durationMs={entry.durationMs}
          requiredHumanReview={entry.output.requiredHumanReview}
          warningCount={entry.output.warnings.length}
          defaultOpen={defaultOpen === entry.agentId}
        >
          <AgentOutputView output={entry.output} />
        </AgentAccordion>
      ))}
    </div>
  );
}

/** Human-friendly millisecond formatter; sub-millisecond reads as "<1 ms". */
function fmtMs(ms: number): string {
  if (ms <= 0) return "<1 ms";
  if (ms < 1000) return `${ms} ms`;
  return `${(ms / 1000).toFixed(2)} s`;
}

function Stat({ label, value, accent }: { label: string; value: string; accent?: string }) {
  return (
    <div className="rounded-lg border border-line bg-ink-850/60 px-3 py-1.5 text-center">
      <div
        className="font-display text-base font-semibold leading-none"
        style={accent ? { color: accent } : undefined}
      >
        {value}
      </div>
      <div className="mt-0.5 text-[10px] uppercase tracking-[0.1em] text-slate-600">{label}</div>
    </div>
  );
}

function AgentAccordion({
  agentId,
  name,
  role,
  confidence,
  durationMs,
  requiredHumanReview,
  warningCount,
  defaultOpen,
  children,
}: {
  agentId: AgentId;
  name: string;
  role: string;
  confidence: number;
  durationMs: number;
  requiredHumanReview: boolean;
  warningCount: number;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = React.useState(!!defaultOpen);
  const Icon = agentIcon[agentId];

  return (
    <Card className="overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center gap-3 px-5 py-3.5 text-left transition-colors hover:bg-white/[0.02]"
      >
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-ink-800 text-signal-300 ring-1 ring-inset ring-line-strong">
          <Icon className="h-4 w-4" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="font-display text-sm font-semibold tracking-tight text-slate-100">
              {name}
            </span>
            {warningCount > 0 ? (
              <span className="inline-flex items-center gap-1 font-mono text-[10px] text-amber-300">
                <AlertOctagon className="h-3 w-3" />
                {warningCount}
              </span>
            ) : null}
          </div>
          <div className="truncate text-[11px] text-slate-500">{role}</div>
        </div>
        <div className="flex shrink-0 items-center gap-3">
          {requiredHumanReview ? (
            <span className="hidden items-center gap-1 text-[10px] text-signal-300 sm:inline-flex">
              <UserCheck className="h-3 w-3" />
              review
            </span>
          ) : null}
          <span className="hidden font-mono text-[11px] text-slate-600 sm:inline" title="Per-agent reasoning time">
            {fmtMs(durationMs)}
          </span>
          <span className="font-mono text-[11px] text-slate-500">{confidence}/100</span>
          <ChevronDown
            className={cn(
              "h-4 w-4 text-slate-500 transition-transform",
              open && "rotate-180",
            )}
          />
        </div>
      </button>
      {open ? <div className="border-t border-line px-5 py-4">{children}</div> : null}
    </Card>
  );
}
