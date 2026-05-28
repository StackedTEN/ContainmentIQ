import type {
  Asset,
  BlastGraph,
  BusinessService,
  ContainmentOption,
  EvidenceItem,
  Identity,
  Incident,
  TriageBuckets,
} from "./types";
import { seedIncidents } from "./seed-incidents";

/* Anchor times relative to "now" so the payroll countdown stays live. */
const NOW = Date.now();
const DETECTED_AT = new Date(NOW - 38 * 60 * 1000).toISOString(); // 38 min ago
const PAYROLL_DEADLINE = new Date(NOW + 6 * 60 * 60 * 1000).toISOString(); // +6h

const identities: Identity[] = [
  {
    id: "idn-pmartin",
    name: "P. Martin",
    role: "Senior Payroll Administrator",
    privileges: ["Payroll write", "Payment initiation", "Finance file server"],
    mfa: true,
    risk: "critical",
    signal: "Suspicious PowerShell spawned under this session; failed logins from new geo.",
  },
  {
    id: "idn-svc-finbatch",
    name: "svc-finbatch",
    role: "Finance batch service account",
    privileges: ["Scheduled payroll jobs", "File server read/write"],
    mfa: false,
    risk: "high",
    signal: "Non-interactive account; potential target for privilege reuse.",
  },
  {
    id: "idn-jlowe",
    name: "J. Lowe",
    role: "Finance Manager (delegate)",
    privileges: ["Payment approval", "Mailbox delegate access"],
    mfa: true,
    risk: "medium",
    signal: "Delegate on the affected mailbox; forwarding rule references this inbox.",
  },
];

const assets: Asset[] = [
  {
    id: "ast-fin-ep-204",
    name: "FIN-EP-204",
    kind: "endpoint",
    environment: "finance",
    criticality: "critical",
    signal: "Origin of anomalous PowerShell; encoded command + outbound beacon attempt.",
  },
  {
    id: "ast-fin-fs-01",
    name: "FIN-FS-01",
    kind: "server",
    environment: "shared",
    criticality: "high",
    signal: "Shared finance file server; SMB session from FIN-EP-204 in last 20 min.",
  },
  {
    id: "ast-m365-mbx",
    name: "M365 Mailbox (P. Martin)",
    kind: "saas",
    environment: "cloud",
    criticality: "high",
    signal: "New inbox rule auto-forwarding payment threads to external address.",
  },
  {
    id: "ast-idp-entra",
    name: "Identity Provider",
    kind: "identity-provider",
    environment: "cloud",
    criticality: "high",
    signal: "Failed logins from unusual geography, then one success for P. Martin.",
  },
  {
    id: "ast-pay-gw",
    name: "Payment Gateway",
    kind: "saas",
    environment: "finance",
    criticality: "critical",
    signal: "No confirmed access yet; reachable from the compromised identity.",
  },
];

const services: BusinessService[] = [
  {
    id: "svc-payroll",
    name: "Payroll Processing",
    owner: "Head of Payroll",
    sla: "Run completes by 18:00; salaries settle next business day",
    dependsOn: ["ast-fin-ep-204", "ast-fin-fs-01", "idn-svc-finbatch"],
    risk: "critical",
  },
  {
    id: "svc-payments",
    name: "Outbound Payments",
    owner: "Treasury",
    sla: "Same-day payment cutoff 15:00",
    dependsOn: ["ast-pay-gw", "ast-m365-mbx"],
    risk: "high",
  },
  {
    id: "svc-finreport",
    name: "Finance Reporting",
    owner: "Controller",
    sla: "Month-end close in progress",
    dependsOn: ["ast-fin-fs-01"],
    risk: "medium",
  },
];

const evidence: EvidenceItem[] = [
  {
    id: "ev-mem",
    label: "Volatile memory capture — FIN-EP-204",
    source: "Endpoint",
    volatility: "high",
    preserveBeforeContainment: true,
    note: "Capture before isolation/power actions; holds in-memory payload + injected handles.",
  },
  {
    id: "ev-ps-logs",
    label: "PowerShell + Script Block logs",
    source: "Endpoint / SIEM",
    volatility: "medium",
    preserveBeforeContainment: true,
    note: "Decoded command line and module-load history; export before any reimage.",
  },
  {
    id: "ev-mbx-rules",
    label: "Mailbox audit + forwarding rule history",
    source: "M365",
    volatility: "medium",
    preserveBeforeContainment: true,
    note: "Snapshot rules and audit log before disabling the rule, to retain attribution.",
  },
  {
    id: "ev-signin",
    label: "Identity sign-in + risk detections",
    source: "Identity Provider",
    volatility: "low",
    preserveBeforeContainment: false,
    note: "Retained centrally; export at convenience for the timeline.",
  },
  {
    id: "ev-smb",
    label: "File server SMB session + access logs",
    source: "FIN-FS-01",
    volatility: "medium",
    preserveBeforeContainment: true,
    note: "Confirms or refutes lateral movement; preserve before session teardown.",
  },
];

