import Link from "next/link";
import { notFound } from "next/navigation";
import { LeadStatus } from "@prisma/client";
import { STATUS_LABEL, STATUS_ORDER, StatusBadge } from "@/components/admin/StatusBadge";
import { isObjectId, prisma } from "@/lib/db";
import { displayValue, formatDateTime, type AnswerMap } from "@/lib/format";
import { SECTIONS } from "@/lib/intake-schema";
import { deleteLead, saveCoachNotes, updateLeadStatus } from "../../../actions";

export const dynamic = "force-dynamic";

export default async function LeadDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isObjectId(id)) notFound();

  const lead = await prisma.lead.findUnique({ where: { id } });
  if (!lead) notFound();

  const answers = (lead.answers ?? {}) as AnswerMap;

  return (
    <>
      <div style={{ marginBottom: 20 }}>
        <Link href="/admin" className="meta">
          ← All leads
        </Link>
      </div>

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 16,
          alignItems: "flex-end",
          justifyContent: "space-between",
          marginBottom: 24,
        }}
      >
        <div>
          <h1 className="display" style={{ fontSize: "clamp(26px,3.6vw,42px)" }}>
            {lead.firstName} {lead.lastName}
          </h1>
          <p className="meta" style={{ margin: "10px 0 0" }}>
            Submitted {formatDateTime(lead.createdAt)}
            {lead.reviewedAt && ` · first reviewed ${formatDateTime(lead.reviewedAt)}`}
          </p>
        </div>
        <StatusBadge status={lead.status} />
      </div>

      <div className="detail-grid">
        <div>
          {SECTIONS.map((section) => {
            const rows = section.fields
              .map((f) => [f.id, f.label, displayValue(f, answers[f.id])] as const)
              .filter(([, , v]) => v !== "");
            if (rows.length === 0) return null;

            return (
              <section className="panel" key={section.id}>
                <h2 className="panel__title">
                  {section.n} · {section.title}
                </h2>
                <table className="answers">
                  <tbody>
                    {rows.map(([fieldId, label, value]) => (
                      <tr key={fieldId}>
                        <th scope="row">{label}</th>
                        <td>{value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>
            );
          })}
        </div>

        <aside className="sticky-side">
          <section className="panel">
            <h2 className="panel__title">Contact</h2>
            <div className="contact-list">
              <div>
                <span>Email</span>
                <a href={`mailto:${lead.email}`}>{lead.email}</a>
              </div>
              <div>
                <span>Phone</span>
                <a href={`tel:${lead.phone.replace(/\s/g, "")}`}>{lead.phone}</a>
              </div>
              {lead.preferredContact && (
                <div>
                  <span>Prefers</span>
                  {lead.preferredContact}
                </div>
              )}
              {lead.city && (
                <div>
                  <span>Location</span>
                  {lead.city}
                </div>
              )}
            </div>
          </section>

          <section className="panel">
            <h2 className="panel__title">Move to</h2>
            <div className="status-picker">
              {STATUS_ORDER.map((s) => (
                <form action={updateLeadStatus} key={s}>
                  <input type="hidden" name="id" value={lead.id} />
                  <input type="hidden" name="status" value={s} />
                  <button
                    type="submit"
                    className="btn btn--ghost btn--sm"
                    data-current={lead.status === s}
                    disabled={lead.status === s}
                  >
                    {STATUS_LABEL[s]}
                  </button>
                </form>
              ))}
            </div>
          </section>

          <section className="panel">
            <h2 className="panel__title">Private notes</h2>
            <form action={saveCoachNotes} className="stack" style={{ gap: 12 }}>
              <input type="hidden" name="id" value={lead.id} />
              <textarea
                name="coachNotes"
                className="input"
                rows={7}
                defaultValue={lead.coachNotes ?? ""}
                placeholder="Plan ideas, red flags, what you agreed on the call…"
                aria-label="Private coach notes"
              />
              <button type="submit" className="btn btn--gold btn--sm">
                Save notes
              </button>
            </form>
          </section>

          <section className="panel">
            <h2 className="panel__title">Danger zone</h2>
            <p className="meta" style={{ margin: "0 0 12px" }}>
              Deleting removes this person&apos;s health information permanently. There is no undo.
            </p>
            <form action={deleteLead}>
              <input type="hidden" name="id" value={lead.id} />
              <button type="submit" className="btn btn--quiet btn--sm" style={{ borderColor: "rgba(184,86,63,.5)", color: "#d08d78" }}>
                Delete lead
              </button>
            </form>
          </section>
        </aside>
      </div>
    </>
  );
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isObjectId(id)) return { title: "Lead not found" };

  const lead = await prisma.lead.findUnique({
    where: { id },
    select: { firstName: true, lastName: true, status: true },
  });
  if (!lead) return { title: "Lead not found" };
  return { title: `${lead.firstName} ${lead.lastName} · ${STATUS_LABEL[lead.status as LeadStatus]}` };
}
