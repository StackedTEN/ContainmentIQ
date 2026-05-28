"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  Bot,
  ClipboardList,
  FileText,
  GitBranch,
  Inbox,
  LayoutDashboard,
  ListChecks,
  Network,
  ScrollText,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";

const NAV: { href: string; label: string; icon: React.ElementType; step?: number }[] = [
  { href: "/", label: "Overview", icon: LayoutDashboard },
  { href: "/intake", label: "Incident Intake", icon: Inbox, step: 1 },
  { href: "/commander", label: "Commander", icon: Activity, step: 2 },
  { href: "/agents", label: "Agentic Analysis", icon: Bot },
  { href: "/triage", label: "Agentic Triage", icon: Sparkles, step: 3 },
  { href: "/blast-radius", label: "Blast Radius", icon: Network, step: 4 },
  { href: "/containment", label: "Containment Options", icon: ListChecks, step: 5 },
  { href: "/approvals", label: "Approval Routing", icon: GitBranch, step: 6 },
  { href: "/brief", label: "Executive Brief", icon: FileText, step: 7 },
  { href: "/ledger", label: "Containment Ledger", icon: ScrollText, step: 8 },
  { href: "/about", label: "About / Safety", icon: ShieldCheck },
];

export function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="hidden w-64 shrink-0 flex-col border-r border-line bg-ink-900/60 lg:flex">
      <div className="flex items-center gap-2.5 px-5 py-5">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-signal-500/15 ring-1 ring-inset ring-signal-500/30">
          <ShieldCheck className="h-5 w-5 text-signal-300" />
        </div>
        <div className="leading-tight">
          <div className="font-display text-sm font-semibold tracking-tight text-slate-100">
            Containment
          </div>
          <div className="text-[11px] tracking-tight text-slate-500">Command Lab</div>
        </div>
      </div>

      <nav className="flex-1 space-y-0.5 px-3 py-2">
        {NAV.map(({ href, label, icon: Icon, step }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "group flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
                active
                  ? "bg-signal-500/10 text-slate-100 ring-1 ring-inset ring-signal-500/25"
                  : "text-slate-400 hover:bg-white/[0.04] hover:text-slate-200",
              )}
            >
              <Icon
                className={cn(
                  "h-4 w-4 shrink-0",
                  active ? "text-signal-300" : "text-slate-500 group-hover:text-slate-300",
                )}
              />
              <span className="flex-1 truncate">{label}</span>
              {step ? (
                <span className="font-mono text-[10px] text-slate-600">{step}</span>
              ) : null}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-line px-4 py-4">
        <div className="flex items-center gap-2 text-[11px] text-slate-500">
          <ClipboardList className="h-3.5 w-3.5" />
          <span>v0.1 · mock data only</span>
        </div>
      </div>
    </aside>
  );
}
