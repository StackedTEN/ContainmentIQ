"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { demoIncident, getIncident } from "./mock-data";
import type {
  ActionStatus,
  ApprovalLevel,
  ContainmentDecision,
  ContainmentOption,
  Incident,
  LedgerEntry,
} from "./types";
import { chainHash, shortId } from "./utils";
import { runAgents } from "./agents";
import { canSimulateExecute } from "./agents/guardrail";
import type { AgentRun } from "./agents/types";

const ACTOR = "lab.operator"; // single simulated operator for the demo
const MAX_RUNS = 5; // keep recent agent runs only

interface LabState {
  incident: Incident;
  incidentId: string;
  decisions: ContainmentDecision[];
  ledger: LedgerEntry[];
  agentRuns: AgentRun[];

  draftOption: (option: ContainmentOption) => string;
  submitForApproval: (decisionId: string) => void;
  recordApproval: (
    decisionId: string,
    level: ApprovalLevel,
    decision: "approved" | "rejected",
    note?: string,
  ) => void;
  simulateExecute: (decisionId: string) => void;
  rollback: (decisionId: string) => void;
  runAgentAnalysis: () => string;
  selectIncident: (incidentId: string) => void;
  resetDemo: () => void;
}

function appendLedger(
  ledger: LedgerEntry[],
  entry: Omit<LedgerEntry, "id" | "seq" | "timestamp" | "hash" | "prevHash">,
): LedgerEntry[] {
  const prev = ledger[ledger.length - 1];
  const prevHash = prev ? prev.hash : "genesis0";
  const seq = ledger.length + 1;
  const timestamp = new Date().toISOString();
  const payload = `${seq}|${entry.actor}|${entry.action}|${entry.detail}|${entry.status ?? ""}`;
  const hash = chainHash(prevHash, payload);
  return [...ledger, { ...entry, id: shortId("led"), seq, timestamp, prevHash, hash }];
}

function openedLedger(incident: Incident): LedgerEntry[] {
  return appendLedger([], {
    actor: "system",
    action: "Incident opened",
    detail: `${incident.id} — ${incident.title}`,
    status: undefined,
  });
}

const initialLedger: LedgerEntry[] = openedLedger(demoIncident);

