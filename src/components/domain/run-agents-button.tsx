"use client";

import * as React from "react";
import { Bot, Loader2 } from "lucide-react";
import { Button, type ButtonProps } from "@/components/ui/button";
import { useLabStore } from "@/lib/store";

export function RunAgentsButton({
  label = "Run Agentic Analysis",
  ...props
}: { label?: string } & ButtonProps) {
  const runAgentAnalysis = useLabStore((s) => s.runAgentAnalysis);
  const [running, setRunning] = React.useState(false);

  const onClick = () => {
    setRunning(true);
    // Brief delay so the simulated "analysis" reads as work, then run (sync).
    window.setTimeout(() => {
      runAgentAnalysis();
      setRunning(false);
    }, 450);
  };

  return (
    <Button onClick={onClick} disabled={running} {...props}>
      {running ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin" />
          Running agents…
        </>
      ) : (
        <>
          <Bot className="h-4 w-4" />
          {label}
        </>
      )}
    </Button>
  );
}
