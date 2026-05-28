"use client";

import * as React from "react";
import {
  CheckCircle2,
  GitBranch,
  ShieldCheck,
  Building2,
  FileSearch,
  Undo2,
  Clock,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScoreBar } from "./score-bar";
import { tierToken } from "@/lib/status";
import { recommendationScore } from "@/lib/scoring";
import { useLabStore } from "@/lib/store";
import type { ContainmentOption } from "@/lib/types";
import { cn } from "@/lib/utils";

function ImpactBlock({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-lg border border-line bg-ink-850/50 p-3">
      <div className="mb-1 flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.12em] text-slate-500">
        <Icon className="h-3 w-3" />
        {label}
      </div>
      <p className="text-xs leading-relaxed text-slate-300">{value}</p>
    </div>
  );
}

export function ContainmentOptionCard({
  option,
  recommended,
}: {
  option: ContainmentOption;
  recommended?: boolean;
}) {
  const t = tierToken[option.tier];
  const score = recommendationScore(option);
  const draftOption = useLabStore((s) => s.draftOption);
  const decisions = useLabStore((s) => s.decisions);
  const routed = decisions.some((d) => d.optionId === option.id);
  const [justRouted, setJustRouted] = React.useState(false);

  return (
    <Card
      className={cn(
        "flex flex-col overflow-hidden",
        recommended && "ring-1 ring-signal-500/40",
      )}
    >
      <div className="h-1 w-full" style={{ backgroundColor: t.accent }} />
      <div className="flex flex-col gap-4 p-5">
        <div className="flex items-start gap-3">
          <div
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg font-display text-base font-bold"
            style={{ backgroundColor: `${t.accent}1a`, color: t.accent }}
          >
            {t.letter}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h3 className="font-display text-base font-semibold tracking-tight text-slate-50">
                {option.title}
              </h3>
              {recommended ? (
                <Badge className="bg-signal-500/15 text-signal-300 ring-1 ring-inset ring-signal-500/30">
                  Recommended
                </Badge>
              ) : null}
            </div>
            <p className="mt-1 text-xs leading-relaxed text-slate-400">{option.description}</p>
          </div>
          <div className="shrink-0 text-right">
            <div className="font-display text-xl font-semibold text-slate-100">{score}</div>
            <div className="text-[10px] uppercase tracking-[0.1em] text-slate-600">fit score</div>
          </div>
        </div>

        <div>
          <div className="mb-1.5 text-[11px] font-medium uppercase tracking-[0.12em] text-slate-500">
            Recommended actions
          </div>
          <ul className="space-y-1">
            {option.recommendedActions.map((a, i) => (
              <li key={i} className="flex gap-2 text-xs leading-relaxed text-slate-300">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-signal-400" />
                <span>{a}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <ImpactBlock icon={ShieldCheck} label="Security benefit" value={option.securityBenefit} />
          <ImpactBlock icon={Building2} label="Business impact" value={option.businessImpact} />
          <ImpactBlock icon={FileSearch} label="Evidence impact" value={option.evidenceImpact} />
          <ImpactBlock icon={Undo2} label="Recovery impact" value={option.recoveryImpact} />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <ScoreBar label="Confidence" value={option.confidence} accent={t.accent} />
          <ScoreBar label="Risk of delay" value={option.riskOfDelay} accent="#fb923c" />
        </div>

        <div>
          <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.12em] text-slate-500">
            <GitBranch className="h-3 w-3" /> Approvals required
          </div>
          <div className="flex flex-wrap gap-1.5">
            {option.approvalRequired.map((lvl) => (
              <Badge
                key={lvl}
                className="bg-ink-750 text-slate-300 ring-1 ring-inset ring-line-strong"
              >
                {lvl}
              </Badge>
            ))}
          </div>
        </div>

        <div className="rounded-lg border border-line bg-ink-850/40 p-3">
          <div className="mb-1 flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.12em] text-slate-500">
            <Undo2 className="h-3 w-3" /> Rollback plan
          </div>
          <p className="text-xs leading-relaxed text-slate-300">{option.rollbackPlan}</p>
        </div>

        <div className="mt-auto flex items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
            <Clock className="h-3 w-3" />
            {option.approvalRequired.length} approver
            {option.approvalRequired.length === 1 ? "" : "s"}
          </div>
          <Button
            size="sm"
            variant={routed ? "secondary" : "primary"}
            disabled={routed}
            onClick={() => {
              draftOption(option);
              setJustRouted(true);
            }}
          >
            {routed || justRouted ? "Routed for approval" : "Route for approval"}
          </Button>
        </div>
      </div>
    </Card>
  );
}
