"use client";

import { RotateCcw, ChevronDown, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useLabStore } from "@/lib/store";
import { severityToken } from "@/lib/status";
import { countdownTo, formatTime } from "@/lib/utils";
import { useHydrated } from "@/lib/use-hydrated";
import { INCIDENTS } from "@/lib/mock-data";

export function TopBar() {
  const incident = useLabStore((s) => s.incident);
  const incidentId = useLabStore((s) => s.incidentId);
  const selectIncident = useLabStore((s) => s.selectIncident);
  const resetDemo = useLabStore((s) => s.resetDemo);
  const sev = severityToken[incident.severity];
  const hydrated = useHydrated();

  return (
    <header className="flex flex-wrap items-center gap-3 border-b border-line bg-ink-900/50 px-5 py-3 backdrop-blur">
      <div className="flex min-w-0 items-center gap-3">
        <span className="font-mono text-xs text-slate-500">{incident.id}</span>
        <span className="hidden h-4 w-px bg-line-strong sm:block" />
        {/* Scenario switcher — native disclosure, no extra JS */}
        <details className="group relative">
          <summary className="flex cursor-pointer list-none items-center gap-1.5 rounded-md px-2 py-1 text-sm text-slate-300 outline-none transition-colors hover:bg-white/[0.04] hover:text-slate-100 [&::-webkit-details-marker]:hidden">
            <span className="max-w-[24ch] truncate">{incident.scenarioLabel}</span>
            <ChevronDown className="h-3.5 w-3.5 text-slate-500 transition-transform group-open:rotate-180" />
          </summary>
          <div className="absolute left-0 top-full z-30 mt-1.5 w-72 overflow-hidden rounded-xl border border-line-strong bg-ink-900 p-1.5 shadow-2xl shadow-black/40">
            <div className="px-2.5 py-1.5 text-[10px] font-medium uppercase tracking-[0.14em] text-slate-500">
              Switch scenario · resets workflow
            </div>
            {INCIDENTS.map((inc) => {
              const active = inc.id === incidentId;
              const isev = severityToken[inc.severity];
              return (
                <button
                  key={inc.id}
                  type="button"
                  onClick={(e) => {
                    selectIncident(inc.id);
                    (e.currentTarget.closest("details") as HTMLDetailsElement)?.removeAttribute("open");
                  }}
                  className="flex w-full items-start gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-white/[0.05]"
                >
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: isev.dot }} />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <span className="truncate text-sm text-slate-200">{inc.scenarioLabel}</span>
                      {active ? <Check className="h-3.5 w-3.5 shrink-0 text-signal-300" /> : null}
                    </span>
                    <span className="mt-0.5 block truncate font-mono text-[10px] text-slate-600">
                      {inc.id} · {isev.label}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </details>
      </div>

      <div className="ml-auto flex items-center gap-2.5">
        <Badge dot={sev.dot} className={sev.badge}>
          {sev.label}
        </Badge>
        <div className="hidden items-center gap-1.5 rounded-md border border-line bg-ink-850/70 px-2.5 py-1 text-xs md:flex">
          <span className="text-slate-500">{incident.businessClock.label} in</span>
          <span className="font-mono font-medium text-amber-300">
            {hydrated ? countdownTo(incident.businessClock.at) : "—"}
          </span>
        </div>
        <span className="hidden font-mono text-[11px] text-slate-600 lg:inline">
          {hydrated ? `detected ${formatTime(incident.detectedAt)}` : ""}
        </span>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => resetDemo()}
          title="Reset the demo workflow state"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset
        </Button>
      </div>
    </header>
  );
}
