"use client";

import Link from "next/link";
import { ArrowRight, Table2, Bot, UserCheck, Lock } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ContainmentOptionCard } from "@/components/domain/containment-option-card";
import { useLabStore } from "@/lib/store";
import { useHydrated } from "@/lib/use-hydrated";
import { rankedOptions, topRecommendation, recommendationScore } from "@/lib/scoring";
import { tierToken } from "@/lib/status";
import { agentProposedOptions, decisionAuthority } from "@/lib/agents";
import type { ContainmentOption } from "@/lib/types";

export default function ContainmentPage() {
  const incident = useLabStore((s) => s.incident);
  const agentRuns = useLabStore((s) => s.agentRuns);
  const hydrated = useHydrated();
  const ranked = rankedOptions(incident);
  const top = topRecommendation(incident);

  const latestRun = agentRuns[0];
  const proposals = agentProposedOptions(latestRun, incident);
  const authority = decisionAuthority(latestRun);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Step 5 · Decision"
        title="Containment Options"
        description="Four containment strategies, each scored for fit and weighed against business continuity, evidence integrity and recovery. Route any option into the approval workflow — nothing executes against real systems."
        actions={
          <Link href="/approvals">
            <Button>
              Go to approvals <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        }
      />

      {/* Agent-proposed strategy (generated from agent findings) */}
      {hydrated && latestRun && proposals.length > 0 ? (
        <Card className="overflow-hidden">
          <div className="h-1 w-full bg-signal-500/70" />
          <CardHeader className="flex flex-row items-center justify-between">
            <div className="flex items-center gap-2">
              <Bot className="h-4 w-4 text-signal-300" />
              <CardTitle>Agent-proposed strategy</CardTitle>
            </div>
            <Link href="/agents" className="text-[12px] text-signal-400 hover:underline">
              View full analysis →
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {proposals.map(({ option, recommendation }, i) => {
              const tt = tierToken[option.tier];
              return (
                <div
                  key={recommendation.id}
                  className="rounded-lg border border-line bg-ink-850/50 p-4"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className="flex h-7 w-7 items-center justify-center rounded-md font-display text-sm font-bold"
                      style={{ backgroundColor: `${tt.accent}1a`, color: tt.accent }}
                    >
                      {tt.letter}
                    </span>
                    <span className="font-display text-sm font-semibold text-slate-100">
                      {option.title}
                    </span>
                    <Badge
                      className={
                        i === 0
                          ? "bg-signal-500/15 text-signal-300 ring-1 ring-inset ring-signal-500/30"
                          : "bg-slate-400/10 text-slate-300 ring-1 ring-inset ring-slate-400/20"
                      }
                    >
                      {i === 0 ? "Primary" : "Fallback"}
                    </Badge>
                    <span className="ml-auto font-mono text-[11px] text-slate-500">
                      fit {recommendationScore(option)}/100
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-400">
                    {recommendation.rationale}
                  </p>
                  {recommendation.approvalLevels && recommendation.approvalLevels.length > 0 ? (
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.1em] text-slate-600">
                        <Lock className="h-3 w-3" /> Requires
                      </span>
                      {recommendation.approvalLevels.map((lvl) => (
                        <span
                          key={lvl}
                          className="rounded bg-ink-800 px-1.5 py-0.5 font-mono text-[10px] text-slate-400 ring-1 ring-inset ring-line"
                        >
                          {lvl}
                        </span>
                      ))}
                    </div>
                  ) : null}
                </div>
              );
            })}

            {authority ? (
              <div className="rounded-lg border border-signal-500/25 bg-signal-500/[0.04] p-4">
                <div className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.12em] text-signal-300">
                  <UserCheck className="h-3.5 w-3.5" />
                  Decision authority
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{authority.action}</p>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">{authority.rationale}</p>
              </div>
            ) : null}

            <p className="text-[11px] text-slate-500">
              Proposals are generated from the agent findings and are advisory. Route an option below
              to move it into the human approval workflow.
            </p>
          </CardContent>
        </Card>
      ) : hydrated && !latestRun ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-line bg-ink-850/30 px-4 py-3 text-sm text-slate-400">
          <span className="inline-flex items-center gap-2">
            <Bot className="h-4 w-4 text-slate-500" />
            Run the agentic analysis to generate proposed strategies and decision-authority guidance.
          </span>
          <Link href="/agents" className="text-[12px] text-signal-400 hover:underline">
            Go to Agentic Analysis →
          </Link>
        </div>
      ) : null}

      <div className="grid gap-5 xl:grid-cols-2">
        {ranked.map((opt) => (
          <ContainmentOptionCard
            key={opt.id}
            option={opt}
            recommended={opt.id === top.id}
          />
        ))}
      </div>

      {/* Comparison table */}
      <Card className="overflow-hidden">
        <CardHeader className="flex flex-row items-center gap-2">
          <Table2 className="h-4 w-4 text-signal-400" />
          <CardTitle>Side-by-side comparison</CardTitle>
        </CardHeader>
        <CardContent className="px-0 pb-0">
          <div className="scroll-thin overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-y border-line bg-ink-850/60 text-[11px] uppercase tracking-[0.1em] text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-medium">Dimension</th>
                  {incident.options.map((o) => {
                    const t = tierToken[o.tier];
                    return (
                      <th key={o.id} className="px-4 py-3 font-medium">
                        <span className="inline-flex items-center gap-1.5">
                          <span
                            className="flex h-5 w-5 items-center justify-center rounded font-display text-[11px] font-bold"
                            style={{ backgroundColor: `${t.accent}1a`, color: t.accent }}
                          >
                            {t.letter}
                          </span>
                          <span className="text-slate-200">{o.title}</span>
                        </span>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody className="text-slate-300">
                <CompareRow
                  label="Fit score"
                  render={(o) => (
                    <span className="font-display text-base font-semibold text-slate-100">
                      {recommendationScore(o)}
                      <span className="text-xs text-slate-600">/100</span>
                    </span>
                  )}
                  options={incident.options}
                />
                <CompareRow label="Confidence" render={(o) => <Mono v={o.confidence} />} options={incident.options} />
                <CompareRow label="Risk of delay" render={(o) => <Mono v={o.riskOfDelay} />} options={incident.options} />
                <CompareRow label="Security benefit" render={(o) => o.securityBenefit} options={incident.options} />
                <CompareRow label="Business impact" render={(o) => o.businessImpact} options={incident.options} />
                <CompareRow label="Evidence impact" render={(o) => o.evidenceImpact} options={incident.options} />
                <CompareRow label="Recovery impact" render={(o) => o.recoveryImpact} options={incident.options} />
                <CompareRow
                  label="Approvals"
                  render={(o) => (
                    <span className="text-xs text-slate-400">{o.approvalRequired.join(", ")}</span>
                  )}
                  options={incident.options}
                />
                <CompareRow label="Rollback plan" render={(o) => o.rollbackPlan} options={incident.options} last />
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function CompareRow({
  label,
  render,
  options,
  last,
}: {
  label: string;
  render: (o: ContainmentOption) => React.ReactNode;
  options: ContainmentOption[];
  last?: boolean;
}) {
  return (
    <tr className={last ? "" : "border-b border-line/60"}>
      <th className="px-5 py-3 text-left align-top text-[11px] font-medium uppercase tracking-[0.1em] text-slate-500">
        {label}
      </th>
      {options.map((o) => (
        <td key={o.id} className="px-4 py-3 align-top text-xs leading-relaxed">
          {render(o)}
        </td>
      ))}
    </tr>
  );
}

function Mono({ v }: { v: number }) {
  return (
    <span className="font-mono text-slate-200">
      {v}
      <span className="text-slate-600">/100</span>
    </span>
  );
}
