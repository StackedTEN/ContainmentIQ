import Link from "next/link";
import { Compass, Home, LayoutDashboard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <Card className="max-w-lg">
        <CardContent className="flex flex-col items-center gap-5 py-12 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-signal-500/10 ring-1 ring-inset ring-signal-500/25">
            <Compass className="h-5 w-5 text-signal-300" />
          </div>
          <div>
            <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-slate-500">
              404 · off the map
            </div>
            <h1 className="mt-1.5 font-display text-xl font-semibold tracking-tight text-slate-50">
              This route isn&apos;t part of the workflow
            </h1>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-400">
              The page you were looking for isn&apos;t in the Containment Command Lab. Head back to the
              overview or jump straight into the Commander console.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <Link href="/">
              <Button>
                <Home className="h-4 w-4" />
                Overview
              </Button>
            </Link>
            <Link href="/commander">
              <Button variant="secondary">
                <LayoutDashboard className="h-4 w-4" />
                Commander
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
