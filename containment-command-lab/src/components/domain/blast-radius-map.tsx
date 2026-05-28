"use client";

import * as React from "react";
import {
  ReactFlow,
  Background,
  BackgroundVariant,
  Controls,
  Handle,
  Position,
  type Edge,
  type Node,
  type NodeProps,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import type { BlastGraph, GraphNode, Severity } from "@/lib/types";
import { severityToken } from "@/lib/status";
import { cn } from "@/lib/utils";

const kindLabel: Record<GraphNode["kind"], string> = {
  threat: "Threat",
  identity: "Identity",
  endpoint: "Endpoint",
  server: "Server",
  saas: "SaaS / Cloud",
  service: "Business Service",
};

/* ---- Custom node ---- */
type FlowNodeData = { node: GraphNode };

function ThreatNode({ data }: NodeProps) {
  const { node } = data as unknown as FlowNodeData;
  const t = severityToken[node.severity];
  return (
    <div
      className="w-[178px] rounded-lg border bg-ink-850/95 px-3 py-2.5 shadow-panel"
      style={{ borderColor: `${t.dot}55` }}
    >
      <Handle type="target" position={Position.Left} className="!h-2 !w-2 !border-0 !bg-slate-500" />
      <Handle type="source" position={Position.Right} className="!h-2 !w-2 !border-0 !bg-slate-500" />
      <div className="flex items-center gap-2">
        <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: t.dot }} />
        <span className="truncate font-display text-[13px] font-semibold text-slate-100">
          {node.label}
        </span>
      </div>
      {node.sublabel ? (
        <div className="mt-0.5 truncate text-[11px] text-slate-400">{node.sublabel}</div>
      ) : null}
      <div className="mt-1 text-[10px] uppercase tracking-[0.12em] text-slate-600">
        {kindLabel[node.kind]}
      </div>
    </div>
  );
}

const nodeTypes = { threat: ThreatNode };

/* Deterministic layered layout by node kind. */
function layout(nodes: GraphNode[]): Node[] {
  const lane: Record<GraphNode["kind"], number> = {
    threat: 0,
    saas: 1,
    identity: 2,
    endpoint: 3,
    server: 4,
    service: 5,
  };
  const counters: Record<number, number> = {};
  return nodes.map((n) => {
    const x = lane[n.kind] * 250;
    const idx = (counters[lane[n.kind]] = (counters[lane[n.kind]] ?? 0) + 1) - 1;
    const y = idx * 130 + (lane[n.kind] % 2) * 36;
    return {
      id: n.id,
      type: "threat",
      position: { x, y },
      data: { node: n },
      draggable: true,
    };
  });
}

export function BlastRadiusMap({ graph }: { graph: BlastGraph }) {
  const [failed, setFailed] = React.useState(false);

  const nodes = React.useMemo<Node[]>(() => layout(graph.nodes), [graph.nodes]);
  const edges = React.useMemo<Edge[]>(
    () =>
      graph.edges.map((e) => ({
        id: e.id,
        source: e.source,
        target: e.target,
        label: e.label,
        animated: !e.suspected,
        style: {
          stroke: e.suspected ? "rgba(251,191,36,0.6)" : "rgba(148,163,184,0.5)",
          strokeDasharray: e.suspected ? "5 4" : undefined,
        },
        labelStyle: { fill: "#94a3b8", fontSize: 10, fontFamily: "var(--font-mono)" },
        labelBgStyle: { fill: "#10151e", fillOpacity: 0.85 },
      })),
    [graph.edges],
  );

  if (failed) return <DependencyFallback graph={graph} />;

  return (
    <div className="h-[460px] w-full overflow-hidden rounded-xl border border-line bg-ink-900/40 bg-telemetry">
      <ErrorBoundary onError={() => setFailed(true)}>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          fitView
          fitViewOptions={{ padding: 0.18 }}
          proOptions={{ hideAttribution: true }}
          minZoom={0.4}
          maxZoom={1.5}
        >
          <Background variant={BackgroundVariant.Dots} gap={22} size={1} color="#1f2937" />
          <Controls showInteractive={false} />
        </ReactFlow>
      </ErrorBoundary>
    </div>
  );
}

/* ---- Static fallback dependency map (no React Flow) ---- */
export function DependencyFallback({ graph }: { graph: BlastGraph }) {
  const byId = Object.fromEntries(graph.nodes.map((n) => [n.id, n]));
  return (
    <div className="rounded-xl border border-line bg-ink-900/40 p-5">
      <div className="mb-3 text-[11px] uppercase tracking-[0.14em] text-slate-500">
        Dependency map (fallback view)
      </div>
      <ul className="space-y-2">
        {graph.edges.map((e) => {
          const s = byId[e.source];
          const t = byId[e.target];
          if (!s || !t) return null;
          return (
            <li
              key={e.id}
              className="flex flex-wrap items-center gap-2 rounded-lg border border-line bg-ink-850/50 px-3 py-2 text-sm"
            >
              <NodeChip severity={s.severity} label={s.label} />
              <span className="font-mono text-[11px] text-slate-500">
                {e.suspected ? "⇢" : "→"} {e.label ?? "linked to"}
              </span>
              <NodeChip severity={t.severity} label={t.label} />
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function NodeChip({ severity, label }: { severity: Severity; label: string }) {
  const t = severityToken[severity];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md border bg-ink-800/80 px-2 py-1 text-[12px] text-slate-200",
      )}
      style={{ borderColor: `${t.dot}44` }}
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: t.dot }} />
      {label}
    </span>
  );
}

/* ---- Minimal error boundary ---- */
class ErrorBoundary extends React.Component<
  { children: React.ReactNode; onError: () => void },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode; onError: () => void }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}
