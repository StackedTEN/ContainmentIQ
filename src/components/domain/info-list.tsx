import { cn } from "@/lib/utils";

export function BulletList({
  items,
  marker = "#34d3e0",
  className,
}: {
  items: string[];
  marker?: string;
  className?: string;
}) {
  return (
    <ul className={cn("space-y-2", className)}>
      {items.map((item, i) => (
        <li key={i} className="flex gap-2.5 text-sm leading-relaxed text-slate-300">
          <span
            className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
            style={{ backgroundColor: marker }}
          />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}
