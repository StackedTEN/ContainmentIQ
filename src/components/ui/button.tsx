import * as React from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "approve";
type Size = "sm" | "md";

const variants: Record<Variant, string> = {
  primary:
    "bg-signal-500 text-ink-950 hover:bg-signal-400 shadow-[0_8px_24px_-10px_rgba(22,182,196,0.7)]",
  secondary:
    "bg-ink-750 text-slate-100 ring-1 ring-inset ring-line-strong hover:bg-ink-700",
  ghost: "text-slate-300 hover:bg-white/5",
  danger:
    "bg-rose-500/90 text-white hover:bg-rose-500 shadow-[0_8px_24px_-10px_rgba(244,63,94,0.6)]",
  approve:
    "bg-emerald-500/90 text-ink-950 hover:bg-emerald-400",
};

const sizes: Record<Size, string> = {
  sm: "h-8 px-3 text-xs",
  md: "h-10 px-4 text-sm",
};

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", ...props }, ref) => (
    <button
      ref={ref}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-lg font-medium tracking-tight",
        "transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal-400/60",
        "disabled:pointer-events-none disabled:opacity-40",
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    />
  ),
);
Button.displayName = "Button";
