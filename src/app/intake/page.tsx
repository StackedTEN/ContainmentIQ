"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowRight, CheckCircle2 } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { intakeSchema, SEVERITIES, type IntakeInput } from "@/lib/types";
import { cn } from "@/lib/utils";

const defaults: IntakeInput = {
  title: "Suspicious PowerShell on privileged finance endpoint",
  severity: "critical",
  detectionSource: "EDR + Identity risk detection",
  affectedIdentity: "P. Martin (Senior Payroll Administrator)",
  affectedEnvironment: "Finance (FIN-EP-204)",
  businessDeadlineHours: 6,
  summary:
    "Anomalous, encoded PowerShell executed on a finance endpoint under a privileged payroll user. Correlated with failed logins from an unusual geography, a suspicious mailbox forwarding rule, and possible lateral movement to the shared finance file server. Payroll processing is scheduled in ~6 hours.",
};

function Field({
  label,
  hint,
  error,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label className="flex items-center justify-between text-[12px] font-medium text-slate-300">
        {label}
        {hint ? <span className="text-[11px] font-normal text-slate-600">{hint}</span> : null}
      </label>
      {children}
      {error ? (
        <p className="flex items-center gap-1 text-[11px] text-rose-300">
          <AlertCircle className="h-3 w-3" />
          {error}
        </p>
      ) : null}
    </div>
  );
}

const inputClass =
  "w-full rounded-lg border border-line bg-ink-850/70 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-600 focus:border-signal-500/50 focus:outline-none focus:ring-1 focus:ring-signal-500/40";

export default function IntakePage() {
  const router = useRouter();
  const [form, setForm] = React.useState<IntakeInput>(defaults);
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [valid, setValid] = React.useState(false);

  function update<K extends keyof IntakeInput>(key: K, value: IntakeInput[K]) {
    setForm((f) => ({ ...f, [key]: value }));
    setValid(false);
  }

  function validate() {
    const result = intakeSchema.safeParse(form);
    if (!result.success) {
      const next: Record<string, string> = {};
      for (const issue of result.error.issues) {
        next[issue.path[0] as string] = issue.message;
      }
      setErrors(next);
      setValid(false);
      return false;
    }
    setErrors({});
    setValid(true);
    return true;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Step 1"
        title="Incident Intake"
        description="Capture the initiating signal and business context. This demo is pre-populated with the reference scenario; validation is enforced with Zod. Submitting loads the incident into the Commander dashboard."
      />

      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Incident details</CardTitle>
            <CardDescription>All fields validated client-side. Mock data only.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Field label="Incident title" error={errors.title}>
              <input
                className={inputClass}
                value={form.title}
                onChange={(e) => update("title", e.target.value)}
              />
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Severity" error={errors.severity}>
                <select
                  className={cn(inputClass, "capitalize")}
                  value={form.severity}
                  onChange={(e) => update("severity", e.target.value as IntakeInput["severity"])}
                >
                  {SEVERITIES.map((s) => (
                    <option key={s} value={s} className="bg-ink-850 capitalize">
                      {s}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Detection source" error={errors.detectionSource}>
                <input
                  className={inputClass}
                  value={form.detectionSource}
                  onChange={(e) => update("detectionSource", e.target.value)}
                />
              </Field>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Primary affected identity" error={errors.affectedIdentity}>
                <input
                  className={inputClass}
                  value={form.affectedIdentity}
                  onChange={(e) => update("affectedIdentity", e.target.value)}
                />
              </Field>
              <Field label="Affected environment" error={errors.affectedEnvironment}>
                <input
                  className={inputClass}
                  value={form.affectedEnvironment}
                  onChange={(e) => update("affectedEnvironment", e.target.value)}
                />
              </Field>
            </div>

            <Field
              label="Business deadline (hours)"
              hint="e.g. payroll window"
              error={errors.businessDeadlineHours}
            >
              <input
                type="number"
                className={inputClass}
                value={form.businessDeadlineHours}
                onChange={(e) => update("businessDeadlineHours", Number(e.target.value))}
              />
            </Field>

            <Field label="Summary" error={errors.summary}>
              <textarea
                rows={4}
                className={cn(inputClass, "resize-none leading-relaxed")}
                value={form.summary}
                onChange={(e) => update("summary", e.target.value)}
              />
            </Field>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button
                onClick={() => {
                  if (validate()) router.push("/commander");
                }}
              >
                Validate &amp; open Commander
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button variant="ghost" onClick={() => validate()}>
                Validate only
              </Button>
              {valid ? (
                <span className="inline-flex items-center gap-1.5 text-[12px] text-emerald-300">
                  <CheckCircle2 className="h-4 w-4" />
                  Schema valid
                </span>
              ) : null}
            </div>
          </CardContent>
        </Card>

        <Card className="self-start">
          <CardHeader>
            <CardTitle>Reference scenario</CardTitle>
            <CardDescription>
              The lab ships with one fully-modelled incident so every downstream screen is populated.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-slate-400">
            <p className="leading-relaxed">
              A privileged payroll user&apos;s finance endpoint shows anomalous PowerShell, while the
              identity provider logs failed sign-ins from an unusual geography followed by a success.
            </p>
            <p className="leading-relaxed">
              A new mailbox rule forwards payment threads externally, and an SMB session suggests
              lateral movement to the shared finance file server.
            </p>
            <p className="leading-relaxed">
              <span className="text-amber-300">Payroll runs in ~6 hours</span> — the central tension
              between contain-fast and keep-the-business-running.
            </p>
            <div className="rounded-lg border border-line bg-ink-850/50 p-3 text-xs text-slate-500">
              Editing this form is illustrative in v0.1 — downstream screens always use the modelled
              reference incident.
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