export const useLabStore = create<LabState>()(
  persist(
    (set, get) => ({
      incident: demoIncident,
      incidentId: demoIncident.id,
      decisions: [],
      ledger: initialLedger,
      agentRuns: [],

      draftOption: (option) => {
        const id = shortId("dec");
        const now = new Date().toISOString();
        const decision: ContainmentDecision = {
          id,
          optionId: option.id,
          tier: option.tier,
          title: option.title,
          status: "Drafted",
          createdAt: now,
          updatedAt: now,
          approvals: option.approvalRequired.map((level) => ({
            level,
            decision: "pending",
          })),
        };
        set((s) => ({
          decisions: [...s.decisions, decision],
          ledger: appendLedger(s.ledger, {
            actor: ACTOR,
            action: "Containment drafted",
            detail: `${option.title} routed for approval (${option.approvalRequired.length} approvers)`,
            status: "Drafted",
            tier: option.tier,
          }),
        }));
        return id;
      },

      submitForApproval: (decisionId) =>
        set((s) => {
          const dec = s.decisions.find((d) => d.id === decisionId);
          if (!dec || dec.status !== "Drafted") return s;
          return {
            decisions: s.decisions.map((d) =>
              d.id === decisionId
                ? { ...d, status: "Awaiting Approval" as ActionStatus, updatedAt: new Date().toISOString() }
                : d,
            ),
            ledger: appendLedger(s.ledger, {
              actor: ACTOR,
              action: "Submitted for approval",
              detail: `${dec.title} entered approval routing`,
              status: "Awaiting Approval",
              tier: dec.tier,
            }),
          };
        }),

      recordApproval: (decisionId, level, decision, note) =>
        set((s) => {
          const dec = s.decisions.find((d) => d.id === decisionId);
          if (!dec) return s;

          const approvals = dec.approvals.map((a) =>
            a.level === level
              ? {
                  ...a,
                  decision,
                  approver: `${level.toLowerCase().replace(/\s+/g, ".")}@lab`,
                  decidedAt: new Date().toISOString(),
                  note,
                }
              : a,
          );

          let status: ActionStatus = dec.status;
          if (decision === "rejected") status = "Rejected";
          else if (approvals.every((a) => a.decision === "approved")) status = "Approved";
          else status = "Awaiting Approval";

          return {
            decisions: s.decisions.map((d) =>
              d.id === decisionId
                ? { ...d, approvals, status, updatedAt: new Date().toISOString() }
                : d,
            ),
            ledger: appendLedger(s.ledger, {
              actor: `${level}`,
              action: decision === "approved" ? "Approval granted" : "Approval rejected",
              detail: `${level} ${decision} — ${dec.title}`,
              status,
              tier: dec.tier,
            }),
          };
        }),

      simulateExecute: (decisionId) =>
        set((s) => {
          const dec = s.decisions.find((d) => d.id === decisionId);
          if (!dec) return s;
          // Hard execution guardrail: refuse unless approval is complete.
          const guard = canSimulateExecute(dec);
          if (!guard.allowed) {
            return {
              ledger: appendLedger(s.ledger, {
                actor: "execution.guardrail",
                action: "Simulated execution blocked",
                detail: `${dec.title} — ${guard.reasons.join(" ")}`,
                status: dec.status,
                tier: dec.tier,
              }),
            };
          }
          const option = s.incident.options.find((o) => o.id === dec.optionId);
          let ledger = appendLedger(s.ledger, {
            actor: ACTOR,
            action: "Simulated execution started",
            detail: `${dec.title} — running simulated steps (no production systems modified)`,
            status: "Simulated Executed",
            tier: dec.tier,
          });
          option?.simulatedSteps.forEach((step) => {
            ledger = appendLedger(ledger, {
              actor: "containment.engine (sim)",
              action: "Simulated step",
              detail: step,
              tier: dec.tier,
            });
          });
          return {
            decisions: s.decisions.map((d) =>
              d.id === decisionId
                ? { ...d, status: "Simulated Executed" as ActionStatus, updatedAt: new Date().toISOString() }
                : d,
            ),
            ledger,
          };
        }),

      rollback: (decisionId) =>
        set((s) => {
          const dec = s.decisions.find((d) => d.id === decisionId);
          if (!dec || dec.status !== "Simulated Executed") return s;
          return {
            decisions: s.decisions.map((d) =>
              d.id === decisionId
                ? { ...d, status: "Rolled Back" as ActionStatus, updatedAt: new Date().toISOString() }
                : d,
            ),
            ledger: appendLedger(s.ledger, {
              actor: ACTOR,
              action: "Rollback (simulated)",
              detail: `${dec.title} reverted using its defined rollback plan`,
              status: "Rolled Back",
              tier: dec.tier,
            }),
          };
        }),

      runAgentAnalysis: () => {
        const run = runAgents(get().incident);
        set((s) => ({
          agentRuns: [run, ...s.agentRuns].slice(0, MAX_RUNS),
          ledger: appendLedger(s.ledger, {
            actor: "agent.orchestrator (advisory)",
            action: "Agentic analysis completed",
            detail:
              `${run.entries.length} agents · overall confidence ${run.overallConfidence}/100 · ` +
              `${run.warningCount} warnings · human review ${run.requiresHumanReview ? "required" : "not flagged"} (advisory only)`,
          }),
        }));
        return run.id;
      },

      selectIncident: (incidentId) => {
        const incident = getIncident(incidentId);
        set({
          incident,
          incidentId: incident.id,
          decisions: [],
          agentRuns: [],
          ledger: openedLedger(incident),
        });
      },

      resetDemo: () => {
        const incident = get().incident;
        set({
          decisions: [],
          agentRuns: [],
          ledger: openedLedger(incident),
        });
      },
    }),
    {
      name: "containment-command-lab.v0_1",
      // Persist workflow state + the chosen scenario id. The incident object
      // itself is static mock data, re-derived from incidentId on rehydrate.
      partialize: (s) => ({
        incidentId: s.incidentId,
        decisions: s.decisions,
        ledger: s.ledger,
        agentRuns: s.agentRuns,
      }),
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<LabState>;
        const id = p.incidentId ?? current.incidentId;
        return { ...current, ...p, incidentId: id, incident: getIncident(id) };
      },
    },
  ),
);
