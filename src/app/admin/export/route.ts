import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { LeadStatus, type Prisma } from "@prisma/client";
import { SESSION_COOKIE, verifySession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { displayValue, toCsv, type AnswerMap } from "@/lib/format";
import { ALL_FIELDS } from "@/lib/intake-schema";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * One row per lead, one column per question — the shape a spreadsheet wants.
 * Middleware already guards /admin/*, but this handler re-checks: an export
 * of everyone's medical history is the last place to rely on a single gate.
 */
export async function GET(req: Request) {
  const store = await cookies();
  if (!(await verifySession(store.get(SESSION_COOKIE)?.value))) {
    return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  }

  const url = new URL(req.url);
  const statusParam = url.searchParams.get("status") ?? "";
  const q = (url.searchParams.get("q") ?? "").trim();

  const where: Prisma.LeadWhereInput = {
    ...(statusParam in LeadStatus ? { status: statusParam as LeadStatus } : {}),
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

  const leads = await prisma.lead.findMany({ where, orderBy: { createdAt: "desc" } });

  const header = ["Submitted", "Status", ...ALL_FIELDS.map((f) => f.label), "Coach notes"];
  const rows = leads.map((lead) => {
    const answers = (lead.answers ?? {}) as AnswerMap;
    return [
      lead.createdAt.toISOString(),
      lead.status,
      ...ALL_FIELDS.map((f) => displayValue(f, answers[f.id])),
      lead.coachNotes ?? "",
    ];
  });

  const stamp = new Date().toISOString().slice(0, 10);
  return new NextResponse(toCsv([header, ...rows]), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="fitness-charii-leads-${stamp}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
