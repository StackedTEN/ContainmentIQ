import { Badge } from "@/components/ui/badge";
import {
  approvalToken,
  severityToken,
  statusToken,
  volatilityToken,
} from "@/lib/status";
import type {
  ActionStatus,
  ApprovalDecision,
  Severity,
  Volatility,
} from "@/lib/types";

export function SeverityBadge({ severity }: { severity: Severity }) {
  const t = severityToken[severity];
  return <Badge dot={t.dot} className={t.badge}>{t.label}</Badge>;
}

export function StatusBadge({ status }: { status: ActionStatus }) {
  const t = statusToken[status];
  return <Badge dot={t.dot} className={t.badge}>{t.label}</Badge>;
}

export function ApprovalBadge({ decision }: { decision: ApprovalDecision }) {
  const t = approvalToken[decision];
  return <Badge dot={t.dot} className={t.badge}>{t.label}</Badge>;
}

export function VolatilityBadge({ volatility }: { volatility: Volatility }) {
  const t = volatilityToken[volatility];
  return <Badge dot={t.dot} className={t.badge}>{t.label}</Badge>;
}
