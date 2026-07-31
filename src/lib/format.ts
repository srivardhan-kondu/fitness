import { SECTIONS, optionLabel, optionValue, type Field } from "./intake-schema";

/**
 * A submission's answers keyed by field id. Values are `unknown` because they
 * arrive from a JSON column; always render them through `displayValue`, which
 * coerces safely and resolves select options back to their labels.
 */
export type AnswerMap = Record<string, unknown>;

/** Turn a stored value back into what the client saw in the dropdown. */
export function displayValue(field: Field, raw: unknown): string {
  const v = raw == null ? "" : String(raw);
  if (v === "") return "";
  if (field.type === "select" && field.options) {
    const match = field.options.find((o) => optionValue(o) === v);
    if (match) return optionLabel(match);
  }
  if (field.type === "checkbox") return v === "Yes" ? "Yes" : "No";
  return v;
}

export function fullName(a: AnswerMap): string {
  const name = [a.firstName, a.lastName].filter(Boolean).join(" ").trim();
  return name || "New client";
}

/**
 * Plain-text rendering of a submission, grouped by section. Used for the
 * client's own downloadable copy and as the email's text/plain part.
 */
export function formatSummary(a: AnswerMap, submittedAt: Date = new Date()): string {
  const lines: string[] = [
    "FITNESS CHARII — CLIENT CONSULTATION",
    fullName(a),
    submittedAt.toLocaleString(),
    "",
  ];

  for (const section of SECTIONS) {
    const rows = section.fields
      .map((f) => [f.label, displayValue(f, a[f.id])] as const)
      .filter(([, v]) => v !== "");
    if (rows.length === 0) continue;

    lines.push(`— ${section.n}. ${section.title.toUpperCase()} —`);
    for (const [label, value] of rows) lines.push(`${label}: ${value}`);
    lines.push("");
  }

  return lines.join("\n").trimEnd();
}

/** Escape a value for a CSV cell. */
function csvCell(value: string): string {
  return /[",\n\r]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
}

export function toCsv(rows: readonly (readonly string[])[]): string {
  // BOM so Excel opens UTF-8 (name accents, ₹, ×) correctly.
  return "﻿" + rows.map((r) => r.map(csvCell).join(",")).join("\r\n");
}

export function formatDate(d: Date): string {
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

export function formatDateTime(d: Date): string {
  return d.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function relativeTime(d: Date, now: Date = new Date()): string {
  const seconds = Math.round((now.getTime() - d.getTime()) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  if (days < 30) return `${days}d ago`;
  return formatDate(d);
}
