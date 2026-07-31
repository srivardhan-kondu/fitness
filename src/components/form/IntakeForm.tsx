"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AGREEMENT_TEXT,
  ALL_FIELDS,
  SECTIONS,
  intakeSchema,
  type Field,
} from "@/lib/intake-schema";
import { formatSummary } from "@/lib/format";
import { INSTAGRAM_URL } from "@/lib/site-content";
import { FormField } from "./FormField";

type Values = Record<string, string>;
type Errors = Record<string, string>;
type Status = "idle" | "sending" | "done";

const DRAFT_KEY = "fc_intake_draft";

const emptyValues = (): Values => Object.fromEntries(ALL_FIELDS.map((f) => [f.id, ""]));

function isFilled(f: Field, v: string): boolean {
  return f.type === "checkbox" ? v === "Yes" : v.trim() !== "";
}

export function IntakeForm() {
  const [values, setValues] = useState<Values>(emptyValues);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [submitError, setSubmitError] = useState("");
  const [summary, setSummary] = useState("");
  const [copied, setCopied] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  const draftLoaded = useRef(false);

  /* --- draft persistence: a 10-section form is too long to lose to a tab --- */

  useEffect(() => {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (raw) {
        const saved = JSON.parse(raw) as Values;
        setValues((v) => ({ ...v, ...saved }));
      }
    } catch {
      /* corrupted or unavailable storage is not worth surfacing */
    }
    draftLoaded.current = true;
  }, []);

  useEffect(() => {
    if (!draftLoaded.current || status === "done") return;
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(values));
    } catch {
      /* private mode / quota — the form still works, it just won't persist */
    }
  }, [values, status]);

  const progress = useMemo(() => {
    const done = ALL_FIELDS.filter((f) => isFilled(f, values[f.id] ?? "")).length;
    return Math.round((done / ALL_FIELDS.length) * 100);
  }, [values]);

  const onChange = useCallback((id: string, value: string) => {
    setValues((v) => ({ ...v, [id]: value }));
    setErrors((e) => (e[id] ? { ...e, [id]: "" } : e));
  }, []);

  const validate = useCallback((): Errors => {
    const next: Errors = {};

    // Empty-but-required reads better as "Required" than whatever the type
    // rule would say (a blank number field coerces to 0, for instance).
    for (const f of ALL_FIELDS) {
      if (f.required && !isFilled(f, values[f.id] ?? "")) {
        next[f.id] = f.type === "checkbox" ? "Please accept to continue" : "Required";
      }
    }

    const parsed = intakeSchema.safeParse({ ...values, hp: honeypot });
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "");
        if (key && !next[key]) next[key] = issue.message;
      }
    }
    return next;
  }, [values, honeypot]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError("");

    const found = validate();
    if (Object.keys(found).length > 0) {
      setErrors(found);
      const firstId = ALL_FIELDS.find((f) => found[f.id])?.id;
      if (firstId) {
        const el = formRef.current?.querySelector<HTMLElement>(`#f-${firstId}`);
        el?.focus();
        el?.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      return;
    }

    setErrors({});
    setStatus("sending");

    try {
      const res = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, hp: honeypot }),
      });

      const body = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        fieldErrors?: Errors;
      };

      if (!res.ok || !body.ok) {
        if (body.fieldErrors && Object.keys(body.fieldErrors).length > 0) {
          setErrors(body.fieldErrors);
          setStatus("idle");
          setSubmitError("Some answers need fixing — see the highlighted fields.");
          return;
        }
        setStatus("idle");
        setSubmitError(
          body.error ??
            "We couldn't submit the form just now. Please try again, or download your answers below and send them on Instagram.",
        );
        return;
      }

      setSummary(formatSummary(values));
      setStatus("done");
      try {
        localStorage.removeItem(DRAFT_KEY);
      } catch {
        /* nothing to clean up */
      }
      document.getElementById("form")?.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch {
      setStatus("idle");
      setSubmitError(
        "Couldn't reach the server. Check your connection and try again — your answers are still here.",
      );
    }
  };

  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const onDownload = () => {
    const blob = new Blob([summary], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "fitness-charii-consultation.txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  };

  const onReset = () => {
    setValues(emptyValues());
    setErrors({});
    setSummary("");
    setCopied(false);
    setStatus("idle");
    setSubmitError("");
  };

  /* ------------------------------------------------------------- success -- */

  if (status === "done") {
    return (
      <div
        className="stack"
        style={{
          border: "1px solid rgba(227,178,60,.45)",
          background: "linear-gradient(150deg,rgba(227,178,60,.1),rgba(7,7,6,0) 60%),var(--surface-2)",
          padding: "clamp(24px,4vw,40px)",
          gap: 20,
        }}
      >
        <div style={{ fontSize: 11, letterSpacing: "2.6px", textTransform: "uppercase", color: "var(--gold)", fontWeight: 600 }}>
          Received
        </div>
        <h3 className="display" style={{ fontSize: "clamp(26px,3.4vw,42px)", lineHeight: 1.05 }}>
          Thanks — your consultation is in.
        </h3>
        <p style={{ margin: 0, maxWidth: "60ch", fontSize: 15, lineHeight: 1.7, color: "var(--text-70)" }}>
          Your consultation reached the coach. Here&apos;s your own copy — expect a reply on Instagram within 24 hours.
        </p>
        <textarea
          readOnly
          rows={10}
          value={summary}
          aria-label="Your submitted answers"
          className="input"
          style={{ fontFamily: "ui-monospace,Menlo,monospace", fontSize: 12.5, lineHeight: 1.6, color: "rgba(242,239,233,.8)" }}
        />
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
          <button type="button" onClick={onCopy} className="btn btn--gold btn--sm" style={{ minHeight: 50, padding: "0 24px" }}>
            {copied ? "Copied ✓" : "Copy my answers"}
          </button>
          <button type="button" onClick={onDownload} className="btn btn--ghost btn--sm" style={{ minHeight: 50, padding: "0 24px" }}>
            Download a copy
          </button>
          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn--goldline btn--sm"
            style={{ minHeight: 50, padding: "0 24px" }}
          >
            Message me on Instagram
          </a>
          <button type="button" onClick={onReset} className="btn btn--quiet btn--sm" style={{ minHeight: 50 }}>
            Fill again
          </button>
        </div>
      </div>
    );
  }

  /* ---------------------------------------------------------------- form -- */

  const sending = status === "sending";

  return (
    <>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 16,
          alignItems: "center",
          justifyContent: "space-between",
          padding: "16px 20px",
          border: "1px solid var(--line-gold)",
          background: "linear-gradient(120deg,rgba(227,178,60,.1),rgba(7,7,6,0) 70%)",
        }}
      >
        <div style={{ fontSize: 11, letterSpacing: "2.4px", textTransform: "uppercase", color: "var(--gold)", fontWeight: 600 }}>
          Consultation form · {SECTIONS.length} sections
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12, flex: 1, minWidth: 200, maxWidth: 420 }}>
          <div
            role="progressbar"
            aria-valuenow={progress}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Form completion"
            style={{ flex: 1, height: 5, background: "rgba(242,239,233,.12)", overflow: "hidden" }}
          >
            <div style={{ height: "100%", background: "var(--gold)", transition: "width .3s ease", width: `${progress}%` }} />
          </div>
          <div style={{ fontSize: 12, letterSpacing: "1.4px", color: "rgba(242,239,233,.65)", minWidth: 74, textAlign: "right" }}>
            {progress}% filled
          </div>
        </div>
      </div>

      <form ref={formRef} onSubmit={onSubmit} noValidate className="stack" style={{ gap: "clamp(14px,2vw,22px)" }}>
        {/* Honeypot — hidden from people, irresistible to naive bots. */}
        <div aria-hidden="true" style={{ position: "absolute", left: "-9999px", opacity: 0 }}>
          <label htmlFor="fc-website">Website</label>
          <input
            id="fc-website"
            name="hp"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
          />
        </div>

        {SECTIONS.map((section) => (
          <fieldset key={section.id} className={section.accent ? "fieldset fieldset--accent" : "fieldset"}>
            <legend className="legend">
              <span className="legend__n">{section.n}</span>
              <span className="legend__title">{section.title}</span>
            </legend>

            {section.accent && (
              <p style={{ margin: 0, maxWidth: "70ch", fontSize: 14.5, lineHeight: 1.7, color: "var(--text-70)" }}>
                {AGREEMENT_TEXT}
              </p>
            )}

            <div className="grid-auto" style={{ ["--min-col" as string]: `${section.minCol ?? 230}px` }}>
              {section.fields.map((f) => (
                <FormField key={f.id} field={f} value={values[f.id] ?? ""} error={errors[f.id]} onChange={onChange} />
              ))}
            </div>

            {section.note && <p className="meta" style={{ margin: 0 }}>{section.note}</p>}
          </fieldset>
        ))}

        {submitError && (
          <div className="notice notice--error" role="alert">
            {submitError}
          </div>
        )}

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 16,
            alignItems: "center",
            justifyContent: "space-between",
            padding: 20,
            border: "1px solid var(--line)",
            background: "var(--surface-2)",
          }}
        >
          <p className="meta" style={{ margin: 0, maxWidth: "44ch" }}>
            Your answers go straight to the coach, and you get a copy you can keep. Health details are used only to
            build your plan — nothing is shared.
          </p>
          <button type="submit" className="btn btn--gold" disabled={sending} style={{ minHeight: 54, padding: "0 34px" }}>
            {sending && <span className="spinner" aria-hidden="true" />}
            {sending ? "Sending…" : "Submit consultation"}
          </button>
        </div>
      </form>
    </>
  );
}
