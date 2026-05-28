import Link from "next/link";
import {
  Activity,
  ArrowRight,
  GitBranch,
  Network,
  ScrollText,
  ShieldCheck,
  Sparkles,
  ListChecks,
  Lock,
  Bot,
  Building2,
  FlaskConical,
  Target,
  Clock,
  Eye,
  Scale,
  CheckCircle2,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ScenarioPicker } from "@/components/domain/scenario-picker";

const hardQuestions = [
  { icon: Target, q: "What do we contain?", body: "Isolate the wrong asset and you blind the investigation; isolate too little and the threat keeps moving." },
  { icon: Clock, q: "When do we act?", body: "Every minute of deliberation is a minute of potential spread — but acting on a bad read is worse." },
  { icon: GitBranch, q: "Who must approve?", body: "A targeted action and a business-halting one demand very different authority. Skipping that is how incidents become crises." },
  { icon: Eye, q: "What evidence is lost?", body: "Pull the plug too early and volatile memory, sessions and logs vanish with it — along with attribution." },
  { icon: Scale, q: "What business breaks?", body: "Containment that stops payroll, production or a board-critical wire has a cost the security team can't own alone." },
];

const proofPoints = [
  { title: "AI can compress the analysis, not the authority", body: "Eight agents triage, map blast radius and propose a strategy in seconds — and still cannot move without a recorded human approval chain." },
  { title: "Trade-offs can be made explicit", body: "Every containment option states its security benefit, business impact, evidence impact, recovery cost, required approvers and rollback plan up front." },
  { title: "Assumptions never masquerade as facts", body: "Findings are typed fact / assumption / unknown, so the Commander always knows how much weight a recommendation can bear." },
  { title: "Every decision is reconstructable", body: "Drafts, approvals, simulated executions and rollbacks are appended to a hash-chained ledger a reviewer could replay end to end." },
];

const features = [
  { icon: Sparkles, title: "AI-assisted triage", body: "Known facts, assumptions and unknowns separated and scored — deterministically, with no API keys required." },
  { icon: Bot, title: "Bounded agentic layer", body: "Eight cooperating agents reason over the incident and propose strategies. They advise; humans approve." },
  { icon: Network, title: "Blast-radius mapping", body: "Interactive graph of identities, assets and business services, with suspected lateral movement highlighted." },
  { icon: ListChecks, title: "Containment options", body: "Minimal, targeted, aggressive and staged options with explicit security, business, evidence and recovery trade-offs." },
  { icon: GitBranch, title: "Human-approved routing", body: "Multi-level approval chains from IR Lead to Executive. A guardrail blocks simulated execution until approvals exist." },
  { icon: ScrollText, title: "Audit-ready ledger", body: "Every drafted, approved and simulated action is appended to a hash-chained containment ledger." },
];

const workflow = [
  { n: 1, label: "Intake", href: "/intake" },
  { n: 2, label: "Commander", href: "/commander" },
  { n: 3, label: "Triage", href: "/triage" },
  { n: 4, label: "Blast radius", href: "/blast-radius" },
  { n: 5, label: "Options", href: "/containment" },
  { n: 6, label: "Approvals", href: "/approvals" },
  { n: 7, label: "Brief", href: "/brief" },
  { n: 8, label: "Ledger", href: "/ledger" },
];

