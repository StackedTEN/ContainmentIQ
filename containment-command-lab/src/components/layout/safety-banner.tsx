import { ShieldAlert } from "lucide-react";

export function SafetyBanner() {
  return (
    <div className="flex items-center gap-2 border-b border-amber-400/15 bg-amber-400/[0.06] px-4 py-1.5 text-[12px] text-amber-200/90">
      <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
      <span className="font-medium">
        Simulated containment actions only. No production systems are modified.
      </span>
      <span className="hidden text-amber-200/50 sm:inline">
        · Public lab · mock data · not production IR advice
      </span>
    </div>
  );
}
