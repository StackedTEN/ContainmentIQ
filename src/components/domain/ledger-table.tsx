"use client";

import { ScrollText, Link2 } from "lucide-react";
import { StatusBadge } from "./badges";
import { useLabStore } from "@/lib/store";
import { formatClock, formatTime } from "@/lib/utils";

export function LedgerTable() {
  const ledger = useLabStore((s) => s.ledger);
  const rows = [...ledger].reverse();

  return (
    <div className="overflow-hidden rounded-xl border border-line bg-ink-900/50">
      <div className="flex items-center justify-between border-b border-line px-4 py-3">
        <div className="flex items-center gap-2 text-sm text-slate-200">
          <ScrollText className="h-4 w-4 text-signal-400" />
          <span className="font-display font-semibold tracking-tight">Containment ledger</span>
        </div>
        <span className="font-mono text-[11px] text-slate-600">
          {ledger.length} entries · hash-chained (demo)
        </span>
      </div>
      <div className="scroll-thin max-h-[560px] overflow-y-auto">
        <table className="w-full text-left text-sm">
          <thead className="sticky top-0 bg-ink-850/90 text-[11px] uppercase tracking-[0.1em] text-slate-500 backdrop-blur">
            <tr>
              <th className="px-4 py-2.5 font-medium">#</th>
              <th className="px-4 py-2.5 font-medium">Time</th>
              <th className="px-4 py-2.5 font-medium">Actor</th>
              <th className="px-4 py-2.5 font-medium">Action</th>
              <th className="px-4 py-2.5 font-medium">Detail</th>
              <th className="px-4 py-2.5 font-medium">Status</th>
              <th className="px-4 py-2.5 font-medium">Hash</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((e) => (
              <tr key={e.id} className="border-t border-line/70 hover:bg-white/[0.02]">
                <td className="px-4 py-2.5 font-mono text-[11px] text-slate-600">{e.seq}</td>
                <td className="px-4 py-2.5 font-mono text-[11px] text-slate-400" title={formatTime(e.timestamp)}>
                  {formatClock(e.timestamp)}
                </td>
                <td className="px-4 py-2.5 font-mono text-[11px] text-slate-400">{e.actor}</td>
                <td className="px-4 py-2.5 text-slate-200">{e.action}</td>
                <td className="px-4 py-2.5 text-slate-400">{e.detail}</td>
                <td className="px-4 py-2.5">{e.status ? <StatusBadge status={e.status} /> : <span className="text-slate-700">—</span>}</td>
                <td className="px-4 py-2.5">
                  <span className="inline-flex items-center gap-1 font-mono text-[11px] text-slate-500" title={`prev ${e.prevHash}`}>
                    <Link2 className="h-3 w-3 text-slate-700" />
                    {e.hash}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
