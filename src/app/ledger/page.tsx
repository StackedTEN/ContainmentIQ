"use client";

import Link from "next/link";
import { ArrowRight, ShieldCheck, Link2, Info } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Stat } from "@/components/ui/stat";
import { LedgerTable } from "@/components/domain/ledger-table";
import { useLabStore } from "@/lib/store";
import { useHydrated } from "@/lib/use-hydrated";

export default function LedgerPage() {
  const ledger = useLabStore((s) => s.ledger);
  const decisions = useLabStore((s) => s.decisions);
  const hydrated = useHydrated();

  const simulated = ledger.filter((e) => e.status === "Simulated Executed").length;
  const approvals = ledger.filter(
    (e) => e.action === "Approval granted" || e.action === "Approval rejected",
  ).length;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Step 8 · Audit"
        title="Containment Ledger"
        description="An append-only, hash-chained record of every action in the workflow — drafts, approvals, simulated executions and rollbacks. Built so a reviewer could reconstruct exactly what happened and when."
        actions={
          <Link href="/about">
            <Button variant="secondary">
              Safety model <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Ledger entries" value={hydrated ? ledger.length : 1} hint="append-only" />
        <Stat label="Decisions tracked" value={hydrated ? decisions.length : 0} hint="containment options" />
        <Stat label="Approval events" value={hydrated ? approvals : 0} accent="#34d399" hint="granted / rejected" />
        <Stat label="Simulated executions" value={hydrated ? simulated : 0} accent="#16b6c4" hint="no real impact" />
      </div>

      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-line bg-ink-850/40 px-4 py-3 text-[12px] text-slate-400">
        <span className="inline-flex items-center gap-1.5 text-signal-300">
          <Link2 className="h-3.5 w-3.5" />
          Each entry carries a hash of the previous one
        </span>
        <span className="text-slate-600">·</span>
        <span className="inline-flex items-center gap-1.5">
          <Info className="h-3.5 w-3.5 text-slate-500" />
          Demonstration of tamper-evidence only — the demo hash is not a cryptographic security control.
        </span>
      </div>

      {!hydrated ? (
        <div className="h-[400px] animate-pulse rounded-xl bg-ink-850/60" />
      ) : (
        <LedgerTable />
      )}

      <Card>
        <CardContent className="flex items-start gap-3 py-4 text-sm text-slate-400">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-signal-300" />
          <p className="leading-relaxed">
            Every &ldquo;execution&rdquo; in this ledger is simulated. No EDR, SIEM, identity provider
            or cloud system is contacted, and no production state changes. The ledger exists to show
            how an auditable containment trail would be produced in a real platform.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