export default function LandingPage() {
  return (
    <div className="space-y-12">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-2xl border border-line bg-ink-900/50 bg-telemetry p-8 sm:p-12">
        <div className="absolute inset-0 bg-radial-fade" aria-hidden />
        <div className="relative max-w-3xl">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-signal-500/25 bg-signal-500/10 px-3 py-1 text-[12px] text-signal-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            Containment Command Lab · public demonstration
          </div>
          <h1 className="font-display text-4xl font-semibold leading-[1.08] tracking-tight text-slate-50 text-balance sm:text-5xl">
            Machine-speed containment reasoning.{" "}
            <span className="text-signal-300">Human-approved action.</span>
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-400">
            Built around the <span className="text-slate-200">Incident Commander</span> — the person
            who, in the middle of a live cyber incident, has to decide what to contain, when to
            contain it, who must approve it, and what it will cost. Containment Command Lab shows how
            agentic AI can carry the analysis at machine speed while the human keeps the decision, and
            every action stays <span className="text-slate-200">fully simulated</span>.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link href="/commander">
              <Button>
                Launch the demo
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/agents">
              <Button variant="secondary">
                <Bot className="h-4 w-4" />
                See the agents
              </Button>
            </Link>
          </div>
          <div className="mt-6 flex items-center gap-2 text-[12px] text-slate-500">
            <Lock className="h-3.5 w-3.5" />
            No production integrations · no exploit logic · mock data only
          </div>
        </div>
      </section>

      {/* Why containment is hard */}
      <section>
        <div className="mb-1.5 text-[11px] font-medium uppercase tracking-[0.18em] text-signal-400">
          The Incident Commander&apos;s dilemma
        </div>
        <h2 className="font-display text-2xl font-semibold tracking-tight text-slate-50">
          Why containment is one of the hardest calls in cyber
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-400">
          Containment is rarely a technical problem alone. Under time pressure, with incomplete
          information, the Commander is balancing five questions at once — and getting any one of them
          wrong has real consequences.
        </p>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {hardQuestions.map((h) => (
            <Card key={h.q} className="p-5">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-400/10 text-amber-300 ring-1 ring-inset ring-amber-400/20">
                  <h.icon className="h-4 w-4" />
                </div>
                <h3 className="font-display text-sm font-semibold tracking-tight text-slate-100">
                  {h.q}
                </h3>
              </div>
              <p className="mt-2.5 text-xs leading-relaxed text-slate-400">{h.body}</p>
            </Card>
          ))}
          <Card className="flex flex-col justify-center border-signal-500/25 bg-signal-500/[0.05] p-5">
            <p className="text-sm leading-relaxed text-slate-300">
              This lab is an opinion about where AI helps: <span className="text-signal-200">compress
              the reasoning, never the accountability.</span>
            </p>
          </Card>
        </div>
      </section>

      {/* Demo scenario summary */}
      <section>
        <div className="mb-1.5 text-[11px] font-medium uppercase tracking-[0.18em] text-signal-400">
          Choose a scenario
        </div>
        <h2 className="font-display text-2xl font-semibold tracking-tight text-slate-50">
          Five incidents, one command workflow
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-400">
          Each scenario is a self-contained, mock incident with its own identities, assets, blast
          radius, business clock and containment options. Pick one to load it into the Commander
          console and walk the full human-approved workflow.
        </p>
        <div className="mt-5">
          <ScenarioPicker />
        </div>
      </section>

      {/* Workflow strip */}
      <section>
        <div className="mb-3 text-[11px] font-medium uppercase tracking-[0.18em] text-slate-500">
          The Incident Commander workflow
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {workflow.map((w, i) => (
            <div key={w.n} className="flex items-center gap-2">
              <Link
                href={w.href}
                className="group flex items-center gap-2 rounded-lg border border-line bg-ink-850/60 px-3 py-2 text-sm text-slate-300 transition-colors hover:border-signal-500/30 hover:text-slate-100"
              >
                <span className="font-mono text-[11px] text-signal-400">{w.n}</span>
                {w.label}
              </Link>
              {i < workflow.length - 1 ? (
                <ArrowRight className="h-3.5 w-3.5 text-slate-700" />
              ) : null}
            </div>
          ))}
        </div>
      </section>

      {/* Feature grid */}
      <section>
        <div className="mb-4 text-[11px] font-medium uppercase tracking-[0.18em] text-slate-500">
          What it demonstrates
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <Card key={f.title} className="p-5">
              <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-signal-500/10 ring-1 ring-inset ring-signal-500/25">
                <f.icon className="h-5 w-5 text-signal-300" />
              </div>
              <h3 className="font-display text-sm font-semibold tracking-tight text-slate-100">
                {f.title}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{f.body}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* What the lab proves */}
      <section>
        <div className="mb-4 text-[11px] font-medium uppercase tracking-[0.18em] text-slate-500">
          What the lab proves
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {proofPoints.map((p) => (
            <Card key={p.title} className="flex gap-3.5 p-5">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-signal-300" />
              <div>
                <h3 className="font-display text-sm font-semibold tracking-tight text-slate-100">
                  {p.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-400">{p.body}</p>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* How this relates to a commercial product */}
      <section>
        <div className="mb-4 text-[11px] font-medium uppercase tracking-[0.18em] text-slate-500">
          The lab and the product
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <Card className="p-6">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-signal-500/10 text-signal-300 ring-1 ring-inset ring-signal-500/25">
                <FlaskConical className="h-5 w-5" />
              </div>
              <h3 className="font-display text-base font-semibold tracking-tight text-slate-100">
                This lab — the thinking, in the open
              </h3>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-400">
              A public, portfolio-grade demonstration of the reasoning behind agentic containment. It
              runs entirely on mock data with a deterministic, key-free AI core — open to read, run
              and learn from.
            </p>
            <ul className="mt-4 space-y-1.5 text-xs text-slate-400">
              {["Mock incidents only", "Deterministic AI, no API keys", "Every action simulated", "Open for review and reuse"].map((t) => (
                <li key={t} className="flex gap-2">
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-signal-500/60" />
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-ink-800 text-slate-300 ring-1 ring-inset ring-line-strong">
                <Building2 className="h-5 w-5" />
              </div>
              <h3 className="font-display text-base font-semibold tracking-tight text-slate-100">
                RecoverIQ Containment Command — where it leads
              </h3>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-400">
              The production direction the lab points toward: a governed platform with read-only
              connectors, policy-bound reversible playbooks, real approvals with attestation, and
              resilience metrics. A separate, proprietary effort — the lab is where the ideas are
              shown working.
            </p>
            <ul className="mt-4 space-y-1.5 text-xs text-slate-400">
              {["Policy-guardrailed connectors", "Governed, reversible playbooks", "Real approvals + attestation", "Resilience & learning loops"].map((t) => (
                <li key={t} className="flex gap-2">
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-slate-500/60" />
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </section>

      {/* Safety notice */}
      <section className="rounded-2xl border border-amber-400/20 bg-amber-400/[0.05] p-6">
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
          <div>
            <h3 className="font-display text-sm font-semibold tracking-tight text-amber-100">
              Safety notice
            </h3>
            <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-amber-100/70">
              This is a public demonstration lab, not a production incident-response platform. It
              contains no real EDR/SIEM/cloud/identity integrations, no offensive capabilities and no
              exploit logic. All containment actions are simulated against mock data, and nothing in
              this app can modify a real system. See{" "}
              <Link href="/about" className="text-amber-200 underline underline-offset-2">
                About &amp; Safety
              </Link>{" "}
              for the full model.
            </p>
          </div>
        </div>
      </section>

      <section className="flex items-center gap-3 text-sm text-slate-500">
        <Activity className="h-4 w-4 text-slate-600" />
        Part of the <span className="text-slate-300">Cyber Resilience in the Age of AI</span> body of
        work by RedCon1 Response.
      </section>
    </div>
  );
}
