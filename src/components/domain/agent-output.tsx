import {
  CheckCircle2,
  HelpCircle,
  AlertTriangle,
  Eye,
  ShieldAlert,
  FileSearch,
  GitBranch,
  Megaphone,
  Search,
  Lock,
  AlertOctagon,
  UserCheck,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ScoreBar } from "./score-bar";
import { formatTime } from "@/lib/utils";
import type {
  AgentFinding,
  AgentOutput,
  AgentRecommendation,
  FindingKind,
  RecommendationKind,
} from "@/lib/agents/types";

const findingStyle: Record<
  FindingKind,
  { label: string; icon: React.ElementType; color: string; chip: string }
> = {
  fact: {
    label: "Fact",
    icon: CheckCircle2,
    color: "#34d399",
    chip: "bg-emerald-500/10 text-emerald-300 ring-1 ring-inset ring-emerald-500/25",
  },
  assumption: {
    label: "Assumption",
    icon: HelpCircle,
    color: "#fbbf24",
    chip: "bg-amber-400/10 text-amber-300 ring-1 ring-inset ring-amber-400/25",
  },
  unknown: {
    label: "Unknown",
    icon: AlertTriangle,
    color: "#fb923c",
    chip: "bg-orange-400/10 text-orange-300 ring-1 ring-inset ring-orange-400/25",
  },
  observation: {
    label: "Observation",
    icon: Eye,
    color: "#34d3e0",
    chip: "bg-signal-500/10 text-signal-300 ring-1 ring-inset ring-signal-500/25",
  },
};

const recIcon: Record<RecommendationKind, React.ElementType> = {
  containment: ShieldAlert,
  evidence: FileSearch,
  approval: GitBranch,
  comms: Megaphone,
  investigation: Search,
  guardrail: Lock,
};

const priorityChip: Record<AgentRecommendation["priority"], string> = {
  high: "bg-rose-500/10 text-rose-300 ring-1 ring-inset ring-rose-500/25",
  medium: "bg-amber-400/10 text-amber-300 ring-1 ring-inset ring-amber-400/25",
  low: "bg-slate-400/10 text-slate-300 ring-1 ring-inset ring-slate-400/20",
};

const FINDING_ORDER: FindingKind[] = ["fact", "assumption", "unknown", "observation"];

export function AgentOutputView({ output }: { output: AgentOutput }) {
  const grouped = FINDING_ORDER.map((kind) => ({
    kind,
    items: output.findings.filter((f) => f.kind === kind),
  })).filter((g) => g.items.length > 0);

  return (
    <div className="space-y-4">
      <p className="text-sm leading-relaxed text-slate-300">{output.summary}</p>

      {/* Findings, grouped fact / assumption / unknown / observation */}
      {grouped.length > 0 ? (
        <div className="space-y-3">
          {grouped.map((g) => {
            const st = findingStyle[g.kind];
            return (
              <div key={g.kind}>
                <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.12em] text-slate-500">
                  <st.icon className="h-3.5 w-3.5" style={{ color: st.color }} />
                  {st.label}s
                  <span className="font-mono text-slate-600">· {g.items.length}</span>
                </div>
                <ul className="space-y-1.5">
                  {g.items.map((f) => (
                    <FindingRow key={f.id} finding={f} />
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      ) : null}

      {/* Recommendations */}
      {output.recommendations.length > 0 ? (
        <div>
          <div className="mb-1.5 text-[11px] font-medium uppercase tracking-[0.12em] text-slate-500">
            Recommendations
          </div>
          <ul className="space-y-2">
            {output.recommendations.map((r) => (
              <RecRow key={r.id} rec={r} />
            ))}
          </ul>
        </div>
      ) : null}

      {/* Warnings */}
      {output.warnings.length > 0 ? (
        <div className="rounded-lg border border-amber-400/25 bg-amber-400/[0.05] p-3">
          <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.12em] text-amber-300">
            <AlertOctagon className="h-3.5 w-3.5" />
            Warnings
          </div>
          <ul className="space-y-1">
            {output.warnings.map((w, i) => (
              <li key={i} className="flex gap-2 text-xs leading-relaxed text-amber-100/90">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-amber-400" />
                <span>{w}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {/* Footer: confidence + human review + timestamp */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3">
        <div className="w-full max-w-[220px]">
          <ScoreBar label="Confidence" value={output.confidence} />
        </div>
        <div className="flex items-center gap-3">
          {output.requiredHumanReview ? (
            <Badge className="bg-signal-500/10 text-signal-300 ring-1 ring-inset ring-signal-500/25">
              <UserCheck className="mr-1 h-3 w-3" />
              Human review required
            </Badge>
          ) : (
            <Badge className="bg-slate-400/10 text-slate-300 ring-1 ring-inset ring-slate-400/20">
              Advisory
            </Badge>
          )}
          <span className="font-mono text-[11px] text-slate-600">
            {formatTime(output.generatedAt)}
          </span>
        </div>
      </div>
    </div>
  );
}

function FindingRow({ finding }: { finding: AgentFinding }) {
  const st = findingStyle[finding.kind];
  return (
    <li className="flex items-start gap-2.5 rounded-lg border border-line bg-ink-850/40 px-3 py-2">
      <span
        className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
        style={{ backgroundColor: st.color }}
      />
      <div className="min-w-0 flex-1">
        <span className="text-xs leading-relaxed text-slate-300">{finding.statement}</span>
      </div>
      <span className="shrink-0 font-mono text-[10px] text-slate-600">{finding.confidence}</span>
    </li>
  );
}

function RecRow({ rec }: { rec: AgentRecommendation }) {
  const Icon = recIcon[rec.kind];
  return (
    <li className="rounded-lg border border-line bg-ink-850/40 p-3">
      <div className="flex items-start gap-2.5">
        <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-ink-800 text-slate-400 ring-1 ring-inset ring-line">
          <Icon className="h-3.5 w-3.5" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-medium text-slate-100">{rec.action}</span>
            <Badge className={priorityChip[rec.priority]}>{rec.priority}</Badge>
            {rec.requiresApproval ? (
              <Badge className="bg-rose-500/10 text-rose-300 ring-1 ring-inset ring-rose-500/25">
                <Lock className="mr-1 h-3 w-3" />
                Approval required
              </Badge>
            ) : null}
          </div>
          <p className="mt-1 text-xs leading-relaxed text-slate-400">{rec.rationale}</p>
          {rec.approvalLevels && rec.approvalLevels.length > 0 ? (
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {rec.approvalLevels.map((lvl) => (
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
      </div>
    </li>
  );
}
