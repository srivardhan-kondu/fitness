import Link from "next/link";
import { LeadStatus, type Prisma } from "@prisma/client";
import { STATUS_LABEL, STATUS_ORDER, StatusBadge } from "@/components/admin/StatusBadge";
import { prisma } from "@/lib/db";
import { relativeTime } from "@/lib/format";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 50;

function isStatus(v: string | undefined): v is LeadStatus {
  return !!v && v in LeadStatus;
}

export default async function LeadsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string; page?: string }>;
}) {
  const params = await searchParams;
  const status = isStatus(params.status) ? params.status : undefined;
  const q = (params.q ?? "").trim();
  const page = Math.max(1, Number(params.page) || 1);

  const where: Prisma.LeadWhereInput = {
    ...(status ? { status } : {}),
    ...(q
      ? {
          OR: [
            { firstName: { contains: q, mode: "insensitive" } },
            { lastName: { contains: q, mode: "insensitive" } },
            { email: { contains: q, mode: "insensitive" } },
            { phone: { contains: q } },
            { city: { contains: q, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const [leads, total, grouped] = await Promise.all([
    prisma.lead.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      select: {
        id: true,
        createdAt: true,
        status: true,
        firstName: true,
        lastName: true,
        email: true,
        phone: true,
        city: true,
        primaryGoal: true,
        commitmentLevel: true,
        trainingLevel: true,
      },
    }),
    prisma.lead.count({ where }),
    prisma.lead.groupBy({ by: ["status"], _count: { _all: true } }),
  ]);

  const counts = new Map(grouped.map((g) => [g.status, g._count._all]));
  const totalAll = grouped.reduce((sum, g) => sum + g._count._all, 0);
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const linkFor = (next: Partial<{ status: string; q: string }>) => {
    const sp = new URLSearchParams();
    const s = next.status ?? "";
    const query = next.q ?? q;
    if (s) sp.set("status", s);
    if (query) sp.set("q", query);
    const qs = sp.toString();
    return qs ? `/admin?${qs}` : "/admin";
  };

  const exportHref = (() => {
    const sp = new URLSearchParams();
    if (status) sp.set("status", status);
    if (q) sp.set("q", q);
    const qs = sp.toString();
    return qs ? `/admin/export?${qs}` : "/admin/export";
  })();

  return (
    <>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-end", gap: 16, marginBottom: 22 }}>
        <div>
          <h1 className="display" style={{ fontSize: "clamp(26px,3.4vw,38px)" }}>
            Leads
          </h1>
          <p className="meta" style={{ margin: "8px 0 0" }}>
            {totalAll} total {totalAll === 1 ? "application" : "applications"}
          </p>
        </div>
        <a href={exportHref} className="btn btn--ghost btn--sm">
          Export CSV
        </a>
      </div>

      <nav className="pipeline" aria-label="Filter by status">
        <Link href={linkFor({})} className="pipeline__cell" data-active={!status}>
          <span className="pipeline__count">{totalAll}</span>
          <span className="pipeline__label">All</span>
        </Link>
        {STATUS_ORDER.map((s) => (
          <Link key={s} href={linkFor({ status: s })} className="pipeline__cell" data-active={status === s}>
            <span className="pipeline__count">{counts.get(s) ?? 0}</span>
            <span className="pipeline__label">{STATUS_LABEL[s]}</span>
          </Link>
        ))}
      </nav>

      <div className="toolbar">
        <form action="/admin" method="get">
          {status && <input type="hidden" name="status" value={status} />}
          <input
            className="input"
            type="search"
            name="q"
            defaultValue={q}
            placeholder="Search name, email, phone or city…"
            aria-label="Search leads"
          />
          <button type="submit" className="btn btn--gold btn--sm">
            Search
          </button>
        </form>
        {(q || status) && (
          <Link href="/admin" className="btn btn--quiet btn--sm">
            Clear
          </Link>
        )}
      </div>

      <div className="table-wrap">
        {leads.length === 0 ? (
          <p className="empty">
            {q || status ? "No leads match that filter." : "No applications yet. They'll appear here the moment someone submits the form."}
          </p>
        ) : (
          <table className="leads">
            <thead>
              <tr>
                <th>Name</th>
                <th>Goal</th>
                <th>Commit</th>
                <th>Level</th>
                <th>Contact</th>
                <th>Status</th>
                <th>Received</th>
              </tr>
            </thead>
            <tbody>
              {leads.map((lead) => (
                <tr key={lead.id}>
                  <td>
                    <Link href={`/admin/leads/${lead.id}`} className="name">
                      {lead.firstName} {lead.lastName}
                    </Link>
                    {lead.city && <div className="muted">{lead.city}</div>}
                  </td>
                  <td>{lead.primaryGoal ?? "—"}</td>
                  <td>
                    <span className="num">{lead.commitmentLevel ?? "–"}</span>
                    <span className="muted">/10</span>
                  </td>
                  <td>{lead.trainingLevel ?? "—"}</td>
                  <td>
                    <div className="muted">{lead.email}</div>
                    <div className="muted">{lead.phone}</div>
                  </td>
                  <td>
                    <StatusBadge status={lead.status} />
                  </td>
                  <td className="muted">{relativeTime(lead.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {pageCount > 1 && (
        <div style={{ display: "flex", gap: 10, alignItems: "center", justifyContent: "center", marginTop: 20 }}>
          {page > 1 && (
            <Link href={`${linkFor({ status: status ?? "" })}${linkFor({ status: status ?? "" }).includes("?") ? "&" : "?"}page=${page - 1}`} className="btn btn--quiet btn--sm">
              ← Previous
            </Link>
          )}
          <span className="meta">
            Page {page} of {pageCount}
          </span>
          {page < pageCount && (
            <Link href={`${linkFor({ status: status ?? "" })}${linkFor({ status: status ?? "" }).includes("?") ? "&" : "?"}page=${page + 1}`} className="btn btn--quiet btn--sm">
              Next →
            </Link>
          )}
        </div>
      )}
    </>
  );
}
