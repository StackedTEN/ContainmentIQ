import { cn } from "@/lib/utils";

export function ScoreBar({
  label,
  value,
  accent = "#34d3e0",
  suffix = "/100",
  className,
}: {
  label: string;
  value: number;
  accent?: string;
  suffix?: string;
  className?: string;
}) {
  const pct = Math.max(0, Math.min(100, value));
  return (
    <div className={cn("space-y-1.5", className)}>
      <div className="flex items-baseline justify-between">
        <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-slate-500">
          {label}
        </span>
        <span className="font-mono text-xs text-slate-300">
          {value}
          <span className="text-slate-600">{suffix}</span>
        </span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-ink-750">
        <div
          className="h-full rounded-full transition-all"
          style={{ width: `${pct}%`, backgroundColor: accent }}
        />
      </div>
    </div>
  );
}