const triage: TriageBuckets = {
  knownFacts: [
    "Anomalous, encoded PowerShell executed on FIN-EP-204 under P. Martin's session.",
    "Identity provider shows failed logins from an unusual geography, then one success.",
    "A new mailbox rule auto-forwards payment-related threads to an external address.",
    "An SMB session opened from FIN-EP-204 to the shared finance file server (FIN-FS-01).",
    "P. Martin holds privileged access to payroll and payment-initiation systems.",
  ],
  assumptions: [
    "The PowerShell activity is attacker-driven rather than sanctioned admin tooling.",
    "The forwarding rule was created by the threat actor, not the user.",
    "Credentials for P. Martin should be treated as compromised until proven otherwise.",
  ],
  unknowns: [
    "Whether the payment gateway has actually been accessed or only is reachable.",
    "Whether lateral movement to FIN-FS-01 resulted in data staging or exfiltration.",
    "Whether the batch service account (svc-finbatch) has been reused.",
    "The full scope of mailbox data already forwarded externally.",
  ],
};

const containmentOptions: ContainmentOption[] = [
  {
    id: "opt-minimal",
    tier: "minimal",
    title: "Minimal Containment",
    description:
      "Lowest-disruption posture: increase monitoring and revoke the active session without isolating the endpoint or breaking the payroll path.",
    recommendedActions: [
      "Revoke P. Martin's active sessions and force re-authentication.",
      "Disable the suspicious mailbox forwarding rule (after snapshotting it).",
      "Raise endpoint + identity alerting to high-fidelity watch.",
    ],
    securityBenefit: "Cuts the live session and the exfil channel with minimal collateral.",
    businessImpact: "Negligible — payroll and payments remain available.",
    evidenceImpact: "Low — preserves most volatile artifacts in place.",
    recoveryImpact: "Trivial — session/token changes only.",
    approvalRequired: ["IR Lead", "Incident Commander"],
    rollbackPlan: "Re-enable accounts/rules from snapshot; clear elevated alerting.",
    confidence: 58,
    riskOfDelay: 42,
    simulatedSteps: [
      "[SIMULATED] Revoke sessions for idn-pmartin",
      "[SIMULATED] Disable mailbox rule rule-fwd-ext-9a1",
      "[SIMULATED] Apply high-fidelity watch profile to FIN-EP-204",
    ],
  },
  {
    id: "opt-targeted",
    tier: "targeted",
    title: "Targeted Containment",
    description:
      "Surgically isolate the compromised endpoint and identity while explicitly protecting the payroll processing path.",
    recommendedActions: [
      "Network-isolate FIN-EP-204 (management channel retained) after memory capture.",
      "Disable P. Martin's account; rotate credentials and revoke tokens.",
      "Disable the mailbox forwarding rule and quarantine the inbox rule set.",
      "Pin svc-finbatch under monitoring so payroll batch can still run.",
    ],
    securityBenefit: "Removes the most probable propagation routes while preserving payroll.",
    businessImpact: "Moderate — P. Martin offline; payroll path deliberately kept intact.",
    evidenceImpact: "Low/Moderate — memory + logs captured before isolation.",
    recoveryImpact: "Moderate — credential reset and endpoint review required.",
    approvalRequired: ["IR Lead", "Incident Commander", "Business Owner"],
    rollbackPlan:
      "Re-enable account post-investigation; remove isolation; restore delegated access.",
    confidence: 84,
    riskOfDelay: 71,
    simulatedSteps: [
      "[SIMULATED] Capture volatile memory from FIN-EP-204",
      "[SIMULATED] Network-isolate FIN-EP-204 (retain mgmt channel)",
      "[SIMULATED] Disable + rotate credentials for idn-pmartin",
      "[SIMULATED] Quarantine mailbox rule set; preserve audit log",
    ],
  },
  {
    id: "opt-aggressive",
    tier: "aggressive",
    title: "Aggressive Containment",
    description:
      "Maximal blast-radius reduction: broad isolation across finance assets and a freeze on the payment path, accepting business disruption.",
    recommendedActions: [
      "Isolate FIN-EP-204 and FIN-FS-01; sever SMB sessions.",
      "Disable P. Martin and svc-finbatch; suspend payment-initiation entitlements.",
      "Temporarily freeze the payment gateway path pending verification.",
      "Force org-wide reauthentication for the finance group.",
    ],
    securityBenefit: "Greatest reduction in spread and fraud risk across finance.",
    businessImpact: "High — payroll run at risk; payments frozen; finance group disrupted.",
    evidenceImpact: "Moderate — fast teardown risks losing some volatile artifacts.",
    recoveryImpact: "High — multi-system restoration and revalidation needed.",
    approvalRequired: [
      "IR Lead",
      "Incident Commander",
      "CISO",
      "Business Owner",
      "Legal",
      "Executive",
    ],
    rollbackPlan:
      "Staged restoration with payroll prioritized; lift payment freeze after gateway review.",
    confidence: 47,
    riskOfDelay: 35,
    simulatedSteps: [
      "[SIMULATED] Isolate FIN-EP-204 and FIN-FS-01",
      "[SIMULATED] Suspend payment-initiation entitlements",
      "[SIMULATED] Freeze payment gateway path",
      "[SIMULATED] Force finance-group reauthentication",
    ],
  },
  {
    id: "opt-staged",
    tier: "staged",
    title: "Staged Containment",
    description:
      "Time-boxed phased plan: contain the identity and endpoint now, verify lateral movement, then decide whether to escalate before the payroll window.",
    recommendedActions: [
      "Stage 1 (now): revoke sessions, disable mailbox rule, capture endpoint memory.",
      "Stage 2 (+30m): isolate FIN-EP-204; confirm/deny FIN-FS-01 compromise.",
      "Stage 3 (decision gate): escalate to aggressive only if payment access is confirmed.",
      "Hold payroll go/no-go review at T-2h with Business Owner.",
    ],
    securityBenefit: "Balances containment with evidence quality and payroll continuity.",
    businessImpact: "Low→Moderate, scaling only if the threat is confirmed to spread.",
    evidenceImpact: "Low — sequencing protects volatile artifacts at each stage.",
    recoveryImpact: "Moderate — scoped to whichever stages are actually triggered.",
    approvalRequired: ["IR Lead", "Incident Commander", "Business Owner"],
    rollbackPlan: "Each stage is independently reversible from its pre-stage snapshot.",
    confidence: 79,
    riskOfDelay: 55,
    simulatedSteps: [
      "[SIMULATED] Stage 1 — revoke sessions + disable mailbox rule + memory capture",
      "[SIMULATED] Stage 2 — isolate FIN-EP-204; pull FIN-FS-01 session logs",
      "[SIMULATED] Decision gate — evaluate payment-gateway access evidence",
    ],
  },
];

