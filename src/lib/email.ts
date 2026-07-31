import { Resend } from "resend";
import { SECTIONS } from "./intake-schema";
import { displayValue, formatSummary, fullName, type AnswerMap } from "./format";

const GOLD = "#e3b23c";
const INK = "#0a0a09";
const CREAM = "#f2efe9";

function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Table-based, inline-styled HTML — the only layout Gmail, Outlook and the
 * iOS Mail app all render the same way. Dark surface to match the brand.
 */
function renderHtml(answers: AnswerMap, leadId: string, submittedAt: Date): string {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "";
  const dashboardUrl = siteUrl ? `${siteUrl.replace(/\/$/, "")}/admin/leads/${leadId}` : "";

  const priority: Array<[string, string]> = [
    ["Goal", String(answers.primaryGoal ?? "—")],
    ["Commitment", answers.commitmentLevel ? `${answers.commitmentLevel}/10` : "—"],
    ["Training level", String(answers.trainingLevel ?? "—")],
    ["Gym access", String(answers.gymAccess ?? "—")],
    ["Injuries", String(answers.currentPainOrInjuries || "None reported")],
    ["Conditions", String(answers.medicalConditions || "None reported")],
    ["Contact via", String(answers.preferredContact ?? "—")],
  ];

  const priorityRows = priority
    .map(
      ([k, v]) => `
        <tr>
          <td style="padding:6px 14px 6px 0;font-size:11px;letter-spacing:1.4px;text-transform:uppercase;color:rgba(242,239,233,.5);white-space:nowrap;vertical-align:top">${esc(k)}</td>
          <td style="padding:6px 0;font-size:14px;color:${CREAM};vertical-align:top">${esc(v)}</td>
        </tr>`,
    )
    .join("");

  const sectionBlocks = SECTIONS.map((section) => {
    const rows = section.fields
      .map((f) => [f.label, displayValue(f, answers[f.id])] as const)
      .filter(([, v]) => v !== "");
    if (rows.length === 0) return "";

    const body = rows
      .map(
        ([label, value]) => `
          <tr>
            <td style="padding:7px 16px 7px 0;font-size:11px;letter-spacing:1.2px;text-transform:uppercase;color:rgba(242,239,233,.45);white-space:nowrap;vertical-align:top;width:38%">${esc(label)}</td>
            <td style="padding:7px 0;font-size:14px;line-height:1.55;color:${CREAM};vertical-align:top">${esc(value)}</td>
          </tr>`,
      )
      .join("");

    return `
      <tr><td style="padding:26px 0 8px">
        <span style="font-family:Georgia,serif;font-size:12px;letter-spacing:2px;text-transform:uppercase;color:${GOLD}">${section.n} · ${esc(section.title)}</span>
      </td></tr>
      <tr><td style="border-top:1px solid rgba(242,239,233,.14);padding-top:6px">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${body}</table>
      </td></tr>`;
  }).join("");

  const name = fullName(answers);

  return `<!doctype html>
<html><body style="margin:0;padding:0;background:#070706">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#070706;padding:24px 12px">
    <tr><td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:640px;background:${INK};border:1px solid rgba(227,178,60,.28)">

        <tr><td style="padding:24px 28px;border-bottom:1px solid rgba(227,178,60,.28)">
          <div style="font-size:11px;letter-spacing:3px;text-transform:uppercase;color:${GOLD};font-weight:bold">New coaching application</div>
          <div style="font-family:Georgia,serif;font-size:26px;color:${CREAM};padding-top:8px">${esc(name)}</div>
          <div style="font-size:12px;color:rgba(242,239,233,.5);padding-top:6px">${esc(submittedAt.toLocaleString("en-GB"))}</div>
        </td></tr>

        <tr><td style="padding:20px 28px;background:rgba(227,178,60,.06)">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${priorityRows}</table>
        </td></tr>

        <tr><td style="padding:18px 28px">
          <table role="presentation" cellpadding="0" cellspacing="0">
            <tr>
              <td style="background:${GOLD}">
                <a href="mailto:${esc(String(answers.email ?? ""))}" style="display:inline-block;padding:13px 22px;color:${INK};font-size:13px;font-weight:bold;letter-spacing:1.4px;text-transform:uppercase;text-decoration:none">Reply by email</a>
              </td>
              <td style="width:10px"></td>
              <td style="border:1px solid rgba(242,239,233,.3)">
                <a href="tel:${esc(String(answers.phone ?? ""))}" style="display:inline-block;padding:12px 22px;color:${CREAM};font-size:13px;font-weight:bold;letter-spacing:1.4px;text-transform:uppercase;text-decoration:none">${esc(String(answers.phone ?? "Call"))}</a>
              </td>
            </tr>
          </table>
          ${
            dashboardUrl
              ? `<div style="padding-top:14px"><a href="${esc(dashboardUrl)}" style="color:${GOLD};font-size:13px;letter-spacing:1px">Open in dashboard →</a></div>`
              : ""
          }
        </td></tr>

        <tr><td style="padding:0 28px 28px">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${sectionBlocks}</table>
        </td></tr>

        <tr><td style="padding:16px 28px;border-top:1px solid rgba(242,239,233,.12);font-size:11px;color:rgba(242,239,233,.4)">
          Sent by the Fitness Charii website. Contains health information — handle accordingly.
        </td></tr>

      </table>
    </td></tr>
  </table>
</body></html>`;
}

export interface NotifyResult {
  sent: boolean;
  skipped?: string;
  error?: string;
}

/**
 * Never throws. A failed email must not fail the submission — the lead is
 * already safely in the database and visible in the admin panel.
 */
export async function notifyCoachOfLead(
  answers: AnswerMap,
  leadId: string,
  submittedAt: Date,
): Promise<NotifyResult> {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.COACH_EMAIL;
  const from = process.env.RESEND_FROM;

  if (!apiKey || !to || !from) {
    const missing = [
      !apiKey && "RESEND_API_KEY",
      !to && "COACH_EMAIL",
      !from && "RESEND_FROM",
    ]
      .filter(Boolean)
      .join(", ");
    console.info(`[intake] email skipped (missing ${missing}) — lead ${leadId} saved`);
    return { sent: false, skipped: missing };
  }

  const name = fullName(answers);
  const goal = answers.primaryGoal ? ` (${answers.primaryGoal})` : "";

  try {
    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from,
      to: [to],
      subject: `New client — ${name}${goal}`,
      replyTo: answers.email ? String(answers.email) : undefined,
      html: renderHtml(answers, leadId, submittedAt),
      text: formatSummary(answers, submittedAt),
    });

    if (error) {
      console.error(`[intake] email failed for lead ${leadId}:`, error.message);
      return { sent: false, error: error.message };
    }
    return { sent: true };
  } catch (err) {
    console.error(`[intake] email threw for lead ${leadId}:`, err);
    return { sent: false, error: err instanceof Error ? err.message : "unknown" };
  }
}
