"use client";

import Link from "next/link";
import { ArrowRight, GitBranch, ShieldCheck, Inbox } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Stat } from "@/components/ui/stat";
import { ApprovalChain } from "@/components/domain/approval-chain";
import { useLabStore } from "@/lib/store";
import { useHydrated } from "@/lib/use-hydrated";

export default function ApprovalsPage() {
  const decisions = useLabStore((s) => s.decisions);
  const hydrated = useHydrated();

  const awaiting = decisions.filter((d) => d.status === "Awaiting Approval").length;
  const approved = decisions.filter(
    (d) => d.status === "Approved" || d.status === "Simulated Executed",
  ).length;
  const executed = decisions.filter((d) => d.status === "Simulated Executed").length;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Step 6 · Governance"
        title="Approval Routing"
        description="Every containment decision moves through a simulated approval chain — IR Lead through Executive, as the option demands. Approvals, executions and rollbacks are all simulated and written to the ledger."
        actions={
          <Link href="/brief">
            <Button>
              Generate executive brief <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        }
      />

      <div className="rounded-xl border border-signal-500/20 bg-signal-500/[0.04] px-4 py-3 text-sm text-signal-200">
        <span className="inline-flex items-center gap-2">
          <ShieldCheck className="h-4 w-4" />
          Simulated containment actions only. No production systems are modified.
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Decisions" value={hydrated ? decisions.length : 0} hint="routed for review" />
        <Stat label="Awaiting approval" value={hydrated ? awaiting : 0} accent="#fbbf24" hint="needs a decision" />
        <Stat label="Approved" value={hydrated ? approved : 0} accent="#34d399" hint="cleared to execute" />
        <Stat label="Simulated executed" value={hydrated ? executed : 0} accent="#16b6c4" hint="ran simulated steps" />
      </div>

      {!hydrated ? (
        <LoadingState />
      ) : decisions.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="space-y-4">
          {decisions.map((d) => (
            <ApprovalChain key={d.id} decision={d} />
          ))}
        </div>
      )}
    </div>
  );
}

function EmptyState() {
  return (
    <Card>
      <CardContent className="flex flex-col items-center gap-4 py-14 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-ink-800 ring-1 ring-inset ring-line-strong">
          <Inbox className="h-5 w-5 text-slate-500" />
        </div>
        <div>
          <div className="font-display text-base font-semibold text-slate-100">
            No decisions in the queue
          </div>
          <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-slate-400">
            Route a containment option into approval from the Containment Options screen, then
            return here to walk it through the approval chain.
          </p>
        </div>
        <Link href="/containment">
          <Button variant="secondary" size="sm">
            <GitBranch className="h-3.5 w-3.5" />
            Choose a containment option
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
}

function LoadingState() {
  return (
    <div className="space-y-4">
      {[0, 1].map((i) => (
        <div key={i} className="h-44 animate-pulse rounded-xl bg-ink-850/60" />
      ))}
    </div>
  );
}