const graph: BlastGraph = {
  nodes: [
    { id: "n-threat", label: "Unusual Geo Sign-in", sublabel: "Initial access", kind: "threat", severity: "critical" },
    { id: "n-idp", label: "Identity Provider", sublabel: "Failed → success", kind: "saas", severity: "high" },
    { id: "n-pmartin", label: "P. Martin", sublabel: "Privileged identity", kind: "identity", severity: "critical" },
    { id: "n-ep204", label: "FIN-EP-204", sublabel: "Anomalous PowerShell", kind: "endpoint", severity: "critical" },
    { id: "n-mbx", label: "M365 Mailbox", sublabel: "Forwarding rule", kind: "saas", severity: "high" },
    { id: "n-fs01", label: "FIN-FS-01", sublabel: "Shared file server", kind: "server", severity: "high" },
    { id: "n-payroll", label: "Payroll Processing", sublabel: "Run in ~6h", kind: "service", severity: "critical" },
    { id: "n-paygw", label: "Payment Gateway", sublabel: "Reachable, unconfirmed", kind: "saas", severity: "critical" },
  ],
  edges: [
    { id: "e1", source: "n-threat", target: "n-idp", label: "auth attempts" },
    { id: "e2", source: "n-idp", target: "n-pmartin", label: "compromised" },
    { id: "e3", source: "n-pmartin", target: "n-ep204", label: "session" },
    { id: "e4", source: "n-ep204", target: "n-mbx", label: "rule created" },
    { id: "e5", source: "n-ep204", target: "n-fs01", label: "SMB (suspected)", suspected: true },
    { id: "e6", source: "n-fs01", target: "n-payroll", label: "depends on" },
    { id: "e7", source: "n-pmartin", target: "n-paygw", label: "reachable", suspected: true },
    { id: "e8", source: "n-ep204", target: "n-payroll", label: "batch host" },
  ],
};

export const demoIncident: Incident = {
  id: "INC-2041",
  scenario: "finance-endpoint",
  scenarioLabel: "Finance endpoint compromise",
  title: "Suspicious PowerShell on privileged finance endpoint",
  severity: "critical",
  detectedAt: DETECTED_AT,
  businessClock: {
    label: "Payroll run",
    at: PAYROLL_DEADLINE,
    note: "Run completes by 18:00; salaries settle next business day.",
  },
  summary:
    "Anomalous PowerShell on a finance endpoint owned by a user with privileged access to payroll " +
    "and payment systems. Correlated with failed logins from an unusual geography, a suspicious " +
    "mailbox forwarding rule, and possible lateral movement to a shared finance file server. " +
    "Payroll processing is scheduled in approximately six hours.",
  triage,
  identities,
  assets,
  services,
  evidence,
  options: containmentOptions,
  graph,
};

/* ------------------------------------------------------------------ */
/* Scenario registry                                                   */
/* ------------------------------------------------------------------ */

/** All seed incidents available in the scenario picker. */
export const INCIDENTS: Incident[] = [demoIncident, ...seedIncidents];

/** Look up an incident by its id; falls back to the default demo incident. */
export function getIncident(id: string): Incident {
  return INCIDENTS.find((i) => i.id === id) ?? demoIncident;
}
