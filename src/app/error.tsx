"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // In a real platform this would go to an observability sink; here it stays local.
    console.error("Containment Command Lab — unhandled error:", error);
  }, [error]);

  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <Card className="max-w-lg">
        <CardContent className="flex flex-col items-center gap-5 py-12 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-rose-500/10 ring-1 ring-inset ring-rose-500/25">
            <AlertTriangle className="h-5 w-5 text-rose-300" />
          </div>
          <div>
            <h1 className="font-display text-xl font-semibold tracking-tight text-slate-50">
              Something went wrong in the lab
            </h1>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-400">
              An unexpected error interrupted this view. Because everything here runs on local mock
              data, nothing was sent anywhere and no real system is affected. You can retry, or reset
              back to a clean workflow.
            </p>
            {error?.digest ? (
              <p className="mt-3 font-mono text-[11px] text-slate-600">ref: {error.digest}</p>
            ) : null}
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <Button onClick={() => reset()}>
              <RotateCcw className="h-4 w-4" />
              Try again
            </Button>
            <Link href="/">
              <Button variant="secondary">
                <Home className="h-4 w-4" />
                Back to overview
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
