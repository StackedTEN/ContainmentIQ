"use client";

import Link from "next/link";
import {
  ShieldCheck,
  Check,
  X,
  Lock,
  Layers,
  Map,
  Rocket,
  ArrowRight,
  AlertTriangle,
  GitBranch,
  ShieldOff,
} from "lucide-react";
import { APPROVAL_LEVELS } from "@/lib/types";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const isThis = [
  "A public, portfolio-grade demonstration of a human-approved containment workflow.",
  "An exploration of how agentic AI can assist an Incident Commander without taking unilateral action.",
  "A UI/UX and architecture reference for evidence-aware, business-aware containment decisions.",
  "Fully self-contained: runs on mock data with deterministic AI and no API keys.",
];

const isNot = [
  "A production incident-response platform or a source of real IR advice.",
  "Connected to any EDR, SIEM, identity provider, cloud or email system.",
  "Capable of executing containment against any real asset — every action is simulated.",
  "An offensive-security tool. It contains no exploit logic of any kind.",
];

const controls = [
  {
    icon: Lock,
    title: "No execution surface",
    body: "There is no integration layer and no outbound action capability. The “containment engine” only appends descriptive steps to local state.",
  },
  {
    icon: Layers,
    title: "Human-in-the-loop by design",
    body: "Nothing advances without an explicit, simulated approval. Approval chains scale from IR Lead to Executive based on the option’s blast radius.",
  },
  {
    icon: ShieldCheck,
    title: "Evidence-first sequencing",
    body: "Volatile evidence is flagged for preservation before any containment step, mirroring sound forensic practice.",
  },
  {
    icon: Map,
    title: "Auditable trail",
    body: "Every state change is written to an append-only, hash-chained ledger so the full decision history is reconstructable.",
  },
];

const roadmap = [
  {
    phase: "v0.1 — this lab",
    items: [
      "Deterministic mock AI triage, blast-radius mapping and option scoring",
      "Bounded eight-agent reasoning layer (advisory, human-approved)",
      "Five seed scenarios spanning endpoint, identity, ransomware, OAuth and BEC",
      "Simulated approval routing, execution guardrail and hash-chained ledger",
    ],
  },
  {
    phase: "Next — depth",
    items: [
      "Pluggable LLM provider behind the existing provider interfaces",
      "Configurable approval policies and role-based views",
      "Richer scenario authoring and shareable incident snapshots",
    ],
  },
  {
    phase: "RecoverIQ Containment Command — proprietary",
    items: [
      "Read-only connectors for EDR/SIEM/identity with strict policy guardrails",
      "Governed, reversible containment playbooks with real approvals and full attestation",
      "Resilience metrics, post-incident learning loops and exec reporting",
    ],
  },
];

