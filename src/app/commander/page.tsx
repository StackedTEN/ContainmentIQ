"use client";

import Link from "next/link";
import {
  ArrowRight,
  Clock,
  Network,
  ShieldAlert,
  Users,
  Server,
  Building2,
  FileSearch,
  Sparkles,
  Activity,
} from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Stat } from "@/components/ui/stat";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SeverityBadge, StatusBadge } from "@/components/domain/badges";
import { RunAgentsButton } from "@/components/domain/run-agents-button";
import { useLabStore } from "@/lib/store";
import { useHydrated } from "@/lib/use-hydrated";
import { exposureSummary, topRecommendation, recommendationScore } from "@/lib/scoring";
import { tierToken, severityToken } from "@/lib/status";
import { countdownTo, formatClock } from "@/lib/utils";
import { Bot, UserCheck, AlertOctagon } from "lucide-react";

export default function CommanderPage() {
  const incident = useLabStore((s) => s.incident);
  const decisions = useLabStore((s) => s.decisions);
  const ledger = useLabStore((s) => s.ledger);
  const agentRuns = useLabStore((s) => s.agentRuns);
  const hydrated = useHydrated();

  const ex = exposureSummary(incident);
  const top = topRecommendation(incident);
  const t = tierToken[top.tier];
  const latestRun = agentRuns[0];
  const inFlight = decisions.filter(
    (d) => d.status !== "Rejected" && d.status !== "Rolled Back",
  );

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Step 2 · Command center"
        title="Incident Commander"
        description="A single operating picture: severity, blast radius, the business clock, and the live state of every containment decision."
        actions={
          <Link href="/triage">
            <Button>
              Run agentic triage <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        }
      />

      {/* Stat row */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat
          label="Severity"
          value={severityToken[incident.severity].label}
          accent={severityToken[incident.severity].dot}
          hint="provisional classification"
        />
        <Stat
          label="Blast radius"
          value={`${ex.blastRadius}`}
          accent="#34d3e0"
          hint={`${ex.identities} identities · ${ex.assets} assets`}
        />
        <Stat
          label={incident.businessClock.label}
          value={hydrated ? countdownTo(incident.businessClock.at) : "—"}
          accent="#fbbf24"
          hint="business deadline"
        />
        <Stat
          label="Decisions in flight"
          value={hydrated ? inFlight.length : 0}
          hint={`${ex.evidenceToPreserve} evidence items to preserve`}
        />
      </div>

      {/* Agentic analysis */}
      <Card className="overflow-hidden">
        <div className="h-1 w-full bg-signal-500/70" />
        <CardContent className="flex flex-wrap items-center justify-between gap-4 pt-5">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-signal-500/15 text-signal-300 ring-1 ring-inset ring-signal-500/25">
              <Bot className="h-5 w-5" />
            </div>
            <div>
              <div className="font-display text-sm font-semibold tracking-tight text-slate-100">
                Agentic analysis
              </div>
              {!hydrated ? (
                <div className="mt-1 text-xs text-slate-500">—</div>
              ) : latestRun ? (
                <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400">
                  <span>{latestRun.entries.length} agents ran</span>
                  <span>
                    overall confidence{" "}
                    <span className="font-mono text-slate-200">{latestRun.overallConfidence}/100</span>
                  </span>
                  {latestRun.warningCount > 0 ? (
                    <span className="inline-flex items-center gap-1 text-amber-300">
                      <AlertOctagon className="h-3 w-3" />
                      {latestRun.warningCount} warnings
                    </span>
                  ) : null}
                  {latestRun.requiresHumanReview ? (
                    <Badge className="bg-signal-500/10 text-signal-300 ring-1 ring-inset ring-signal-500/25">
                      <UserCheck className="mr-1 h-3 w-3" />
                      Human review required
                    </Badge>
                  ) : null}
                </div>
              ) : (
                <div className="mt-1 text-xs text-slate-400">
                  Not run yet — generate structured findings, proposals and guardrail checks from the incident.
                </div>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <RunAgentsButton
              size="sm"
              label={hydrated && latestRun ? "Re-run analysis" : "Run Agentic Analysis"}
            />
            {hydrated && latestRun ? (
              <Link href="/agents">
                <Button size="sm" variant="secondary">
                  View outputs <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            ) : null}
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-5 lg:grid-cols-3">
        {/* Situation */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Situation</CardTitle>
            <SeverityBadge severity={incident.severity} />
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm leading-relaxed text-slate-300">{incident.summary}</p>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              <ExposureChip icon={Users} label="Identities" value={ex.identities} />
              <ExposureChip icon={Server} label="Assets" value={ex.assets} />
              <ExposureChip icon={Building2} label="Services" value={ex.services} />
              <ExposureChip icon={FileSearch} label="Evidence" value={ex.evidenceToPreserve} />
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              <QuickLink href="/blast-radius" icon={Network} label="Blast radius map" />
              <QuickLink href="/containment" icon={ShieldAlert} label="Containment options" />
              <QuickLink href="/approvals" icon={Activity} label="Approval routing" />
            </div>
          </CardContent>
        </Card>

        {/* Recommended action */}
        <Card className="overflow-hidden">
          <div className="h-1 w-full" style={{ backgroundColor: t.accent }} />
          <CardHeader className="flex flex-row items-center gap-2">
            <Sparkles className="h-4 w-4 text-signal-300" />
            <CardTitle>AI recommendation</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center gap-2">
              <span
                className="flex h-8 w-8 items-center justify-center rounded-md font-display text-sm font-bold"
                style={{ backgroundColor: `${t.accent}1a`, color: t.accent }}
              >
                {t.letter}
              </span>
              <div>
                <div className="font-display text-sm font-semibold text-slate-100">
                  {top.title}
                </div>
                <div className="font-mono text-[11px] text-slate-500">
                  fit {recommendationScore(top)}/100
                </div>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-slate-400">{top.description}</p>
            <Link href="/containment">
              <Button size="sm" variant="secondary" className="w-full">
                Review all options <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        {/* Decisions */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Containment decisions</CardTitle>
            <Link href="/approvals" className="text-[12px] text-signal-400 hover:underline">
              Manage routing →
            </Link>
          </CardHeader>
          <CardContent>
            {!hydrated ? (
              <Placeholder />
            ) : decisions.length === 0 ? (
              <Empty text="No containment options routed yet. Open Containment Options to draft one." />
            ) : (
              <ul className="space-y-2">
                {decisions.map((d) => (
                  <li
                    key={d.id}
                    className="flex items-center justify-between gap-3 rounded-lg border border-line bg-ink-850/50 px-3 py-2.5"
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className="flex h-7 w-7 items-center justify-center rounded-md font-display text-xs font-bold"
                        style={{
                          backgroundColor: `${tierToken[d.tier].accent}1a`,
                          color: tierToken[d.tier].accent,
                        }}
                      >
                        {tierToken[d.tier].letter}
                      </span>
                      <span className="text-sm text-slate-200">{d.title}</span>
                    </div>
                    <StatusBadge status={d.status} />
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        {/* Activity */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recent activity</CardTitle>
            <Clock className="h-3.5 w-3.5 text-slate-600" />
          </CardHeader>
          <CardContent>
            {!hydrated ? (
              <Placeholder />
            ) : (
              <ul className="space-y-3">
                {[...ledger]
                  .reverse()
                  .slice(0, 6)
                  .map((e) => (
                    <li key={e.id} className="flex gap-3 text-xs">
                      <span className="mt-0.5 font-mono text-[10px] text-slate-600">
                        {formatClock(e.timestamp)}
                      </span>
                      <div className="min-w-0">
                        <div className="text-slate-200">{e.action}</div>
                        <div className="truncate text-slate-500">{e.detail}</div>
                      </div>
                    </li>
                  ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function ExposureChip({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ElementType;
  label: string;
  value: number;
}) {
  return (
    <div className="rounded-lg border border-line bg-ink-850/50 px-3 py-2.5">
      <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.1em] text-slate-500">
        <Icon className="h-3 w-3" />
        {label}
      </div>
      <div className="mt-0.5 font-display text-lg font-semibold text-slate-100">{value}</div>
    </div>
  );
}

function QuickLink({
  href,
  icon: Icon,
  label,
}: {
  href: string;
  icon: React.ElementType;
  label: string;
}) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-2 rounded-lg border border-line bg-ink-850/60 px-3 py-1.5 text-xs text-slate-300 transition-colors hover:border-signal-500/30 hover:text-slate-100"
    >
      <Icon className="h-3.5 w-3.5 text-slate-500" />
      {label}
    </Link>
  );
}

function Empty({ text }: { text: string }) {
  return (
    <div className="rounded-lg border border-dashed border-line bg-ink-850/30 px-4 py-6 text-center text-xs text-slate-500">
      {text}
    </div>
  );
}

function Placeholder() {
  return (
    <div className="space-y-2">
      {[0, 1, 2].map((i) => (
        <div key={i} className="h-10 animate-pulse rounded-lg bg-ink-850/60" />
      ))}
    </div>
  );
}
