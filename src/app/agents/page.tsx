"use client";

import Link from "next/link";
import { ArrowRight, Bot, ShieldCheck, History, Inbox } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Stat } from "@/components/ui/stat";
import { AgentRunPanel } from "@/components/domain/agent-run-panel";
import { RunAgentsButton } from "@/components/domain/run-agents-button";
import { useLabStore } from "@/lib/store";
import { useHydrated } from "@/lib/use-hydrated";
import { AGENTS } from "@/lib/agents";
import { formatTime } from "@/lib/utils";

export default function AgentsPage() {
  const agentRuns = useLabStore((s) => s.agentRuns);
  const hydrated = useHydrated();
  const latest = agentRuns[0];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Agentic layer · advisory"
        title="Agentic Analysis"
        description="Eight bounded agents read the modelled incident and produce structured, separated findings — facts, assumptions and unknowns — with recommendations, warnings, confidence and an explicit human-review flag. They propose; people decide."
        actions={
          <div className="flex items-center gap-2">
            <RunAgentsButton />
            <Link href="/containment">
              <Button variant="secondary">
                Containment <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        }
      />

      {/* Advisory / safety banner */}
      <div className="flex items-start gap-3 rounded-xl border border-signal-500/20 bg-signal-500/[0.04] px-4 py-3.5 text-sm text-signal-200">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
        <p className="leading-relaxed">
          This layer is <span className="font-semibold">advisory and human-approved</span>. Agents
          cannot execute actions, cannot produce offensive or exploit steps, and always separate
          facts from assumptions and unknowns. Every containment proposal requires recorded human
          approval before it can even be simulated.
        </p>
      </div>

      {/* Roster */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {AGENTS.map((a, i) => (
          <div
            key={a.id}
            className="rounded-lg border border-line bg-ink-850/50 px-3 py-2.5"
            title={a.role}
          >
            <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.1em] text-slate-500">
              <Bot className="h-3 w-3" />
              Agent {i + 1}
            </div>
            <div className="mt-0.5 truncate font-display text-[13px] font-semibold text-slate-100">
              {a.name.replace(" Agent", "")}
            </div>
          </div>
        ))}
      </div>

      {!hydrated ? (
        <LoadingState />
      ) : !latest ? (
        <EmptyState />
      ) : (
        <>
          <AgentRunPanel run={latest} defaultOpen="triage" />

          {agentRuns.length > 1 ? (
            <Card>
              <CardContent className="pt-5">
                <div className="mb-3 flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.12em] text-slate-500">
                  <History className="h-3.5 w-3.5" />
                  Previous runs
                </div>
                <ul className="space-y-2">
                  {agentRuns.slice(1).map((r) => (
                    <li
                      key={r.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line bg-ink-850/50 px-3 py-2.5 text-sm"
                    >
                      <span className="font-mono text-[11px] text-slate-500">
                        {r.id} · {formatTime(r.startedAt)}
                      </span>
                      <span className="flex items-center gap-3 text-[11px] text-slate-400">
                        <span>{r.entries.length} agents</span>
                        <span>conf {r.overallConfidence}</span>
                        <span>{r.warningCount} warnings</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ) : null}
        </>
      )}
    </div>
  );
}

function EmptyState() {
  return (
    <Card>
      <CardContent className="flex flex-col items-center gap-4 py-14 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-ink-800 ring-1 ring-inset ring-line-strong">
          <Inbox className="h-5 w-5 text-slate-500" />
        </div>
        <div>
          <div className="font-display text-base font-semibold text-slate-100">
            No analysis run yet
          </div>
          <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-slate-400">
            Run the agentic analysis to generate structured outputs from the modelled incident. The
            results feed the Commander dashboard and the containment proposals.
          </p>
        </div>
        <RunAgentsButton />
      </CardContent>
    </Card>
  );
}

function LoadingState() {
  return (
    <div className="space-y-3">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="h-16 animate-pulse rounded-xl bg-ink-850/60" />
      ))}
    </div>
  );
}
