"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { ArrowRight, Network, Info } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Stat } from "@/components/ui/stat";
import { useLabStore } from "@/lib/store";
import { exposureSummary } from "@/lib/scoring";

// React Flow is client-only and touches the DOM on mount. Load it dynamically
// with ssr:false so it is never executed during static generation (keeps the
// production build fast and hang-free in CI).
const BlastRadiusMap = dynamic(
  () => import("@/components/domain/blast-radius-map").then((m) => m.BlastRadiusMap),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[460px] w-full items-center justify-center rounded-xl border border-line bg-ink-900/40 bg-telemetry">
        <span className="animate-pulse font-mono text-[11px] tracking-wide text-slate-600">
          Rendering propagation graph…
        </span>
      </div>
    ),
  },
);

const legend: { label: string; color: string }[] = [
  { label: "Critical", color: "#f87171" },
  { label: "High", color: "#fb923c" },
  { label: "Medium", color: "#fbbf24" },
  { label: "Low", color: "#34d399" },
];

export default function BlastRadiusPage() {
  const incident = useLabStore((s) => s.incident);
  const ex = exposureSummary(incident);
  const suspectedEdges = incident.graph.edges.filter((e) => e.suspected).length;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Step 4 · Exposure"
        title="Blast Radius Map"
        description="A dependency view of how the threat could propagate from the compromised identity through endpoints, shared infrastructure and the business services that ride on top of them."
        actions={
          <Link href="/containment">
            <Button>
              Weigh containment options <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Blast radius" value={`${ex.blastRadius}`} accent="#34d3e0" hint="composite score" />
        <Stat label="Nodes mapped" value={incident.graph.nodes.length} hint={`${incident.graph.edges.length} relationships`} />
        <Stat label="Suspected paths" value={suspectedEdges} accent="#fbbf24" hint="unconfirmed lateral movement" />
        <Stat label="Critical services" value={ex.criticalServices} accent="#f87171" hint="high/critical exposure" />
      </div>

      <Card className="overflow-hidden">
        <CardHeader className="flex flex-row items-center justify-between">
          <div className="flex items-center gap-2">
            <Network className="h-4 w-4 text-signal-400" />
            <CardTitle>Propagation graph</CardTitle>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {legend.map((l) => (
              <span key={l.label} className="inline-flex items-center gap-1.5 text-[11px] text-slate-400">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: l.color }} />
                {l.label}
              </span>
            ))}
            <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-400">
              <span className="inline-block h-0 w-4 border-t border-dashed border-amber-400/70" />
              Suspected
            </span>
          </div>
        </CardHeader>
        <CardContent>
          <BlastRadiusMap graph={incident.graph} />
          <p className="mt-3 flex items-center gap-1.5 text-[11px] text-slate-500">
            <Info className="h-3 w-3" />
            Drag nodes to explore. Dashed amber edges are suspected, unconfirmed paths; solid edges are observed relationships. Mock data only.
          </p>
        </CardContent>
      </Card>

      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Why the radius scores {ex.blastRadius}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm leading-relaxed text-slate-300">
            <p>
              The score weights the criticality of every implicated identity, asset and business
              service, then adds graph connectivity — the more confirmed and suspected relationships,
              the further a threat can travel before containment closes the path.
            </p>
            <p className="text-slate-400">
              This incident concentrates {ex.identities} implicated{" "}
              {ex.identities === 1 ? "identity" : "identities"} and {ex.assets} assets over{" "}
              {ex.criticalServices} high/critical business{" "}
              {ex.criticalServices === 1 ? "service" : "services"}, with {suspectedEdges} suspected
              lateral {suspectedEdges === 1 ? "path" : "paths"} still unconfirmed. That concentration
              of privilege over time-critical services — racing the {incident.businessClock.label.toLowerCase()} —
              is what drives the radius up.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Exposure set</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="space-y-2 text-sm">
              <Row label="Identities" value={ex.identities} />
              <Row label="Assets" value={ex.assets} />
              <Row label="Business services" value={ex.services} />
              <Row label="High/critical services" value={ex.criticalServices} />
              <Row label="Evidence to preserve" value={ex.evidenceToPreserve} />
            </dl>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center justify-between border-b border-line/60 pb-2 last:border-0 last:pb-0">
      <dt className="text-slate-400">{label}</dt>
      <dd className="font-mono text-slate-100">{value}</dd>
    </div>
  );
}
