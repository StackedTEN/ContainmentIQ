"use client";

import Link from "next/link";
import {
  ArrowRight,
  Sparkles,
  CheckCircle2,
  HelpCircle,
  AlertTriangle,
  Users,
  Server,
  Building2,
  ShieldCheck,
  Eye,
  CloudOff,
} from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { BulletList } from "@/components/domain/info-list";
import { SeverityBadge, VolatilityBadge } from "@/components/domain/badges";
import { useLabStore } from "@/lib/store";
import { useHydrated } from "@/lib/use-hydrated";
import { getAiProvider } from "@/lib/ai";

const ai = getAiProvider();

export default function TriagePage() {
  const incident = useLabStore((s) => s.incident);
  const hydrated = useHydrated();
  const narrative = ai.triageNarrative(incident);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Step 3 · Agentic triage"
        title="Agentic Triage"
        description="The assistant assembles a provisional picture — what we know, what we are assuming, and what is still unknown — then names the affected identities, assets, services, and the evidence that must survive containment."
        actions={
          <Link href="/blast-radius">
            <Button>
              View blast radius <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        }
      />

      {/* AI assessment */}
      <Card className="overflow-hidden">
        <div className="h-1 w-full bg-signal-500/70" />
        <CardHeader className="flex flex-row items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-signal-300" />
            <CardTitle>AI assessment</CardTitle>
          </div>
          <Badge className="bg-ink-750 text-slate-400 ring-1 ring-inset ring-line-strong">
            <CloudOff className="mr-1 h-3 w-3" />
            {ai.available ? "Live model" : "Deterministic mock · no API key"}
          </Badge>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <div className="font-display text-base font-semibold tracking-tight text-slate-50">
              {hydrated ? narrative.headline : "Generating assessment…"}
            </div>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              {hydrated ? narrative.assessment : "Correlating signals across identity, endpoint and mailbox telemetry."}
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-lg border border-signal-500/25 bg-signal-500/5 p-4">
              <div className="mb-1 text-[11px] font-medium uppercase tracking-[0.12em] text-signal-300">
                Recommended tier
              </div>
              <div className="font-display text-sm font-semibold text-slate-100">
                {narrative.recommendedTier}
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                {hydrated ? narrative.rationale : "—"}
              </p>
            </div>
            <div className="rounded-lg border border-line bg-ink-850/50 p-4">
              <div className="mb-2 text-[11px] font-medium uppercase tracking-[0.12em] text-slate-500">
                Watch items
              </div>
              <BulletList items={narrative.watchItems} marker="#fbbf24" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Known / assumptions / unknowns */}
      <div className="grid gap-5 lg:grid-cols-3">
        <BucketCard
          title="Known facts"
          icon={CheckCircle2}
          accent="#34d399"
          items={incident.triage.knownFacts}
        />
        <BucketCard
          title="Assumptions"
          icon={HelpCircle}
          accent="#fbbf24"
          items={incident.triage.assumptions}
        />
        <BucketCard
          title="Unknowns"
          icon={AlertTriangle}
          accent="#fb923c"
          items={incident.triage.unknowns}
        />
      </div>

      {/* Affected identities */}
      <Card>
        <CardHeader className="flex flex-row items-center gap-2">
          <Users className="h-4 w-4 text-slate-500" />
          <CardTitle>Affected identities</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {incident.identities.map((id) => (
            <div
              key={id.id}
              className="flex flex-wrap items-start justify-between gap-3 rounded-lg border border-line bg-ink-850/50 px-4 py-3"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-display text-sm font-semibold text-slate-100">
                    {id.name}
                  </span>
                  <span className="font-mono text-[11px] text-slate-600">{id.role}</span>
                  {!id.mfa ? (
                    <Badge className="bg-rose-500/10 text-rose-300 ring-1 ring-inset ring-rose-500/25">
                      No MFA
                    </Badge>
                  ) : null}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-400">{id.signal}</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {id.privileges.map((p) => (
                    <span
                      key={p}
                      className="rounded-md bg-ink-800 px-2 py-0.5 font-mono text-[10px] text-slate-400 ring-1 ring-inset ring-line"
                    >
                      {p}
                    </span>
                  ))}
                </div>
              </div>
              <SeverityBadge severity={id.risk} />
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="grid gap-5 lg:grid-cols-2">
        {/* Affected assets */}
        <Card>
          <CardHeader className="flex flex-row items-center gap-2">
            <Server className="h-4 w-4 text-slate-500" />
            <CardTitle>Affected assets</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {incident.assets.map((a) => (
              <div
                key={a.id}
                className="flex items-start justify-between gap-3 rounded-lg border border-line bg-ink-850/50 px-4 py-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-display text-sm font-semibold text-slate-100">
                      {a.name}
                    </span>
                    <span className="rounded bg-ink-800 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wide text-slate-500">
                      {a.kind}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">{a.signal}</p>
                </div>
                <SeverityBadge severity={a.criticality} />
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Affected services */}
        <Card>
          <CardHeader className="flex flex-row items-center gap-2">
            <Building2 className="h-4 w-4 text-slate-500" />
            <CardTitle>Affected business services</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {incident.services.map((s) => (
              <div
                key={s.id}
                className="flex items-start justify-between gap-3 rounded-lg border border-line bg-ink-850/50 px-4 py-3"
              >
                <div className="min-w-0">
                  <div className="font-display text-sm font-semibold text-slate-100">
                    {s.name}
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-500">
                    Owner: {s.owner}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">{s.sla}</p>
                </div>
                <SeverityBadge severity={s.risk} />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Evidence to preserve */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div className="flex items-center gap-2">
            <Eye className="h-4 w-4 text-slate-500" />
            <CardTitle>Evidence to preserve before containment</CardTitle>
          </div>
          <span className="inline-flex items-center gap-1.5 text-[11px] text-signal-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            Sequencing matters — capture volatile evidence first
          </span>
        </CardHeader>
        <CardContent className="space-y-2">
          {incident.evidence.map((e) => (
            <div
              key={e.id}
              className="flex flex-wrap items-start justify-between gap-3 rounded-lg border border-line bg-ink-850/50 px-4 py-3"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-display text-sm font-semibold text-slate-100">
                    {e.label}
                  </span>
                  <span className="font-mono text-[11px] text-slate-600">{e.source}</span>
                  {e.preserveBeforeContainment ? (
                    <Badge className="bg-signal-500/10 text-signal-300 ring-1 ring-inset ring-signal-500/25">
                      Preserve first
                    </Badge>
                  ) : null}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-400">{e.note}</p>
              </div>
              <VolatilityBadge volatility={e.volatility} />
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

function BucketCard({
  title,
  icon: Icon,
  accent,
  items,
}: {
  title: string;
  icon: React.ElementType;
  accent: string;
  items: string[];
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center gap-2">
        <Icon className="h-4 w-4" style={{ color: accent }} />
        <CardTitle>{title}</CardTitle>
        <span className="ml-auto font-mono text-[11px] text-slate-600">{items.length}</span>
      </CardHeader>
      <CardContent>
        <BulletList items={items} marker={accent} />
      </CardContent>
    </Card>
  );
}
