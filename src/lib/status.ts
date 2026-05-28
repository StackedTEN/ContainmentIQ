import type {
  ActionStatus,
  ApprovalDecision,
  ContainmentTier,
  Severity,
  Volatility,
} from "./types";

interface Token {
  label: string;
  /** tailwind classes for a pill/badge */
  badge: string;
  /** a single accent color (hex) for dots/charts */
  dot: string;
}

export const severityToken: Record<Severity, Token> = {
  low: {
    label: "Low",
    badge: "bg-emerald-500/10 text-emerald-300 ring-1 ring-inset ring-emerald-500/25",
    dot: "#34d399",
  },
  medium: {
    label: "Medium",
    badge: "bg-amber-400/10 text-amber-300 ring-1 ring-inset ring-amber-400/25",
    dot: "#fbbf24",
  },
  high: {
    label: "High",
    badge: "bg-orange-400/10 text-orange-300 ring-1 ring-inset ring-orange-400/25",
    dot: "#fb923c",
  },
  critical: {
    label: "Critical",
    badge: "bg-rose-500/10 text-rose-300 ring-1 ring-inset ring-rose-500/30",
    dot: "#f87171",
  },
};

export const statusToken: Record<ActionStatus, Token> = {
  Recommended: {
    label: "Recommended",
    badge: "bg-signal-500/10 text-signal-300 ring-1 ring-inset ring-signal-500/25",
    dot: "#34d3e0",
  },
  Drafted: {
    label: "Drafted",
    badge: "bg-slate-400/10 text-slate-300 ring-1 ring-inset ring-slate-400/20",
    dot: "#94a3b8",
  },
  "Awaiting Approval": {
    label: "Awaiting Approval",
    badge: "bg-amber-400/10 text-amber-300 ring-1 ring-inset ring-amber-400/25",
    dot: "#fbbf24",
  },
  Approved: {
    label: "Approved",
    badge: "bg-emerald-500/10 text-emerald-300 ring-1 ring-inset ring-emerald-500/25",
    dot: "#34d399",
  },
  Rejected: {
    label: "Rejected",
    badge: "bg-rose-500/10 text-rose-300 ring-1 ring-inset ring-rose-500/30",
    dot: "#f87171",
  },
  "Simulated Executed": {
    label: "Simulated Executed",
    badge: "bg-signal-600/15 text-signal-200 ring-1 ring-inset ring-signal-500/40",
    dot: "#16b6c4",
  },
  "Rolled Back": {
    label: "Rolled Back",
    badge: "bg-violet-400/10 text-violet-300 ring-1 ring-inset ring-violet-400/25",
    dot: "#c4b5fd",
  },
};

export const approvalToken: Record<ApprovalDecision, Token> = {
  pending: {
    label: "Pending",
    badge: "bg-amber-400/10 text-amber-300 ring-1 ring-inset ring-amber-400/25",
    dot: "#fbbf24",
  },
  approved: {
    label: "Approved",
    badge: "bg-emerald-500/10 text-emerald-300 ring-1 ring-inset ring-emerald-500/25",
    dot: "#34d399",
  },
  rejected: {
    label: "Rejected",
    badge: "bg-rose-500/10 text-rose-300 ring-1 ring-inset ring-rose-500/30",
    dot: "#f87171",
  },
};

export const tierToken: Record<ContainmentTier, { label: string; letter: string; accent: string }> = {
  minimal: { label: "Minimal Containment", letter: "A", accent: "#34d399" },
  targeted: { label: "Targeted Containment", letter: "B", accent: "#34d3e0" },
  aggressive: { label: "Aggressive Containment", letter: "C", accent: "#f87171" },
  staged: { label: "Staged Containment", letter: "D", accent: "#a78bfa" },
};

export const volatilityToken: Record<Volatility, Token> = {
  high: {
    label: "High volatility",
    badge: "bg-rose-500/10 text-rose-300 ring-1 ring-inset ring-rose-500/25",
    dot: "#f87171",
  },
  medium: {
    label: "Medium volatility",
    badge: "bg-amber-400/10 text-amber-300 ring-1 ring-inset ring-amber-400/25",
    dot: "#fbbf24",
  },
  low: {
    label: "Low volatility",
    badge: "bg-slate-400/10 text-slate-300 ring-1 ring-inset ring-slate-400/20",
    dot: "#94a3b8",
  },
};

/** Ordered lifecycle used to render progress affordances. */
export const STATUS_FLOW: ActionStatus[] = [
  "Drafted",
  "Awaiting Approval",
  "Approved",
  "Simulated Executed",
];
