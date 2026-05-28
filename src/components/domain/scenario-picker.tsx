"use client";

import { useRouter } from "next/navigation";
import { ArrowRight, Landmark, Cloud, FileLock2, AppWindow, Crown } from "lucide-react";
import { useLabStore } from "@/lib/store";
import { useHydrated } from "@/lib/use-hydrated";
import { INCIDENTS } from "@/lib/mock-data";
import { severityToken } from "@/lib/status";
import { exposureSummary } from "@/lib/scoring";

const scenarioIcon: Record<string, React.ElementType> = {
  "finance-endpoint": Landmark,
  "cloud-identity": Cloud,
  "ransomware-fileshare": FileLock2,
  "oauth-app": AppWindow,
  "exec-mailbox": Crown,
};

export function ScenarioPicker() {
  const router = useRouter();
  const selectIncident = useLabStore((s) => s.selectIncident);
  const activeId = useLabStore((s) => s.incidentId);
  const hydrated = useHydrated();

  const launch = (id: string) => {
    selectIncident(id);
    router.push("/commander");
  };

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {INCIDENTS.map((inc) => {
        const Icon = scenarioIcon[inc.scenario] ?? Landmark;
        const sev = severityToken[inc.severity];
        const ex = exposureSummary(inc);
        const active = hydrated && inc.id === activeId;
        return (
          <button
            key={inc.id}
            type="button"
            onClick={() => launch(inc.id)}
            className={`group flex flex-col rounded-xl border bg-ink-900/50 p-4 text-left transition-all hover:-translate-y-0.5 hover:border-signal-500/40 hover:bg-ink-850/60 ${
              active ? "border-signal-500/40 ring-1 ring-inset ring-signal-500/20" : "border-line"
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-signal-500/10 text-signal-300 ring-1 ring-inset ring-signal-500/25">
                <Icon className="h-5 w-5" />
              </div>
              <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${sev.badge}`}>
                {sev.label}
              </span>
            </div>
            <div className="mt-3 font-display text-sm font-semibold tracking-tight text-slate-100">
              {inc.scenarioLabel}
            </div>
            <p className="mt-1 line-clamp-3 flex-1 text-xs leading-relaxed text-slate-400">
              {inc.summary}
            </p>
            <div className="mt-3 flex items-center justify-between border-t border-line pt-2.5">
              <span className="font-mono text-[10px] text-slate-600">
                blast {ex.blastRadius} · {inc.businessClock.label.toLowerCase()}
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] text-signal-400 opacity-0 transition-opacity group-hover:opacity-100">
                Launch <ArrowRight className="h-3 w-3" />
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );
}
