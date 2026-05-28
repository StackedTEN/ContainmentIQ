"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  FileText,
  RefreshCw,
  ShieldCheck,
  Activity,
  ClipboardList,
  Lightbulb,
  Clock,
} from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { BulletList } from "@/components/domain/info-list";
import { useLabStore } from "@/lib/store";
import { useHydrated } from "@/lib/use-hydrated";
import { getAiProvider, type ExecutiveBrief } from "@/lib/ai";
import { formatTime } from "@/lib/utils";

const ai = getAiProvider();

export default function BriefPage() {
  const incident = useLabStore((s) => s.incident);
  const decisions = useLabStore((s) => s.decisions);
  const hydrated = useHydrated();

  const [brief, setBrief] = React.useState<ExecutiveBrief | null>(null);

  const generate = React.useCallback(() => {
    setBrief(ai.executiveBrief(incident, decisions));
  }, [incident, decisions]);

  // Generate once on mount (client only) so the page is never empty.
  React.useEffect(() => {
    generate();
  }, [generate]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Step 7 · Communicate"
        title="Executive Brief"
        description="A leadership-ready summary assembled from the current incident state and the decisions in flight. Regenerate it any time the situation changes."
        actions={
          <Link href="/ledger">
            <Button>
              Open containment ledger <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        }
      />

      <Card className="overflow-hidden">
        <div className="h-1 w-full bg-signal-500/70" />
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-signal-300" />
            <CardTitle>Incident brief — {incident.id}</CardTitle>
          </div>
          <div className="flex items-center gap-3">
            {hydrated && brief ? (
              <Badge className="bg-ink-750 text-slate-400 ring-1 ring-inset ring-line-strong">
                {brief.classification}
              </Badge>
            ) : null}
            <Button size="sm" variant="secondary" onClick={generate} disabled={!hydrated}>
              <RefreshCw className="h-3.5 w-3.5" />
              Regenerate
            </Button>
          </div>
        </CardHeader>

        <CardContent>
          {!hydrated || !brief ? (
            <LoadingBrief />
          ) : (
            <div className="space-y-5">
              <div className="flex items-center justify-between text-[11px] text-slate-500">
                <span className="font-mono">Generated {formatTime(brief.generatedAt)}</span>
                <span className="inline-flex items-center gap-1.5 text-signal-300">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  All actions simulated
                </span>
              </div>

              <Section icon={Activity} title="Situation">
                <p>{brief.situation}</p>
              </Section>

              <Section icon={ClipboardList} title="Business impact">
                <p>{brief.businessImpact}</p>
              </Section>

              <div className="grid gap-5 md:grid-cols-2">
                <div className="rounded-lg border border-line bg-ink-850/50 p-4">
                  <SubHead icon={ShieldCheck} label="Actions taken (simulated)" accent="#34d399" />
                  <BulletList items={brief.actionsTaken} marker="#34d399" className="mt-2" />
                </div>
                <div className="rounded-lg border border-line bg-ink-850/50 p-4">
                  <SubHead icon={Clock} label="Decisions pending" accent="#fbbf24" />
                  <BulletList items={brief.decisionsPending} marker="#fbbf24" className="mt-2" />
                </div>
              </div>

              <Section icon={Lightbulb} title="Recommendation">
                <p>{brief.recommendation}</p>
              </Section>

              <div className="flex items-center gap-2 rounded-lg border border-line bg-ink-850/40 px-4 py-3 text-sm text-slate-400">
                <Clock className="h-4 w-4 text-slate-500" />
                {brief.nextUpdate}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function Section({
  icon: Icon,
  title,
  children,
}: {
  icon: React.ElementType;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <SubHead icon={Icon} label={title} />
      <div className="mt-2 text-sm leading-relaxed text-slate-300">{children}</div>
    </div>
  );
}

function SubHead({
  icon: Icon,
  label,
  accent = "#34d3e0",
}: {
  icon: React.ElementType;
  label: string;
  accent?: string;
}) {
  return (
    <div className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.12em] text-slate-500">
      <Icon className="h-3.5 w-3.5" style={{ color: accent }} />
      {label}
    </div>
  );
}

function LoadingBrief() {
  return (
    <div className="space-y-3">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="h-16 animate-pulse rounded-lg bg-ink-850/60" />
      ))}
    </div>
  );
}