export default function AboutPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Reference"
        title="About & Safety Model"
        description="What this lab is, what it deliberately is not, and the safety reasoning behind a tool that explores agentic containment without ever touching a real system."
        actions={
          <Link href="/">
            <Button variant="secondary">
              Back to overview <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        }
      />

      {/* Disclaimer banner */}
      <div className="flex items-start gap-3 rounded-xl border border-amber-400/25 bg-amber-400/[0.05] px-4 py-3.5 text-sm text-amber-200">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
        <p className="leading-relaxed">
          Simulated containment actions only. No production systems are modified. This is a public
          lab for demonstration and is not production incident-response advice.
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center gap-2">
            <Check className="h-4 w-4 text-emerald-400" />
            <CardTitle>What this is</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2.5">
              {isThis.map((t) => (
                <li key={t} className="flex gap-2.5 text-sm leading-relaxed text-slate-300">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center gap-2">
            <X className="h-4 w-4 text-rose-400" />
            <CardTitle>What this is not</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2.5">
              {isNot.map((t) => (
                <li key={t} className="flex gap-2.5 text-sm leading-relaxed text-slate-300">
                  <X className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>

      {/* Safety controls */}
      <Card>
        <CardHeader>
          <CardTitle>Safety model</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2">
          {controls.map((c) => (
            <div key={c.title} className="rounded-lg border border-line bg-ink-850/50 p-4">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-signal-500/10 text-signal-300 ring-1 ring-inset ring-signal-500/20">
                  <c.icon className="h-4 w-4" />
                </div>
                <div className="font-display text-sm font-semibold text-slate-100">{c.title}</div>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-400">{c.body}</p>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Human approval model */}
      <Card>
        <CardHeader className="flex flex-row items-center gap-2">
          <GitBranch className="h-4 w-4 text-signal-400" />
          <CardTitle>Human approval model</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-sm leading-relaxed text-slate-300">
          <p>
            The lab&apos;s central principle is a clean separation of duties:{" "}
            <span className="text-slate-100">agents advise, humans approve, and the ledger attests</span>.
            The agentic layer can triage, map blast radius and propose a containment strategy, but it
            cannot authorise or run anything on its own.
          </p>

          <div>
            <div className="mb-2 text-[11px] font-medium uppercase tracking-[0.12em] text-slate-500">
              Approval chain — scales with blast radius
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {APPROVAL_LEVELS.map((level, i) => (
                <span key={level} className="flex items-center gap-1.5">
                  <span className="rounded-md border border-line bg-ink-850/70 px-2.5 py-1 text-xs text-slate-300">
                    {level}
                  </span>
                  {i < APPROVAL_LEVELS.length - 1 ? (
                    <ArrowRight className="h-3 w-3 text-slate-700" />
                  ) : null}
                </span>
              ))}
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-500">
              A minimal containment option may need only an IR Lead and Incident Commander; an
              aggressive, business-disrupting one routes all the way to Legal and the Executive. The
              required approvers are attached to each option, not chosen after the fact.
            </p>
          </div>

          <div className="flex items-start gap-3 rounded-lg border border-signal-500/20 bg-signal-500/[0.04] p-4">
            <ShieldOff className="mt-0.5 h-4 w-4 shrink-0 text-signal-300" />
            <div>
              <div className="font-display text-sm font-semibold text-slate-100">
                Execution guardrail
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-400">
                A single guardrail (<code className="font-mono text-[11px] text-slate-300">canSimulateExecute</code>)
                is consulted by both the UI and the store. Even a <em>simulated</em> execution is
                refused until every required approval has been explicitly recorded — and an attempt to
                bypass it is itself written to the ledger as a blocked event.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Threat model note */}
      <Card>
        <CardHeader className="flex flex-row items-center gap-2">
          <Lock className="h-4 w-4 text-slate-500" />
          <CardTitle>Threat-model note</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm leading-relaxed text-slate-300">
          <p>
            Because the lab has no connectors and no execution path, the realistic risk surface is
            that of any static front-end: it renders mock data and mutates local browser state. The
            hash-chained ledger demonstrates tamper-evidence as a concept; it is intentionally a
            non-cryptographic, illustrative hash rather than a real integrity control.
          </p>
          <p className="text-slate-400">
            The deliberate design choice throughout is that agentic AI proposes and explains, while a
            human approves and a system of record attests. That separation is what makes
            agentic containment safe to reason about.
          </p>
        </CardContent>
      </Card>

      {/* Roadmap */}
      <Card>
        <CardHeader className="flex flex-row items-center gap-2">
          <Rocket className="h-4 w-4 text-signal-400" />
          <CardTitle>Roadmap</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-3">
          {roadmap.map((r, i) => (
            <div key={r.phase} className="rounded-lg border border-line bg-ink-850/50 p-4">
              <div className="mb-2 flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-md bg-ink-800 font-mono text-[11px] text-slate-400 ring-1 ring-inset ring-line-strong">
                  {i + 1}
                </span>
                <span className="font-display text-sm font-semibold text-slate-100">{r.phase}</span>
              </div>
              <ul className="space-y-1.5">
                {r.items.map((it) => (
                  <li key={it} className="flex gap-2 text-xs leading-relaxed text-slate-400">
                    <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-signal-500/60" />
                    <span>{it}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </CardContent>
      </Card>

      <p className="px-1 text-center text-[11px] text-slate-600">
        Containment Command Lab is a public demonstration by RedCon1 Response. RecoverIQ Containment
        Command is a separate, proprietary product direction. Mock data only.
      </p>
    </div>
  );
}
